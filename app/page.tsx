"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EditorialHero } from "@/components/EditorialHero";
import { ProductCarouselSection } from "@/components/ProductCarouselSection";
import {
  EditorialFooter,
  EditorialShowcaseSections,
} from "@/components/EditorialShowcaseSections";
import { ProductDetailDrawer } from "@/components/ProductDetailDrawer";
import { DispatchModal } from "@/components/DispatchModal";
import { useToast } from "@/components/ui/Toast";
import type { CategorySummary } from "@/components/CategorySidebar";
import type { ISparePart, ISupplier } from "@/models/Inventory";

export default function EditorialHomePage() {
  const router = useRouter();
  const { pushToast } = useToast();

  const [parts, setParts] = useState<ISparePart[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [stats, setStats] = useState({
    totalParts: 0,
    totalSuppliers: 0,
    totalDispatches: 0,
    avgEtaMinutes: 20,
  });

  const [detailPart, setDetailPart] = useState<ISparePart | null>(null);
  const [dispatchPart, setDispatchPart] = useState<ISparePart | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());

  const loadHomepageData = useCallback(async () => {
    try {
      const [catRes, invRes, analRes] = await Promise.all([
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/inventory?limit=50", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
      ]);
      const [catData, invData, analData] = await Promise.all([
        catRes.json(),
        invRes.json(),
        analRes.json(),
      ]);

      const loadedParts = (invData.parts || []) as ISparePart[];
      const loadedSuppliers = (invData.suppliers || []) as ISupplier[];

      setCategories(catData.categories || []);
      setParts(loadedParts);
      setSuppliers(loadedSuppliers);
      setBrands(invData.brands || []);
      setStats({
        totalParts: catData.totalCount || loadedParts.length,
        totalSuppliers: loadedSuppliers.length,
        totalDispatches: analData.totalDispatches || 0,
        avgEtaMinutes: analData.avgEta || 20,
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadHomepageData();
  }, [loadHomepageData]);

  const toggleSave = (part: ISparePart) => {
    const id = String(part._id);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        pushToast(`Removed ${part.partCode} from saved parts`, "info");
      } else {
        next.add(id);
        pushToast(`Saved ${part.partCode}`, "ok");
      }
      return next;
    });
  };

  const toggleCompare = (part: ISparePart) => {
    const id = String(part._id);
    setCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 3) {
          pushToast("You can compare up to 3 parts at once.", "info");
          return prev;
        }
        next.add(id);
      }
      return next;
    });
  };

  const bearings = useMemo(
    () => parts.filter((p) => p.category.includes("Bearings")),
    [parts]
  );
  const fasteners = useMemo(
    () => parts.filter((p) => p.category.includes("Fasteners")),
    [parts]
  );
  const motors = useMemo(
    () =>
      parts.filter(
        (p) =>
          p.category.includes("Motors") || p.category.includes("Electrical")
      ),
    [parts]
  );
  const hydraulics = useMemo(
    () => parts.filter((p) => p.category.includes("Hydraulics")),
    [parts]
  );
  const recentParts = useMemo(() => parts.slice(0, 8), [parts]);

  const comparedParts = useMemo(
    () => parts.filter((p) => compareIds.has(String(p._id))),
    [parts, compareIds]
  );

  return (
    <AppShell>
      {({ requireAuth }) => (
        <div className="space-y-16 sm:space-y-20">
          {/* HERO SECTION */}
          <EditorialHero
            categories={categories}
            onListInventory={() => {
              if (!requireAuth("/inventory")) return;
              router.push("/inventory");
            }}
          />

          {/* TRUSTED SUPPLIERS + MARQUEE + CATEGORIES */}
          <EditorialShowcaseSections
            suppliers={suppliers}
            categories={categories}
            brands={brands}
            stats={stats}
          />

          {/* TRENDING HORIZONTAL PRODUCT CAROUSELS */}
          <div className="space-y-14">
            <ProductCarouselSection
              eyebrow="Trending"
              title="Bearings & Bushings"
              viewAllHref="/marketplace/category/bearings-bushings"
              parts={bearings}
              onOpenDetail={(p) =>
                router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
              }
              onDispatch={(p) => {
                if (!requireAuth("/marketplace")) return;
                setDispatchPart(p);
              }}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />

            <ProductCarouselSection
              eyebrow="Popular"
              title="Nuts, Bolts & Fasteners"
              viewAllHref="/marketplace/category/nuts-bolts-fasteners"
              parts={fasteners}
              onOpenDetail={(p) =>
                router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
              }
              onDispatch={(p) => {
                if (!requireAuth("/marketplace")) return;
                setDispatchPart(p);
              }}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />

            <ProductCarouselSection
              eyebrow="Power Systems"
              title="Industrial Motors & Drives"
              viewAllHref="/marketplace/category/motors-drives"
              parts={motors}
              onOpenDetail={(p) =>
                router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
              }
              onDispatch={(p) => {
                if (!requireAuth("/marketplace")) return;
                setDispatchPart(p);
              }}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />

            <ProductCarouselSection
              eyebrow="Fluid Control"
              title="Pneumatics & Hydraulics"
              viewAllHref="/marketplace/category/pneumatics-hydraulics"
              parts={hydraulics}
              onOpenDetail={(p) =>
                router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
              }
              onDispatch={(p) => {
                if (!requireAuth("/marketplace")) return;
                setDispatchPart(p);
              }}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />

            <ProductCarouselSection
              eyebrow="Latest Stock"
              title="Recently Added Parts"
              viewAllHref="/marketplace"
              parts={recentParts}
              onOpenDetail={(p) =>
                router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
              }
              onDispatch={(p) => {
                if (!requireAuth("/marketplace")) return;
                setDispatchPart(p);
              }}
              savedIds={savedIds}
              onToggleSave={toggleSave}
              compareIds={compareIds}
              onToggleCompare={toggleCompare}
            />
          </div>

          {/* GALLERY / FOOTER */}
          <EditorialFooter />

          {/* Compare Parts Floating Bar */}
          {comparedParts.length > 0 && (
            <div className="fixed bottom-4 left-1/2 z-40 flex w-[92vw] max-w-2xl -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-[#111111]/15 bg-[#101318] px-5 py-3 text-white shadow-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#C7F34A]">
                  Compare ({comparedParts.length}/3):
                </span>
                {comparedParts.map((cp) => (
                  <span
                    key={String(cp._id)}
                    className="mono rounded-full bg-white/10 px-2.5 py-0.5 text-[11px]"
                  >
                    {cp.partCode} · ₹{cp.priceInr} · {cp.etaMinutes}m
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCompareIds(new Set())}
                className="rounded-full p-1 text-white/70 hover:text-white"
                aria-label="Clear comparison"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <ProductDetailDrawer
            part={detailPart}
            onClose={() => setDetailPart(null)}
            onDispatch={(p) => {
              if (!requireAuth("/marketplace")) return;
              setDispatchPart(p);
            }}
          />

          <DispatchModal
            part={dispatchPart}
            onClose={() => setDispatchPart(null)}
            onSuccess={() => {
              loadHomepageData();
            }}
          />
        </div>
      )}
    </AppShell>
  );
}
