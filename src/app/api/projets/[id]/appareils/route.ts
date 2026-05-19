import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { syncDailyConsumption } from "@/lib/sync-project";
import { NextResponse } from "next/server";
import { z } from "zod";

const appareilSchema = z.object({
  label: z.string().min(1).max(200),
  powerWatts: z.number().positive().max(200_000),
  quantity: z.number().int().positive().max(1000),
  hoursPerDay: z.number().min(0).max(24).optional(),
  isNightUse: z.boolean().optional(),
  facteurSimultaneite: z.number().min(0).max(1).default(1.0),
  heuresJour: z.number().min(0).max(24).default(0),
  nbAppareilsNuit: z.number().int().min(0).max(1000).default(0),
  heuresNuit: z.number().min(0).max(24).default(0),
});

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await prisma.project.findFirst({ where: { id: params.id, organizationId: org.id } });
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  const body = await req.json();
  const parsed = appareilSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const appliance = await prisma.appliance.create({
    data: {
      projectId: params.id,
      label: parsed.data.label,
      powerWatts: parsed.data.powerWatts,
      quantity: parsed.data.quantity,
      hoursPerDay: parsed.data.hoursPerDay ?? 0,
      isNightUse: parsed.data.isNightUse ?? false,
      facteurSimultaneite: parsed.data.facteurSimultaneite,
      heuresJour: parsed.data.heuresJour,
      nbAppareilsNuit: parsed.data.nbAppareilsNuit,
      heuresNuit: parsed.data.heuresNuit,
    },
  });

  await syncDailyConsumption(params.id);
  return NextResponse.json(appliance, { status: 201 });
}
