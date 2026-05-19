import { prisma } from "./prisma";
import type { Organization } from "@prisma/client";

export interface PlanLimitResult {
  allowed: boolean;
  message?: string;
  code?: "PROJET_LIMIT" | "DOCX_LIMIT";
}

const LIMITES = {
  DECOUVERTE: { projets: 3, docxParMois: 5 },
  SOLO: { projets: 20, docxParMois: 30 },
  PRO: { projets: Infinity, docxParMois: Infinity },
  EQUIPE: { projets: Infinity, docxParMois: Infinity },
  ENTREPRISE: { projets: Infinity, docxParMois: Infinity },
};

export async function verifierLimiteProjet(org: Organization): Promise<PlanLimitResult> {
  const limite = LIMITES[org.plan as keyof typeof LIMITES] ?? LIMITES.DECOUVERTE;
  if (limite.projets === Infinity) return { allowed: true };

  const count = await prisma.project.count({ where: { organizationId: org.id } });
  if (count >= limite.projets) {
    return {
      allowed: false,
      code: "PROJET_LIMIT",
      message: `Limite atteinte : le plan ${org.plan === "DECOUVERTE" ? "Découverte" : org.plan} permet ${limite.projets} projet${limite.projets > 1 ? "s" : ""} maximum. Passez au plan Pro pour continuer.`,
    };
  }
  return { allowed: true };
}

export async function verifierLimiteDocx(org: Organization): Promise<PlanLimitResult> {
  const limite = LIMITES[org.plan as keyof typeof LIMITES] ?? LIMITES.DECOUVERTE;
  if (limite.docxParMois === Infinity) return { allowed: true };

  const debut = new Date();
  debut.setDate(1);
  debut.setHours(0, 0, 0, 0);

  const count = await prisma.projectVersion.count({
    where: { project: { organizationId: org.id }, createdAt: { gte: debut } },
  });

  if (count >= limite.docxParMois) {
    return {
      allowed: false,
      code: "DOCX_LIMIT",
      message: `Limite atteinte : ${limite.docxParMois} DOCX/mois sur le plan ${org.plan === "DECOUVERTE" ? "Découverte" : org.plan}. Passez au plan Pro pour continuer.`,
    };
  }
  return { allowed: true };
}

export function needsWatermark(plan: string): boolean {
  return plan === "DECOUVERTE";
}
