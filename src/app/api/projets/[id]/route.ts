import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

async function getProjet(id: string, orgId: string) {
  return prisma.project.findFirst({
    where: { id, organizationId: orgId },
    include: { appliances: true, versions: { orderBy: { versionNumber: "desc" } } },
  });
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await getProjet(params.id, org.id);
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  return NextResponse.json({ projet });
}

const updateSchema = z.object({
  // Statut & devis (édition inline)
  status: z.enum(["BROUILLON", "ENVOYE", "SIGNE", "PERDU"]).optional(),
  totalAmount: z.number().nonnegative().optional(),
  devis: z.any().optional(),
  // Infos client & système (page édition)
  clientName: z.string().min(1).max(300).optional(),
  clientContact: z.string().max(200).nullable().optional(),
  city: z.string().min(1).max(100).optional(),
  projectType: z.enum(["RESIDENTIEL", "COMMERCIAL", "INDUSTRIEL", "INSTITUTIONNEL", "ONG"]).optional(),
  systemType: z.enum(["OFFGRID", "HYBRIDE_GROUPE", "HYBRIDE_RESEAU"]).optional(),
  autonomyDays: z.number().positive().max(30).optional(),
  notes: z.string().max(10_000).nullable().optional(),
  // Dimensionnement
  panelWp: z.number().positive().max(1000).optional(),
  batteryChemistry: z.enum(["LITHIUM", "LEAD_ACID"]).optional(),
  // Audit du site
  batimentType: z.string().nullable().optional(),
  toitureType: z.string().nullable().optional(),
  toitureOrientation: z.string().nullable().optional(),
  surfaceDisponible: z.number().positive().nullable().optional(),
  sourceEnergie: z.string().max(100).nullable().optional(),
  reseauAmpere: z.number().positive().nullable().optional(),
  reseauPhase: z.enum(["MONOPHASE", "TRIPHASE"]).nullable().optional(),
  groupePuissanceKva: z.number().positive().nullable().optional(),
  salleTechnique: z.boolean().nullable().optional(),
  salleTechniqueDetails: z.string().nullable().optional(),
  factureElectriqueFcfa: z.number().nonnegative().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const rawBody = await req.json();
  if (rawBody.devis && JSON.stringify(rawBody.devis).length > 100_000) {
    return NextResponse.json({ error: "Devis trop volumineux" }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(rawBody);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const projet = await prisma.project.updateMany({
    where: { id: params.id, organizationId: org.id },
    data: parsed.data,
  });

  return NextResponse.json({ updated: projet.count > 0 });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await prisma.project.findFirst({ where: { id: params.id, organizationId: org.id } });
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
