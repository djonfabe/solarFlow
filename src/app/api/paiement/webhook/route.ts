import { prisma } from "@/lib/prisma";
import { verifierPaiement } from "@/lib/cinetpay";
import { getPlanConfig, calculerExpiration } from "@/lib/plan-config";
import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import type { Plan } from "@prisma/client";

// CinetPay envoie les données en form-urlencoded ou JSON selon la version
async function extraireTransactionId(req: Request): Promise<string | null> {
  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = await req.json().catch(() => ({}));
    return body.cpm_trans_id ?? body.transaction_id ?? null;
  }
  const text = await req.text();
  const params = new URLSearchParams(text);
  return params.get("cpm_trans_id") ?? params.get("transaction_id") ?? null;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  if (!checkRateLimit(`webhook:${ip}`, 30, 60_000)) {
    return NextResponse.json({ ok: true });
  }

  const transactionId = await extraireTransactionId(req);
  if (!transactionId) return NextResponse.json({ error: "transaction_id manquant" }, { status: 400 });
  if (!/^[\w-]{1,128}$/.test(transactionId)) {
    return NextResponse.json({ error: "transaction_id invalide" }, { status: 400 });
  }

  const paiement = await prisma.paiement.findUnique({ where: { transactionId } });
  if (!paiement) return NextResponse.json({ error: "Paiement introuvable" }, { status: 404 });

  // Déjà traité
  if (paiement.statut === "ACCEPTE") return NextResponse.json({ ok: true });

  try {
    const { statut, ref } = await verifierPaiement(transactionId);

    if (statut === "ACCEPTED") {
      const planCfg = await getPlanConfig(paiement.plan as Plan);
      const dureeJours = paiement.periode === "ANNUEL" ? planCfg.dureeJoursAnnuel : planCfg.dureeJoursMensuel;
      const expiresAt = calculerExpiration(dureeJours);

      await prisma.$transaction([
        prisma.paiement.update({
          where: { transactionId },
          data: { statut: "ACCEPTE", cinetpayRef: ref },
        }),
        prisma.organization.update({
          where: { id: paiement.organizationId },
          data: { plan: paiement.plan as Plan, planExpiresAt: expiresAt },
        }),
      ]);
    } else if (statut === "REFUSED") {
      await prisma.paiement.update({
        where: { transactionId },
        data: { statut: "REFUSE" },
      });
    }
  } catch {
    return NextResponse.json({ error: "Erreur vérification" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
