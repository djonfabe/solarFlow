import { checkSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { EquipmentCategory } from "@prisma/client";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await req.json();
  const { brand, model, category, powerWp, capacityKwh, voltage, unitPriceFcfa, specs } = body as {
    brand?: string; model?: string; category?: EquipmentCategory;
    powerWp?: number | null; capacityKwh?: number | null; voltage?: number | null;
    unitPriceFcfa?: number; specs?: string | null;
  };

  const item = await prisma.equipment.findFirst({
    where: { id: params.id, organizationId: null, isBuiltIn: true },
  });
  if (!item) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const updated = await prisma.equipment.update({
    where: { id: params.id },
    data: {
      ...(brand !== undefined && { brand }),
      ...(model !== undefined && { model }),
      ...(category !== undefined && { category }),
      ...(powerWp !== undefined && { powerWp }),
      ...(capacityKwh !== undefined && { capacityKwh }),
      ...(voltage !== undefined && { voltage }),
      ...(unitPriceFcfa !== undefined && { unitPriceFcfa }),
      ...(specs !== undefined && { specs }),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const item = await prisma.equipment.findFirst({
    where: { id: params.id, organizationId: null, isBuiltIn: true },
  });
  if (!item) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  await prisma.equipment.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
