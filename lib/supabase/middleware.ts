import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/config";

const PROTECTED_PATHS = ["/onboarding", "/profile"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseEnv();

  if (!url || !anonKey) {
    return response;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));

  if (isProtected && !user) {
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/auth/signin";
    signInUrl.searchParams.set(
      "next",
      `${pathname}${request.nextUrl.search}`
    );
    return NextResponse.redirect(signInUrl);
  }

  // Prevent authenticated users from getting stuck on /auth/signin
  if (pathname === "/auth/signin" && user) {
    const next = request.nextUrl.searchParams.get("next") || "/";
    const safeNext = next.startsWith("/") ? next : "/";
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = safeNext.split("?")[0] || "/";
    targetUrl.search = safeNext.includes("?") ? `?${safeNext.split("?")[1]}` : "";
    return NextResponse.redirect(targetUrl);
  }

  return response;
}
