import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { verifierLimiteProjet } from "@/lib/plan-limits";
import { NextResponse } from "next/server";
import { z } from "zod";

const creerProjetSchema = z.object({
  clientName: z.string().min(1),
  clientContact: z.string().optional(),
  city: z.string().min(1),
  projectType: z.enum(["RESIDENTIEL", "COMMERCIAL", "INDUSTRIEL", "INSTITUTIONNEL", "ONG"]),
  systemType: z.enum(["OFFGRID", "HYBRIDE_GROUPE", "HYBRIDE_RESEAU"]),
  dailyConsumption: z.number().positive(),
  autonomyDays: z.number().positive(),
  notes: z.string().optional(),
  // Audit
  batimentType: z.string().optional(),
  toitureType: z.string().optional(),
  toitureOrientation: z.string().optional(),
  surfaceDisponible: z.number().positive().optional(),
  sourceEnergie: z.string().max(100).optional(),
  reseauAmpere: z.number().positive().optional(),
  reseauPhase: z.enum(["MONOPHASE", "TRIPHASE"]).optional(),
  groupePuissanceKva: z.number().positive().optional(),
  salleTechnique: z.boolean().optional(),
  salleTechniqueDetails: z.string().optional(),
  factureElectriqueFcfa: z.number().nonnegative().optional(),
  appliances: z.array(z.object({
    label: z.string(),
    powerWatts: z.number().positive(),
    quantity: z.number().int().positive(),
    hoursPerDay: z.number().positive(),
    isNightUse: z.boolean().optional(),
  })).optional(),
});

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!, user.user_metadata?.org_name, user.user_metadata?.full_name);

  const projets = await prisma.project.findMany({
    where: { organizationId: org.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { versions: true } } },
  });

  return NextResponse.json({ projets });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const body = await request.json();
  const parsed = creerProjetSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const org = await getOrCreateOrg(user.id, user.email!, user.user_metadata?.org_name, user.user_metadata?.full_name);

  const limiteProjet = await verifierLimiteProjet(org);
  if (!limiteProjet.allowed) {
    return NextResponse.json({ error: limiteProjet.message, code: limiteProjet.code }, { status: 403 });
  }

  const { appliances, ...projetData } = parsed.data;

  const projet = await prisma.project.create({
    data: {
      ...projetData,
      organizationId: org.id,
      appliances: appliances?.length
        ? { create: appliances.map((a) => ({ ...a, isNightUse: a.isNightUse ?? false })) }
        : undefined,
    },
    include: { appliances: true },
  });

  return NextResponse.json({ projet }, { status: 201 });
}
