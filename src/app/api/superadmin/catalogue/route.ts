import { checkSuperAdmin } from "@/lib/superadmin";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { EquipmentCategory } from "@prisma/client";

export async function GET() {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const items = await prisma.equipment.findMany({
    where: { organizationId: null, isBuiltIn: true },
    orderBy: [{ category: "asc" }, { brand: "asc" }],
  });

  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const auth = await checkSuperAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await req.json();
  const { category, brand, model, powerWp, capacityKwh, voltage, unitPriceFcfa, specs } = body as {
    category: EquipmentCategory;
    brand: string;
    model: string;
    powerWp?: number;
    capacityKwh?: number;
    voltage?: number;
    unitPriceFcfa: number;
    specs?: string;
  };

  if (!category || !brand || !model || !unitPriceFcfa) {
    return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 });
  }

  const item = await prisma.equipment.create({
    data: {
      organizationId: null,
      isBuiltIn: true,
      category,
      brand,
      model,
      powerWp: powerWp ?? null,
      capacityKwh: capacityKwh ?? null,
      voltage: voltage ?? null,
      unitPriceFcfa,
      specs: specs ?? null,
    },
  });

  return NextResponse.json(item, { status: 201 });
}
