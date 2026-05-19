import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { EquipmentCategory } from "@prisma/client";
import { z } from "zod";

const materielSchema = z.object({
  category: z.nativeEnum(EquipmentCategory),
  brand: z.string().min(1).max(100),
  model: z.string().min(1).max(200),
  powerWp: z.number().positive().max(100_000).optional(),
  capacityKwh: z.number().positive().max(10_000).optional(),
  voltage: z.number().positive().max(1_500).optional(),
  unitPriceFcfa: z.number().nonnegative(),
  specs: z.string().max(1_000).optional(),
});

// GET — retourne les items globaux (superadmin) + les items de l'org
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);

  const items = await prisma.equipment.findMany({
    where: {
      OR: [
        { organizationId: null, isBuiltIn: true },   // globaux superadmin
        { organizationId: org.id },                   // perso org
      ],
    },
    orderBy: [{ isBuiltIn: "desc" }, { category: "asc" }, { brand: "asc" }],
  });

  return NextResponse.json(items);
}

// POST — ajouter un item perso
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const body = await req.json();

  const parsed = materielSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { category, brand, model, powerWp, capacityKwh, voltage, unitPriceFcfa, specs } = parsed.data;

  const item = await prisma.equipment.create({
    data: {
      organizationId: org.id,
      isBuiltIn: false,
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
