import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const oauthError = searchParams.get("error");
  const errorDesc = searchParams.get("error_description");
  const rawNext = searchParams.get("next") || "/";
  const safeNext = rawNext.startsWith("/") ? rawNext : "/";

  if (oauthError) {
    const codeKey =
      oauthError === "access_denied" ? "access_denied" : "oauth_failed";
    const errUrl = new URL("/auth/signin", origin);
    errUrl.searchParams.set("error", codeKey);
    if (errorDesc) errUrl.searchParams.set("message", errorDesc);
    errUrl.searchParams.set("next", safeNext);
    return NextResponse.redirect(errUrl);
  }

  if (!code) {
    const errUrl = new URL("/auth/signin", origin);
    errUrl.searchParams.set("error", "missing_code");
    errUrl.searchParams.set("next", safeNext);
    return NextResponse.redirect(errUrl);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const errUrl = new URL("/auth/signin", origin);
    errUrl.searchParams.set("error", "not_configured");
    return NextResponse.redirect(errUrl);
  }

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    const errUrl = new URL("/auth/signin", origin);
    errUrl.searchParams.set("error", "oauth_failed");
    errUrl.searchParams.set("message", exchangeError.message);
    errUrl.searchParams.set("next", safeNext);
    return NextResponse.redirect(errUrl);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    const errUrl = new URL("/auth/signin", origin);
    errUrl.searchParams.set("error", "session_expired");
    errUrl.searchParams.set("next", safeNext);
    return NextResponse.redirect(errUrl);
  }

  const meta = user.user_metadata || {};
  const googleId =
    (meta.sub as string) ||
    (user.identities?.[0]?.id as string) ||
    user.id;
  const fullName =
    (meta.full_name as string) || (meta.name as string) || null;
  const avatarUrl =
    (meta.avatar_url as string) || (meta.picture as string) || null;
  const email = user.email || null;

  // Check if profile exists without overwriting user-edited business fields
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id, onboarding_completed")
    .eq("id", user.id)
    .maybeSingle();

  let onboardingCompleted = false;

  if (!existingProfile) {
    await supabase.from("profiles").upsert(
      {
        id: user.id,
        google_id: googleId,
        full_name: fullName,
        email,
        avatar_url: avatarUrl,
        business_email: email,
        onboarding_completed: false,
      },
      { onConflict: "id" }
    );
  } else {
    onboardingCompleted = Boolean(existingProfile.onboarding_completed);
    // Sync only Google identity metadata, preserving user-editable business fields
    await supabase
      .from("profiles")
      .update({
        google_id: googleId,
        email,
        avatar_url: avatarUrl,
      })
      .eq("id", user.id);
  }

  if (!onboardingCompleted) {
    const onboardingUrl = new URL("/onboarding", origin);
    if (safeNext !== "/") {
      onboardingUrl.searchParams.set("next", safeNext);
    }
    return NextResponse.redirect(onboardingUrl);
  }

  return NextResponse.redirect(new URL(safeNext, origin));
}
