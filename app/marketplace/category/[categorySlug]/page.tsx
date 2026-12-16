"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { CategorySummary } from "@/components/CategorySidebar";
import { BuyView, AiSubstituteItem } from "@/components/BuyView";
import { DispatchModal } from "@/components/DispatchModal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { slugToCategory } from "@/lib/categories";
import type { ISparePart } from "@/models/Inventory";

function CategoryInner() {
  const params = useParams<{ categorySlug: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const categoryDef = slugToCategory(params?.categorySlug || "");

  const [searchInput, setSearchInput] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState(
    () => searchParams.get("sub") || "All"
  );
  const [selectedZone, setSelectedZone] = useState(
    () => searchParams.get("zone") || "All zones"
  );
  const [selectedBrand, setSelectedBrand] = useState(
    () => searchParams.get("brand") || "All brands"
  );
  const [inStockOnly, setInStockOnly] = useState(
    () => searchParams.get("inStock") === "true"
  );
  const [sortBy, setSortBy] = useState(
    () => searchParams.get("sort") || "eta"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [limit, setLimit] = useState(12);

  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [totalCatalogCount, setTotalCatalogCount] = useState(0);
  const [parts, setParts] = useState<ISparePart[]>([]);
  const [totalMatchedCount, setTotalMatchedCount] = useState(0);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSubstitutes, setAiSubstitutes] = useState<AiSubstituteItem[]>([]);
  const [broadcasting, setBroadcasting] = useState(false);
  const [dispatchPart, setDispatchPart] = useState<ISparePart | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/categories", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) {
          setCategories(data.categories || []);
          setTotalCatalogCount(data.totalCount || 0);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const fetchCategoryInventory = useCallback(async () => {
    if (!categoryDef) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      qs.set("cat", categoryDef.name);
      if (searchInput.trim()) qs.set("q", searchInput.trim());
      if (selectedSubcategory !== "All") qs.set("sub", selectedSubcategory);
      if (selectedZone !== "All zones") qs.set("zone", selectedZone);
      if (selectedBrand !== "All brands") qs.set("brand", selectedBrand);
      if (inStockOnly) qs.set("inStock", "true");
      qs.set("sort", sortBy);
      qs.set("limit", String(limit));

      const res = await fetch(`/api/inventory?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load category");
      setParts(data.parts || []);
      setTotalMatchedCount(data.totalCount ?? (data.parts || []).length);
      setBrands(data.brands || []);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to load category",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [
    categoryDef,
    inStockOnly,
    limit,
    pushToast,
    searchInput,
    selectedBrand,
    selectedSubcategory,
    selectedZone,
    sortBy,
  ]);

  useEffect(() => {
    fetchCategoryInventory();
  }, [fetchCategoryInventory]);

  if (!categoryDef) {
    return (
      <AppShell>
        {() => (
          <div className="rounded-2xl bg-[#F1F3F2] p-12 text-center">
            <h1 className="text-xl font-bold text-[#111111]">
              Category Not Found
            </h1>
            <p className="mt-2 text-sm text-[#777777]">
              The requested industrial category does not exist.
            </p>
            <Link href="/marketplace" className="mt-5 inline-block">
              <Button type="button" variant="primary" size="md">
                Back to Marketplace
              </Button>
            </Link>
          </div>
        )}
      </AppShell>
    );
  }

  return (
    <AppShell>
      {({ profile, requireAuth }) => (
        <>
          <BuyView
            pageTitle={categoryDef.name}
            pageDescription={categoryDef.description}
            categories={categories}
            totalCatalogCount={totalCatalogCount}
            parts={parts}
            totalMatchedCount={totalMatchedCount}
            brands={brands}
            loading={loading}
            query={searchInput}
            onQueryChange={setSearchInput}
            selectedCategory={categoryDef.name}
            selectedSubcategory={selectedSubcategory}
            selectedZone={selectedZone}
            selectedBrand={selectedBrand}
            inStockOnly={inStockOnly}
            sortBy={sortBy}
            viewMode={viewMode}
            onSelectCategory={() => router.push("/marketplace")}
            onSelectSubcategory={(sub) => {
              setSelectedSubcategory(sub);
              setLimit(12);
            }}
            onSelectZone={(z) => {
              setSelectedZone(z);
              setLimit(12);
            }}
            onSelectBrand={(b) => {
              setSelectedBrand(b);
              setLimit(12);
            }}
            onToggleInStock={(val) => {
              setInStockOnly(val);
              setLimit(12);
            }}
            onChangeSort={setSortBy}
            onChangeViewMode={setViewMode}
            onLoadMore={() => setLimit((l) => l + 12)}
            hasMore={parts.length < totalMatchedCount}
            onOpenDetail={(p) =>
              router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
            }
            onDispatch={(part) => {
              if (!requireAuth(`/marketplace/category/${categoryDef.slug}`)) return;
              setDispatchPart(part);
            }}
            onAskAi={async () => {
              setAiLoading(false);
              setAiSubstitutes([]);
            }}
            aiLoading={aiLoading}
            aiSubstitutes={aiSubstitutes}
            onBroadcastRequest={async () => {
              if (!requireAuth(`/marketplace/category/${categoryDef.slug}`)) return;
              setBroadcasting(true);
              try {
                const res = await fetch("/api/ping", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    query: searchInput.trim() || categoryDef.name,
                    buyerFactory: profile?.business_name || "Apex Packaging • Hingna MIDC",
                  }),
                });
                if (res.ok) pushToast("Request broadcasted to MIDC suppliers", "ok");
              } finally {
                setBroadcasting(false);
              }
            }}
            broadcasting={broadcasting}
          />

          <DispatchModal
            part={dispatchPart}
            onClose={() => setDispatchPart(null)}
            onSuccess={() => {
              fetchCategoryInventory();
            }}
          />
        </>
      )}
    </AppShell>
  );
}

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center text-sm text-[#777777]">
          Loading category...
        </div>
      }
    >
      <CategoryInner />
    </Suspense>
  );
}
