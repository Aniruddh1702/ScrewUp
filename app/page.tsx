"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EditorialHero } from "@/components/EditorialHero";
import {
  EditorialFooter,
  EditorialShowcaseSections,
} from "@/components/EditorialShowcaseSections";
import { ScrollReveal } from "@/components/ScrollReveal";
import type { CategorySummary } from "@/components/CategorySidebar";
import type { ISparePart, ISupplier } from "@/models/Inventory";

export default function EditorialHomePage() {
  const router = useRouter();

  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [stats, setStats] = useState({
    totalParts: 0,
    totalSuppliers: 0,
    totalDispatches: 0,
    avgEtaMinutes: 20,
  });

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

  return (
    <AppShell>
      {({ requireAuth }) => (
        <div className="space-y-16 sm:space-y-20">
          {/* HERO SECTION */}
          <EditorialHero
            onListInventory={() => {
              if (!requireAuth("/sell")) return;
              router.push("/sell");
            }}
          />

          {/* TRUSTED SUPPLIERS + MARQUEE + CATEGORIES */}
          <ScrollReveal>
            <EditorialShowcaseSections
              suppliers={suppliers}
              categories={categories}
              brands={brands}
              stats={stats}
            />
          </ScrollReveal>

          {/* FOOTER */}
          <ScrollReveal>
            <EditorialFooter />
          </ScrollReveal>
        </div>
      )}
    </AppShell>
  );
}
