import { prisma } from "@/lib/prisma";
import { Plan } from "@prisma/client";

export interface PlanConfigData {
  plan: Plan;
  label: string;
  prixMensuelFcfa: number;
  prixAnnuelFcfa: number;
  dureeJoursMensuel: number;
  dureeJoursAnnuel: number;
  actif: boolean;
}

// Valeurs par défaut utilisées pour l'init et le fallback
const DEFAULTS: PlanConfigData[] = [
  { plan: "SOLO", label: "Solo", prixMensuelFcfa: 25_000, prixAnnuelFcfa: 240_000, dureeJoursMensuel: 30, dureeJoursAnnuel: 365, actif: true },
  { plan: "PRO", label: "Pro", prixMensuelFcfa: 75_000, prixAnnuelFcfa: 720_000, dureeJoursMensuel: 30, dureeJoursAnnuel: 365, actif: true },
  { plan: "EQUIPE", label: "Équipe", prixMensuelFcfa: 180_000, prixAnnuelFcfa: 1_728_000, dureeJoursMensuel: 30, dureeJoursAnnuel: 365, actif: true },
  { plan: "ENTREPRISE", label: "Entreprise", prixMensuelFcfa: 500_000, prixAnnuelFcfa: 4_800_000, dureeJoursMensuel: 30, dureeJoursAnnuel: 365, actif: false },
];

// Retourne toutes les configs (crée les lignes manquantes au premier appel)
export async function getAllPlanConfigs(): Promise<PlanConfigData[]> {
  const existing = await prisma.planConfig.findMany();

  // Upsert des plans manquants (seed automatique)
  for (const d of DEFAULTS) {
    if (!existing.find((e) => e.plan === d.plan)) {
      await prisma.planConfig.create({ data: d });
    }
  }

  const all = await prisma.planConfig.findMany({ orderBy: { prixMensuelFcfa: "asc" } });
  return all as PlanConfigData[];
}

export async function getPlanConfig(plan: Plan): Promise<PlanConfigData> {
  const config = await prisma.planConfig.findUnique({ where: { plan } });
  if (config) return config as PlanConfigData;
  // Fallback si la table n'existe pas encore
  return DEFAULTS.find((d) => d.plan === plan) ?? DEFAULTS[0];
}

export function calculerExpiration(dureeJours: number): Date {
  return new Date(Date.now() + dureeJours * 24 * 3600 * 1000);
}
