import { checkSuperAdmin } from "@/lib/superadmin";
import { createAdminClient } from "@/lib/supabase/admin";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { Plan } from "@prisma/client";

export async function POST(req: Request) {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await req.json() as {
    email: string;
    password: string;
    fullName?: string;
    orgName: string;
    plan?: string;
    planExpiresAt?: string | null;
    montantAbonnementFcfa?: number | null;
  };

  if (!body.email || !body.password || !body.orgName) {
    return NextResponse.json({ error: "email, password et orgName sont requis" }, { status: 400 });
  }

  const plan = (body.plan && Object.values(Plan).includes(body.plan as Plan))
    ? (body.plan as Plan)
    : Plan.DECOUVERTE;

  // 1. Créer le compte Supabase Auth
  const adminClient = createAdminClient();
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email: body.email,
    password: body.password,
    email_confirm: true,
    user_metadata: { full_name: body.fullName, org_name: body.orgName },
  });

  if (authError || !authData.user) {
    return NextResponse.json(
      { error: authError?.message ?? "Erreur création compte Supabase" },
      { status: 400 }
    );
  }

  // 2. Créer l'organisation + l'utilisateur Prisma (ACTIVE directement)
  try {
    const org = await prisma.organization.create({
      data: {
        name: body.orgName,
        email: body.email,
        plan,
        status: "ACTIVE",
        planExpiresAt: body.planExpiresAt ? new Date(body.planExpiresAt) : null,
        montantAbonnementFcfa: body.montantAbonnementFcfa ?? null,
        users: {
          create: {
            supabaseId: authData.user.id,
            email: body.email,
            name: body.fullName,
            role: "OWNER",
          },
        },
      },
    });

    return NextResponse.json({ ok: true, orgId: org.id, userId: authData.user.id });
  } catch {
    // Rollback : supprimer l'utilisateur Supabase créé
    await adminClient.auth.admin.deleteUser(authData.user.id);
    return NextResponse.json({ error: "Erreur création organisation" }, { status: 500 });
  }
}
