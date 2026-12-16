"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, CheckCircle2, Hexagon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { BusinessRole } from "@/lib/supabase/config";

function OnboardingInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const nextRaw = searchParams.get("next") || "/";
  const safeNext = nextRaw.startsWith("/") ? nextRaw : "/";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [industrialLocation, setIndustrialLocation] = useState("Hingna MIDC");
  const [businessRole, setBusinessRole] = useState<BusinessRole>("both");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.status === 401) {
          router.replace(`/auth/signin?next=${encodeURIComponent("/onboarding")}`);
          return;
        }
        const data = await res.json();
        if (!active) return;

        if (data.profile?.onboarding_completed) {
          router.replace(safeNext);
          return;
        }

        setFullName(data.profile?.full_name || "");
        setBusinessEmail(data.profile?.business_email || data.user?.email || "");
        setBusinessName(data.profile?.business_name || "");
        setPhone(data.profile?.phone || "");
        if (data.profile?.industrial_location) {
          setIndustrialLocation(data.profile.industrial_location);
        }
        if (data.profile?.business_role) {
          setBusinessRole(data.profile.business_role);
        }
      } catch {
        pushToast("Could not load your account details.", "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [pushToast, router, safeNext]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          business_name: businessName,
          phone,
          industrial_location: industrialLocation,
          business_role: businessRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save onboarding");
      pushToast("Business profile saved. Welcome to LineUp!", "ok");
      router.replace(safeNext);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not save profile",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0D1015] text-sm text-[#A8B0BA]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#79B8D0]" />
        Preparing your LineUp workspace...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0D1015] px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl border border-[#303944] bg-[#1B2028] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#303944] bg-[#222831] text-[#79B8D0]">
            <Hexagon className="h-5 w-5 stroke-[2.2]" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-[#F1F3F5]">
              Complete Your Business Profile
            </h1>
            <p className="text-xs text-[#A8B0BA]">
              One-time setup to connect your factory or store to Nagpur MIDC.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A8B0BA]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#303944] bg-[#121820] px-3 py-2 text-sm text-[#F1F3F5] focus:border-[#79B8D0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A8B0BA]">
                Business Email (Verified via Google)
              </label>
              <input
                type="email"
                readOnly
                value={businessEmail}
                className="w-full cursor-not-allowed rounded-xl border border-[#303944] bg-[#121820]/60 px-3 py-2 text-sm text-[#7F8995]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A8B0BA]">
              Business / Company Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Apex Packaging Pvt Ltd"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-xl border border-[#303944] bg-[#121820] px-3 py-2 text-sm text-[#F1F3F5] placeholder:text-[#7F8995] focus:border-[#79B8D0] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A8B0BA]">
                Phone Number
              </label>
              <input
                type="tel"
                required
                placeholder="+91 98230 00000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#303944] bg-[#121820] px-3 py-2 text-sm text-[#F1F3F5] placeholder:text-[#7F8995] focus:border-[#79B8D0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A8B0BA]">
                Industrial Location
              </label>
              <select
                value={industrialLocation}
                onChange={(e) => setIndustrialLocation(e.target.value)}
                className="w-full rounded-xl border border-[#303944] bg-[#121820] px-3 py-2 text-sm text-[#F1F3F5] focus:border-[#79B8D0] focus:outline-none"
              >
                {NAGPUR_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
                <option value="Other Industrial Area">
                  Other Industrial Area
                </option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#A8B0BA]">
              Business Role
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: "buyer", label: "Buyer" },
                  { id: "supplier", label: "Supplier" },
                  { id: "both", label: "Both Buyer & Supplier" },
                ] as const
              ).map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setBusinessRole(role.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                    businessRole === role.id
                      ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]"
                      : "border-[#303944] bg-[#121820] text-[#A8B0BA] hover:border-[#465261] hover:text-[#F1F3F5]"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{role.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={saving}
              className="w-full"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? "Saving Profile..." : "Complete Setup & Continue"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0D1015] text-sm text-[#A8B0BA]">
          Loading onboarding...
        </div>
      }
    >
      <OnboardingInner />
    </Suspense>
  );
}
