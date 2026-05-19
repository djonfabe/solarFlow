import { checkSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { Plan, OrgStatus } from "@prisma/client";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await req.json() as {
    name?: string;
    plan?: string;
    planExpiresAt?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    rccm?: string | null;
    ifu?: string | null;
    status?: string;
    montantAbonnementFcfa?: number | null;
  };

  if (body.plan && !Object.values(Plan).includes(body.plan as Plan)) {
    return NextResponse.json({ error: "Plan invalide" }, { status: 400 });
  }

  const validStatuses = ["EN_ATTENTE", "ACTIVE", "SUSPENDU"];
  if (body.status && !validStatuses.includes(body.status)) {
    return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
  }

  const org = await prisma.organization.update({
    where: { id: params.id },
    data: {
      ...(body.name      !== undefined && { name: body.name }),
      ...(body.plan      !== undefined && { plan: body.plan as Plan }),
      ...(body.planExpiresAt !== undefined && {
        planExpiresAt: body.planExpiresAt ? new Date(body.planExpiresAt) : null,
      }),
      ...(body.email   !== undefined && { email: body.email }),
      ...(body.phone   !== undefined && { phone: body.phone }),
      ...(body.address !== undefined && { address: body.address }),
      ...(body.rccm    !== undefined && { rccm: body.rccm }),
      ...(body.ifu     !== undefined && { ifu: body.ifu }),
      ...(body.status  !== undefined && { status: body.status as OrgStatus }),
      ...(body.montantAbonnementFcfa !== undefined && {
        montantAbonnementFcfa: body.montantAbonnementFcfa,
      }),
    },
  });

  return NextResponse.json({ ok: true, plan: org.plan, status: org.status, planExpiresAt: org.planExpiresAt });
}
