const CINETPAY_API = "https://api-checkout.cinetpay.com/v2";

export const PLANS_TARIFS = {
  SOLO: {
    label: "Solo",
    mensuel: 25_000,
    annuel: 240_000,
    description: "Plan Solo SolarFlow",
  },
  PRO: {
    label: "Pro",
    mensuel: 75_000,
    annuel: 720_000,
    description: "Plan Pro SolarFlow",
  },
  EQUIPE: {
    label: "Équipe",
    mensuel: 180_000,
    annuel: 1_728_000,
    description: "Plan Équipe SolarFlow",
  },
} as const;

export type PlanPayant = keyof typeof PLANS_TARIFS;
export type Periode = "MENSUEL" | "ANNUEL";

export function getMontant(plan: PlanPayant, periode: Periode): number {
  return periode === "ANNUEL" ? PLANS_TARIFS[plan].annuel : PLANS_TARIFS[plan].mensuel;
}

export function getExpirationDate(periode: Periode): Date {
  const d = new Date();
  if (periode === "ANNUEL") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

interface InitParams {
  transactionId: string;
  montant: number;
  description: string;
  customerName: string;
  customerEmail: string;
  returnUrl: string;
  notifyUrl: string;
}

export async function initierPaiement(p: InitParams): Promise<{ paymentUrl: string }> {
  const res = await fetch(`${CINETPAY_API}/payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apikey: process.env.CINETPAY_APIKEY,
      site_id: process.env.CINETPAY_SITE_ID,
      transaction_id: p.transactionId,
      amount: p.montant,
      currency: "XOF",
      description: p.description,
      return_url: p.returnUrl,
      notify_url: p.notifyUrl,
      customer_name: p.customerName,
      customer_email: p.customerEmail,
      channels: "ALL",
      lang: "FR",
    }),
  });

  if (!res.ok) throw new Error(`CinetPay HTTP ${res.status}`);
  const data = await res.json();
  if (data.code !== "201") throw new Error(data.message ?? "Erreur CinetPay init");
  return { paymentUrl: data.data.payment_url };
}

export async function verifierPaiement(transactionId: string): Promise<{
  statut: "ACCEPTED" | "REFUSED" | "PENDING" | string;
  ref: string | null;
}> {
  const res = await fetch(`${CINETPAY_API}/payment/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apikey: process.env.CINETPAY_APIKEY,
      site_id: process.env.CINETPAY_SITE_ID,
      transaction_id: transactionId,
    }),
  });

  if (!res.ok) throw new Error(`CinetPay check HTTP ${res.status}`);
  const data = await res.json();
  return {
    statut: data.data?.status ?? "UNKNOWN",
    ref: data.data?.payment_method ?? null,
  };
}
