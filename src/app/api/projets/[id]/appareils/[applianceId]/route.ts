import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { syncDailyConsumption } from "@/lib/sync-project";
import { NextResponse } from "next/server";
import { z } from "zod";

const patchSchema = z.object({
  label: z.string().min(1).max(200).optional(),
  powerWatts: z.number().positive().finite().max(200_000).optional(),
  quantity: z.number().int().positive().max(1000).optional(),
  facteurSimultaneite: z.number().min(0).max(1).optional(),
  heuresJour: z.number().min(0).max(24).optional(),
  nbAppareilsNuit: z.number().int().min(0).max(1000).optional(),
  heuresNuit: z.number().min(0).max(24).optional(),
});

async function checkOwner(userId: string, userEmail: string, projetId: string, applianceId: string) {
  const org = await getOrCreateOrg(userId, userEmail);
  const appliance = await prisma.appliance.findFirst({
    where: { id: applianceId, projectId: projetId, project: { organizationId: org.id } },
  });
  return appliance;
}

export async function PATCH(req: Request, { params }: { params: { id: string; applianceId: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const appliance = await checkOwner(user.id, user.email!, params.id, params.applianceId);
  if (!appliance) return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.appliance.update({
    where: { id: params.applianceId },
    data: parsed.data,
  });

  await syncDailyConsumption(params.id);
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: { id: string; applianceId: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const appliance = await checkOwner(user.id, user.email!, params.id, params.applianceId);
  if (!appliance) return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });

  await prisma.appliance.delete({ where: { id: params.applianceId } });
  await syncDailyConsumption(params.id);
  return NextResponse.json({ ok: true });
}
