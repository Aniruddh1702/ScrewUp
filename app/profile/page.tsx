"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ITeamMember, UserRole } from "@/models/User";

function ProfileInner() {
  const router = useRouter();
  const { pushToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [industrialLocation, setIndustrialLocation] = useState("Hingna MIDC");
  const [businessRole, setBusinessRole] = useState<UserRole>("buyer");
  const [gstin, setGstin] = useState("");
  const [spendLimitInr, setSpendLimitInr] = useState("50000");
  const [teamMembers, setTeamMembers] = useState<ITeamMember[]>([]);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<
    "buyer" | "approver" | "supplier"
  >("buyer");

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
        const p = data.profile;
        if (p) {
          setFullName(p.full_name || "");
          setEmail(p.email || "");
          setBusinessName(p.business_name || "");
          setIndustrialLocation(p.industrial_location || "Hingna MIDC");
          setBusinessRole((p.business_role as UserRole) || "buyer");
          setGstin(p.gstin || "");
          setSpendLimitInr(String(p.spendLimitInr ?? 50000));
          setTeamMembers(Array.isArray(p.teamMembers) ? p.teamMembers : []);
        }
      } catch {
        pushToast("Failed to load company profile.", "error");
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
          industrial_location: industrialLocation,
          business_role: businessRole,
          gstin,
          spendLimitInr: Number(spendLimitInr) || 0,
          teamMembers,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save profile");
      pushToast("Company profile & procurement settings saved!", "ok");
      router.refresh();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Save failed",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const addTeamMember = () => {
    if (!newMemberName.trim() || !newMemberEmail.trim()) {
      pushToast("Enter member name and email.", "error");
      return;
    }
    setTeamMembers((prev) => [
      ...prev,
      {
        name: newMemberName.trim(),
        email: newMemberEmail.trim().toLowerCase(),
        role: newMemberRole,
      },
    ]);
    setNewMemberName("");
    setNewMemberEmail("");
  };

  return (
    <AppShell>
      {() => (
        <div className="space-y-6">
          <PageHeader
            breadcrumb={[
              { label: "Home", href: "/" },
              { label: "Company Profile" },
            ]}
            title="Company Profile & Procurement Controls"
            description="Configure your GSTIN, PO spend approval limit, buyer/supplier role, and team members."
          />

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center text-sm text-[#9ca3af]">
              Loading company profile...
            </div>
          ) : (
            <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-white/10 bg-[#161a21] p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <Building2 className="h-4 w-4 text-[#C7F34A]" />
                  Organization & GST Details
                </h2>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                    Contact Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                    Email
                  </label>
                  <input
                    disabled
                    value={email}
                    className="h-10 w-full rounded-xl border border-white/10 bg-[#101318]/60 px-3 text-sm text-[#9ca3af]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                    Company / Factory Name
                  </label>
                  <input
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                      MIDC Zone
                    </label>
                    <select
                      value={industrialLocation}
                      onChange={(e) => setIndustrialLocation(e.target.value)}
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white"
                    >
                      {NAGPUR_ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                      Account Role
                    </label>
                    <select
                      value={businessRole}
                      onChange={(e) =>
                        setBusinessRole(e.target.value as UserRole)
                      }
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white"
                    >
                      <option value="buyer">Buyer</option>
                      <option value="supplier">Supplier</option>
                      <option value="both">Both (Buyer & Supplier)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                      GSTIN (15-char, optional)
                    </label>
                    <input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="27AAACA1234A1Z5"
                      maxLength={15}
                      className="mono h-10 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#9ca3af]">
                      PO Auto-Approval Limit (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={spendLimitInr}
                      onChange={(e) => setSpendLimitInr(e.target.value)}
                      className="mono h-10 w-full rounded-xl border border-white/15 bg-[#101318] px-3 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/10 bg-[#161a21] p-6">
                <div className="space-y-4">
                  <h2 className="flex items-center gap-2 text-base font-bold text-white">
                    <Users className="h-4 w-4 text-[#C7F34A]" />
                    Procurement Team Members
                  </h2>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="Name"
                      className="h-9 rounded-lg border border-white/15 bg-[#101318] px-3 text-xs text-white"
                    />
                    <input
                      type="email"
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="Email"
                      className="h-9 rounded-lg border border-white/15 bg-[#101318] px-3 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <select
                        value={newMemberRole}
                        onChange={(e) =>
                          setNewMemberRole(
                            e.target.value as "buyer" | "approver" | "supplier"
                          )
                        }
                        className="h-9 flex-1 rounded-lg border border-white/15 bg-[#101318] px-2 text-xs text-white"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="approver">Approver</option>
                        <option value="supplier">Supplier</option>
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={addTeamMember}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {teamMembers.length === 0 ? (
                    <p className="rounded-xl border border-white/10 bg-[#101318] p-4 text-xs text-[#9ca3af]">
                      No additional team members added yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {teamMembers.map((m, idx) => (
                        <div
                          key={`${m.email}-${idx}`}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-[#101318] px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-white">{m.name}</p>
                            <p className="text-[#9ca3af]">
                              {m.email} · {m.role}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setTeamMembers((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-[#9ca3af] hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button type="submit" variant="primary" disabled={saving}>
                  <ShieldCheck className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Company Settings"}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </AppShell>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#101318] p-8 text-center text-sm text-[#9ca3af]">
          Loading profile...
        </div>
      }
    >
      <ProfileInner />
    </Suspense>
  );
}
