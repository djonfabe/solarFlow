import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!, user.user_metadata?.org_name, user.user_metadata?.full_name);
  return NextResponse.json({ org });
}

const updateOrgSchema = z.object({
  name: z.string().min(1).optional(),
  logoUrl: z.string().optional().nullable(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  address: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  rccm: z.string().optional().nullable(),
  ifu: z.string().optional().nullable(),
  legalFooter: z.string().optional().nullable(),
}).partial();

export async function PATCH(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const body = await req.json();
  const parsed = updateOrgSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.organization.update({
    where: { id: org.id },
    data: parsed.data,
  });

  return NextResponse.json({ org: updated });
}
