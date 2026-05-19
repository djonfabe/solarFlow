import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Routes protégées utilisateurs
  if (!user && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/connexion", request.url));
  }

  // Superadmin — accès réservé à l'email superadmin
  if (pathname.startsWith("/superadmin")) {
    if (!user) return NextResponse.redirect(new URL("/connexion", request.url));
    if (user.email !== process.env.SUPERADMIN_EMAIL) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Redirige vers dashboard si déjà connecté
  if (user && (pathname === "/connexion" || pathname === "/inscription")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/dashboard/:path*", "/superadmin/:path*", "/connexion", "/inscription", "/reinitialisation/:path*"],
};
