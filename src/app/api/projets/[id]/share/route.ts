import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

const EXPIRY_DAYS = 30;

function nouvelleExpiration(): Date {
  const d = new Date();
  d.setDate(d.getDate() + EXPIRY_DAYS);
  return d;
}

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const projet = await prisma.project.findFirst({
    where: { id: params.id, organizationId: org.id },
    select: { id: true, shareToken: true, shareTokenExpiresAt: true },
  });
  if (!projet) return NextResponse.json({ error: "Projet introuvable" }, { status: 404 });

  const isExpired = projet.shareTokenExpiresAt ? projet.shareTokenExpiresAt < new Date() : false;

  if (projet.shareToken && !isExpired) {
    return NextResponse.json({ token: projet.shareToken, expiresAt: projet.shareTokenExpiresAt });
  }

  const token = randomUUID();
  const expiresAt = nouvelleExpiration();

  await prisma.project.update({
    where: { id: params.id },
    data: { shareToken: token, shareTokenExpiresAt: expiresAt },
  });

  return NextResponse.json({ token, expiresAt });
}
