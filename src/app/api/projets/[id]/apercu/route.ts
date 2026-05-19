import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { genererApercuHtml } from "@/lib/apercu-html";
import type { ApplianceV2 } from "@/lib/dimensionnement";
import { NextResponse } from "next/server";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await prisma.project.findFirst({
    where: { id: params.id, organizationId: org.id },
    include: { appliances: true },
  });
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  const appareils: ApplianceV2[] = projet.appliances.map((a) => ({
    label: a.label,
    powerWatts: a.powerWatts,
    quantity: a.quantity,
    facteurSimultaneite: a.facteurSimultaneite,
    heuresJour: a.heuresJour,
    nbAppareilsNuit: a.nbAppareilsNuit,
    heuresNuit: a.heuresNuit,
    hoursPerDay: a.hoursPerDay,
    isNightUse: a.isNightUse,
  }));

  const html = genererApercuHtml(projet, org, appareils);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
