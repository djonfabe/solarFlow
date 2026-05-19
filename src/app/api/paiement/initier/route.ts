import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { initierPaiement } from "@/lib/cinetpay";
import { getPlanConfig } from "@/lib/plan-config";
import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { Plan } from "@prisma/client";

const schema = z.object({
  plan: z.enum(["SOLO", "PRO", "EQUIPE", "ENTREPRISE"]),
  periode: z.enum(["MENSUEL", "ANNUEL"]).default("MENSUEL"),
});

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { plan, periode } = parsed.data as { plan: Plan; periode: "MENSUEL" | "ANNUEL" };

  // Prix et durée depuis la DB (configurés par le superadmin)
  const config = await getPlanConfig(plan);
  const montant = periode === "ANNUEL" ? config.prixAnnuelFcfa : config.prixMensuelFcfa;
  const dureeJours = periode === "ANNUEL" ? config.dureeJoursAnnuel : config.dureeJoursMensuel;

  const transactionId = `SF-${randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase()}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://solarflow.app";

  await prisma.paiement.create({
    data: {
      organizationId: org.id,
      transactionId,
      plan,
      montant,
      devise: "XOF",
      periode,
      statut: "EN_ATTENTE",
    },
  });

  try {
    const { paymentUrl } = await initierPaiement({
      transactionId,
      montant,
      description: `Plan ${config.label} SolarFlow — ${periode === "ANNUEL" ? "Annuel" : "Mensuel"} (${dureeJours}j)`,
      customerName: user.user_metadata?.full_name || org.name,
      customerEmail: user.email!,
      returnUrl: `${appUrl}/paiement/retour?transaction_id=${transactionId}`,
      notifyUrl: `${appUrl}/api/paiement/webhook`,
    });

    return NextResponse.json({ paymentUrl, transactionId });
  } catch (err) {
    await prisma.paiement.update({
      where: { transactionId },
      data: { statut: "REFUSE" },
    });
    return NextResponse.json({ error: (err as Error).message }, { status: 502 });
  }
}
