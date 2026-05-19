import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export function isSuperAdmin(email: string | null | undefined): boolean {
  return !!email && email === process.env.SUPERADMIN_EMAIL;
}

// Pour les API routes : vérifie l'auth et renvoie une 403 si non superadmin
export async function checkSuperAdmin(): Promise<{ user: { id: string; email: string } } | NextResponse> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !isSuperAdmin(user.email)) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  return { user: { id: user.id, email: user.email! } };
}
