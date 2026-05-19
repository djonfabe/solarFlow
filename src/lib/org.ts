import { prisma } from "./prisma";
import type { Organization } from "@prisma/client";

async function downgraderSiExpire(org: Organization): Promise<Organization> {
  if (
    org.plan !== "DECOUVERTE" &&
    org.planExpiresAt &&
    new Date(org.planExpiresAt) < new Date()
  ) {
    return prisma.organization.update({
      where: { id: org.id },
      data: { plan: "DECOUVERTE", planExpiresAt: null },
    });
  }
  return org;
}

// Retourne l'organisation de l'utilisateur ou en crée une si première connexion
export async function getOrCreateOrg(
  supabaseId: string,
  email: string,
  orgName?: string,
  fullName?: string
): Promise<Organization> {
  // Cherche l'utilisateur Prisma existant
  const existingUser = await prisma.user.findUnique({
    where: { supabaseId },
    include: { organization: true },
  });

  if (existingUser) return downgraderSiExpire(existingUser.organization);

  // Crée l'organisation + l'utilisateur (premier login) — en attente de validation
  const org = await prisma.organization.create({
    data: {
      name: orgName || email.split("@")[0],
      email,
      status: "EN_ATTENTE",
      users: {
        create: {
          supabaseId,
          email,
          name: fullName,
          role: "OWNER",
        },
      },
    },
  });

  return org;
}

export async function getOrgBySupabaseId(supabaseId: string): Promise<Organization | null> {
  const user = await prisma.user.findUnique({
    where: { supabaseId },
    include: { organization: true },
  });
  return user?.organization ?? null;
}
