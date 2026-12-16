"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Loader2,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { BusinessRole, UserProfile } from "@/lib/supabase/config";

function ProfileInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const initialTab = searchParams.get("tab") || "profile";
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [industrialLocation, setIndustrialLocation] = useState("Hingna MIDC");
  const [businessRole, setBusinessRole] = useState<BusinessRole>("both");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.status === 401) {
          router.replace(`/auth/signin?next=${encodeURIComponent("/profile")}`);
          return;
        }
        const data = await res.json();
        if (!active) return;
        const p = data.profile as UserProfile | null;
        setProfile(p);
        if (p) {
          setFullName(p.full_name || "");
          setBusinessName(p.business_name || "");
          setPhone(p.phone || "");
          setIndustrialLocation(p.industrial_location || "Hingna MIDC");
          setBusinessRole(p.business_role || "both");
        }
      } catch {
        pushToast("Failed to load profile.", "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [pushToast, router]);

  const handleSave = async (e: React.FormEvent) => {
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
      if (!res.ok) throw new Error(data.error || "Update failed");
      setProfile(data.profile);
      pushToast("Profile updated successfully.", "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    pushToast("Signed out.", "info");
    router.replace("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0D1015] text-sm text-[#A8B0BA]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#79B8D0]" />
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1015] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A8B0BA] transition hover:text-[#F1F3F5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Marketplace
          </Link>

          <Button type="button" variant="secondary" size="sm" onClick={handleSignOut}>
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </div>

        {/* Google Identity Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#303944] bg-[#1B2028] p-6">
          <div className="flex items-center gap-4">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.full_name || "Google Profile"}
                className="h-14 w-14 rounded-full border border-[#303944] object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#303944] bg-[#222831] text-[#79B8D0]">
                <User className="h-6 w-6" />
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold text-[#F1F3F5]">
                {profile?.full_name || "LineUp Member"}
              </h1>
              <p className="text-xs text-[#A8B0BA]">{profile?.email}</p>
              <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#49C995]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Google Account •{" "}
                {initialTab === "business"
                  ? "Business Details"
                  : initialTab === "settings"
                  ? "Account Settings"
                  : "My Profile"}
              </span>
            </div>
          </div>
        </div>

        {/* Editable Business Profile */}
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-[#303944] bg-[#1B2028] p-6"
        >
          <div className="flex items-center gap-2 border-b border-[#303944] pb-3">
            <Building2 className="h-4 w-4 text-[#79B8D0]" />
            <h2 className="text-sm font-semibold text-[#F1F3F5]">
              Business & Marketplace Settings
            </h2>
          </div>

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
                Business / Company Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full rounded-xl border border-[#303944] bg-[#121820] px-3 py-2 text-sm text-[#F1F3F5] focus:border-[#79B8D0] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A8B0BA]">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#303944] bg-[#121820] px-3 py-2 text-sm text-[#F1F3F5] focus:border-[#79B8D0] focus:outline-none"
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
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    businessRole === role.id
                      ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]"
                      : "border-[#303944] bg-[#121820] text-[#A8B0BA] hover:text-[#F1F3F5]"
                  }`}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" disabled={saving}>
              <CheckCircle2 className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0D1015] text-sm text-[#A8B0BA]">
          Loading profile...
        </div>
      }
    >
      <ProfileInner />
    </Suspense>
  );
}
