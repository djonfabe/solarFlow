import { checkSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { Plan } from "@prisma/client";

const PLANS_PAYANTS: Plan[] = ["SOLO", "PRO", "EQUIPE", "ENTREPRISE"];

export async function PATCH(req: Request) {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await req.json();
  // body: { plan, prixMensuelFcfa, prixAnnuelFcfa, dureeJoursMensuel, dureeJoursAnnuel, actif, label }
  const { plan, prixMensuelFcfa, prixAnnuelFcfa, dureeJoursMensuel, dureeJoursAnnuel, actif, label } = body as {
    plan: Plan;
    prixMensuelFcfa: number;
    prixAnnuelFcfa: number;
    dureeJoursMensuel: number;
    dureeJoursAnnuel: number;
    actif: boolean;
    label: string;
  };

  if (!PLANS_PAYANTS.includes(plan)) {
    return NextResponse.json({ error: "Plan invalide" }, { status: 400 });
  }

  const updated = await prisma.planConfig.upsert({
    where: { plan },
    update: { prixMensuelFcfa, prixAnnuelFcfa, dureeJoursMensuel, dureeJoursAnnuel, actif, label },
    create: { plan, prixMensuelFcfa, prixAnnuelFcfa, dureeJoursMensuel, dureeJoursAnnuel, actif, label },
  });

  return NextResponse.json({ ok: true, config: updated });
}
