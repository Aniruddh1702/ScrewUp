"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Hexagon, Lock } from "lucide-react";
import { NAGPUR_ZONES } from "@/lib/zones";
import { useToast } from "@/components/ui/Toast";

type AuthMode = "login" | "register";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const nextPath = searchParams.get("next") || "/";

  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [zone, setZone] = useState<string>(NAGPUR_ZONES[0]);
  const [role, setRole] = useState<"buyer" | "supplier">("buyer");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, companyName, zone, role };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Authentication failed.");
        return;
      }

      pushToast(
        mode === "login"
          ? `Signed in as ${data.user.companyName}`
          : `Account created for ${data.user.companyName}`,
        "ok"
      );
      router.push(nextPath.startsWith("/") ? nextPath : "/");
      router.refresh();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#101318] px-4 py-8 text-white sm:px-6">
      {/* Top Back + Brand */}
      <div className="mx-auto flex w-full max-w-[440px] items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161a21] text-[#C7F34A] ring-1 ring-white/10">
            <Hexagon className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="text-lg font-black tracking-tight text-white">
            LineUp
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9ca3af] transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>

      {/* Auth Card */}
      <div className="mx-auto my-8 w-full max-w-[440px] rounded-[24px] border border-white/10 bg-[#161a21] p-6 shadow-2xl sm:p-8">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7F34A]">
          <Lock className="h-3.5 w-3.5" />
          <span>Nagpur MIDC Network</span>
        </div>

        <h1 className="mt-2 text-2xl font-black tracking-tight text-white">
          {mode === "login" ? "Sign in to LineUp" : "Create your account"}
        </h1>
        <p className="mt-1 text-sm text-[#9ca3af]">
          {mode === "login"
            ? "Access live spare-part requests, orders, and supplier tools."
            : "Register your factory or spare-parts depot."}
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-[#101318] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition ${
              mode === "login"
                ? "bg-[#C7F34A] text-[#111111]"
                : "text-[#9ca3af] hover:text-white"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg(null);
            }}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition ${
              mode === "register"
                ? "bg-[#C7F34A] text-[#111111]"
                : "text-[#9ca3af] hover:text-white"
            }`}
          >
            Create account
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs font-medium text-red-200"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-semibold text-white/90"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rajesh Kulkarni"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#101318] px-3.5 text-sm text-white placeholder:text-[#6b7280] focus:border-[#C7F34A] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="auth-company"
                    className="mb-1.5 block text-xs font-semibold text-white/90"
                  >
                    Factory / Company
                  </label>
                  <input
                    id="auth-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Apex Packaging"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#101318] px-3.5 text-sm text-white placeholder:text-[#6b7280] focus:border-[#C7F34A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-zone"
                    className="mb-1.5 block text-xs font-semibold text-white/90"
                  >
                    MIDC Zone
                  </label>
                  <select
                    id="auth-zone"
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white focus:border-[#C7F34A] focus:outline-none"
                  >
                    {NAGPUR_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-white/90">
                  Account Type
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ["buyer", "Factory Buyer"],
                      ["supplier", "Parts Supplier"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRole(val)}
                      className={`min-h-[40px] rounded-xl border text-xs font-semibold transition ${
                        role === val
                          ? "border-[#C7F34A] bg-[#C7F34A]/15 text-[#C7F34A]"
                          : "border-white/10 bg-[#101318] text-[#9ca3af] hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold text-white/90"
            >
              Work Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#101318] px-3.5 text-sm text-white placeholder:text-[#6b7280] focus:border-[#C7F34A] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold text-white/90"
            >
              Password {mode === "register" ? "(min 8 characters)" : ""}
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={mode === "register" ? 8 : 1}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-white/15 bg-[#101318] pl-3.5 pr-11 text-sm text-white placeholder:text-[#6b7280] focus:border-[#C7F34A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#9ca3af] hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full rounded-full bg-[#C7F34A] px-5 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#d8fa6e] disabled:opacity-50"
          >
            {submitting
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-[#9ca3af]">
        Made for Nagpur MIDC
      </p>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#101318] p-8 text-center text-sm text-[#9ca3af]">
          Loading...
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
