import { createClient } from "@/lib/supabase/server";
import { getOrCreateOrg } from "@/lib/org";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  nps: z.number().int().min(0).max(10).optional(),
  message: z.string().min(1).max(2000),
  page: z.string().optional(),
});

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const org = await getOrCreateOrg(user.id, user.email!);
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  await prisma.feedback.create({
    data: {
      organizationId: org.id,
      supabaseUserId: user.id,
      nps: parsed.data.nps ?? null,
      message: parsed.data.message,
      page: parsed.data.page ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}
