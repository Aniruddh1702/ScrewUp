"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Hexagon, Loader2, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function GoogleLogo() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Google sign-in was cancelled. You can try again whenever you're ready.",
  oauth_failed: "Could not complete Google authentication. Please verify OAuth settings and try again.",
  missing_code: "Authentication callback did not receive an authorization code.",
  session_expired: "Your session expired. Please sign in again with Google.",
  not_configured:
    "Supabase Authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
};

function SignInInner() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const nextPath = useMemo(() => {
    const raw = searchParams.get("next") || "/";
    return raw.startsWith("/") ? raw : "/";
  }, [searchParams]);

  const urlError = searchParams.get("error");
  const urlErrorDetail = searchParams.get("message");
  const configured = isSupabaseConfigured();

  const displayedError =
    localError ||
    (urlError ? ERROR_MESSAGES[urlError] || urlErrorDetail || "Authentication failed." : null);

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setLocalError(ERROR_MESSAGES.not_configured);
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        nextPath
      )}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });
      if (error) {
        setLocalError(error.message || "Failed to start Google sign-in.");
        setLoading(false);
      }
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Network error during sign-in."
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0D1015] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A8B0BA] transition hover:text-[#F1F3F5]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to LineUp Marketplace
        </Link>

        <div className="rounded-2xl border border-[#303944] bg-[#1B2028] p-7 shadow-2xl sm:p-8">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#303944] bg-[#222831] text-[#79B8D0]">
              <Hexagon className="h-5 w-5 stroke-[2.2]" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#F1F3F5]">
                Sign in to LineUp
              </h1>
              <p className="text-xs text-[#A8B0BA]">
                Industrial Spare-Parts Procurement & Dispatch
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#A8B0BA]">
            Use your Google account to access verified MIDC supplier stock,
            submit part requests, or list your inventory.
          </p>

          {!configured && !displayedError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E9A45D]/40 bg-[#E9A45D]/10 p-3.5 text-xs text-[#E9A45D]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{ERROR_MESSAGES.not_configured}</span>
            </div>
          )}

          {displayedError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3.5 text-xs text-[#F87171]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{displayedError}</span>
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#303944] bg-[#222831] px-4 text-sm font-semibold text-[#F1F3F5] transition-all duration-150 hover:border-[#465261] hover:bg-[#2A313C] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#79B8D0]" />
                  <span>Connecting to Google...</span>
                </>
              ) : (
                <>
                  <GoogleLogo />
                  <span>Continue with Google</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-[#303944] pt-4 text-xs text-[#7F8995]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#49C995]" />
            <span>
              Secured by Supabase OAuth 2.0. We never store your Google password.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0D1015] text-sm text-[#A8B0BA]">
          Loading sign-in...
        </div>
      }
    >
      <SignInInner />
    </Suspense>
  );
}
