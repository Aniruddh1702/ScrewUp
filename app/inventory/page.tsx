"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Package, Plus, Save, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProductImage } from "@/components/ProductImage";
import { SellView } from "@/components/SellView";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { CATEGORY_NAMES } from "@/lib/categories";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ISparePart } from "@/models/Inventory";

export default function InventoryManagementPage() {
  const { pushToast } = useToast();
  const [listings, setListings] = useState<ISparePart[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    priceInr: string;
    stockQty: string;
  }>({ priceInr: "", stockQty: "" });

  // Manual Add New Product Form
  const [showManualForm, setShowManualForm] = useState(false);
  const [savingManual, setSavingManual] = useState(false);
  const [manual, setManual] = useState({
    partCode: "",
    name: "",
    brand: "",
    category: CATEGORY_NAMES[0],
    specs: "",
    priceInr: "",
    stockQty: "5",
    supplierName: "Shree Ganesh Mill Stores",
    zone: "Hingna MIDC",
  });

  const loadListings = useCallback(async () => {
    setLoadingListings(true);
    try {
      const res = await fetch("/api/inventory?limit=50", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setListings(data.parts || []);
    } catch {
      // ignore
    } finally {
      setLoadingListings(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleManualAdd = async (
    e: React.FormEvent,
    requireAuth: (p?: string) => boolean
  ) => {
    e.preventDefault();
    if (!requireAuth("/inventory")) return;
    setSavingManual(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName: manual.supplierName,
          zone: manual.zone,
          items: [
            {
              partCode: manual.partCode,
              name: manual.name,
              brand: manual.brand || "Generic",
              category: manual.category,
              specs: manual.specs || manual.name,
              priceInr: Number(manual.priceInr) || 100,
              stockQty: Number(manual.stockQty) || 1,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add product");
      pushToast(`Added ${manual.partCode.toUpperCase()} to inventory!`, "ok");
      setManual((m) => ({
        ...m,
        partCode: "",
        name: "",
        brand: "",
        specs: "",
        priceInr: "",
        stockQty: "5",
      }));
      setShowManualForm(false);
      await loadListings();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setSavingManual(false);
    }
  };

  const handleSaveEdit = async (
    id: string,
    requireAuth: (p?: string) => boolean
  ) => {
    if (!requireAuth("/inventory")) return;
    try {
      const res = await fetch(`/api/inventory/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceInr: Number(editDraft.priceInr),
          stockQty: Number(editDraft.stockQty),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      setListings((prev) =>
        prev.map((item) =>
          String(item._id) === id ? (data.part as ISparePart) : item
        )
      );
      setEditingId(null);
      pushToast("Listing updated", "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleDelete = async (
    id: string,
    partCode: string,
    requireAuth: (p?: string) => boolean
  ) => {
    if (!requireAuth("/inventory")) return;
    try {
      const res = await fetch(`/api/inventory/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setListings((prev) => prev.filter((item) => String(item._id) !== id));
      pushToast(`Removed ${partCode}`, "info");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <AppShell>
      {({ requireAuth }) => (
        <div className="mx-auto max-w-5xl space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#111111]">
                Supplier Inventory Management
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Add new spare parts manually or via AI stock-list parsing, and
                edit live pricing or quantities.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setShowManualForm((v) => !v)}
            >
              <Plus className="h-4 w-4" />
              {showManualForm ? "Hide Manual Form" : "Add Single Product"}
            </Button>
          </div>

          {showManualForm && (
            <form
              onSubmit={(e) => handleManualAdd(e, requireAuth)}
              className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-6"
            >
              <h2 className="text-base font-bold text-[#111111]">
                Add New Spare Part
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Part Code / SKU (e.g. 6205-2RS)"
                  value={manual.partCode}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, partCode: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={manual.name}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, name: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
                <input
                  type="text"
                  required
                  placeholder="Manufacturer / Brand"
                  value={manual.brand}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, brand: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
                <select
                  value={manual.category}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, category: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                >
                  {CATEGORY_NAMES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Unit Price (₹)"
                  value={manual.priceInr}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, priceInr: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Available Qty"
                  value={manual.stockQty}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, stockQty: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
                <input
                  type="text"
                  placeholder="Supplier Name"
                  value={manual.supplierName}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, supplierName: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
                <select
                  value={manual.zone}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, zone: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                >
                  {NAGPUR_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Technical Specifications"
                  value={manual.specs}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, specs: e.target.value }))
                  }
                  className="h-10 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111111]"
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={savingManual}>
                  {savingManual ? "Publishing..." : "Publish Product"}
                </Button>
              </div>
            </form>
          )}

          {/* Bulk AI Ledger Upload */}
          <SellView
            onSaved={async () => {
              await loadListings();
            }}
          />

          {/* Manage Existing Listings Table */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#111111]" />
              <h2 className="text-lg font-bold text-[#111111]">
                Active Inventory Listings ({listings.length})
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
              {loadingListings ? (
                <p className="p-8 text-center text-xs text-[#777777]">
                  Loading inventory...
                </p>
              ) : listings.length === 0 ? (
                <p className="p-8 text-center text-xs text-[#777777]">
                  No inventory listings yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-[#777777]">
                        <th className="px-4 py-3 font-semibold">Part</th>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Zone</th>
                        <th className="px-4 py-3 font-semibold">Stock</th>
                        <th className="px-4 py-3 font-semibold">Price (₹)</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F3F2]">
                      {listings.map((item) => {
                        const id = String(item._id);
                        const isEditing = editingId === id;
                        return (
                          <tr
                            key={id}
                            className="transition hover:bg-[#F8F9FA]"
                          >
                            <td className="px-4 py-3">
                              <Link
                                href={`/marketplace/${encodeURIComponent(id)}`}
                                className="flex items-center gap-3"
                              >
                                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB]">
                                  <ProductImage
                                    partCode={item.partCode}
                                    name={item.name}
                                    category={item.category}
                                    subcategory={item.subcategory}
                                    specs={item.specs}
                                    className="h-full w-full"
                                  />
                                </div>
                                <span className="mono font-bold text-[#111111] hover:underline">
                                  {item.partCode}
                                </span>
                              </Link>
                            </td>
                            <td className="max-w-[220px] truncate px-4 py-3 font-medium text-[#111111]">
                              {item.name}
                            </td>
                            <td className="px-4 py-3 text-[#777777]">
                              {item.zone}
                            </td>
                            <td className="px-4 py-3">
                              {isEditing ? (
                                <input
                                  type="number"
                                  min={0}
                                  value={editDraft.stockQty}
                                  onChange={(e) =>
                                    setEditDraft((d) => ({
                                      ...d,
                                      stockQty: e.target.value,
                                    }))
                                  }
                                  className="w-16 rounded-lg border border-[#111111] px-2 py-1 text-xs"
                                />
                              ) : (
                                <Badge
                                  variant={item.stockQty > 0 ? "ok" : "error"}
                                >
                                  {item.stockQty} units
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#111111]">
                              {isEditing ? (
                                <input
                                  type="number"
                                  min={1}
                                  value={editDraft.priceInr}
                                  onChange={(e) =>
                                    setEditDraft((d) => ({
                                      ...d,
                                      priceInr: e.target.value,
                                    }))
                                  }
                                  className="w-20 rounded-lg border border-[#111111] px-2 py-1 text-xs"
                                />
                              ) : (
                                `₹${item.priceInr.toLocaleString("en-IN")}`
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSaveEdit(id, requireAuth)
                                      }
                                      className="rounded-lg bg-[#111111] p-1.5 text-[#C7F34A]"
                                      aria-label="Save changes"
                                    >
                                      <Save className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      className="rounded-lg bg-[#F1F3F2] p-1.5 text-[#777777]"
                                      aria-label="Cancel edit"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingId(id);
                                        setEditDraft({
                                          priceInr: String(item.priceInr),
                                          stockQty: String(item.stockQty),
                                        });
                                      }}
                                      className="rounded-lg bg-[#F1F3F2] p-1.5 text-[#111111] hover:bg-[#E5E7EB]"
                                      aria-label={`Edit ${item.partCode}`}
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleDelete(
                                          id,
                                          item.partCode,
                                          requireAuth
                                        )
                                      }
                                      className="rounded-lg bg-[#FEE2E2] p-1.5 text-[#DC2626] hover:bg-[#FECACA]"
                                      aria-label={`Delete ${item.partCode}`}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
