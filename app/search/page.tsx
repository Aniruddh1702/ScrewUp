"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { CategorySummary } from "@/components/CategorySidebar";
import { BuyView, AiSubstituteItem } from "@/components/BuyView";
import { DispatchModal } from "@/components/DispatchModal";
import { useToast } from "@/components/ui/Toast";
import type { ISparePart } from "@/models/Inventory";

function SearchInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [selectedCategory, setSelectedCategory] = useState("All Parts");
  const [selectedSubcategory, setSelectedSubcategory] = useState("All");
  const [selectedZone, setSelectedZone] = useState("All zones");
  const [selectedBrand, setSelectedBrand] = useState("All brands");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("eta");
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
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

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

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setAiSubstitutes([]);
    try {
      const qs = new URLSearchParams();
      if (query.trim()) qs.set("q", query.trim());
      if (selectedCategory !== "All Parts") qs.set("cat", selectedCategory);
      if (selectedZone !== "All zones") qs.set("zone", selectedZone);
      if (selectedBrand !== "All brands") qs.set("brand", selectedBrand);
      if (inStockOnly) qs.set("inStock", "true");
      qs.set("sort", sortBy);
      qs.set("limit", String(limit));

      const res = await fetch(`/api/inventory?${qs.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setParts(data.parts || []);
      setTotalMatchedCount(data.totalCount ?? (data.parts || []).length);
      setBrands(data.brands || []);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Search error", "error");
    } finally {
      setLoading(false);
    }
  }, [
    inStockOnly,
    limit,
    pushToast,
    query,
    selectedBrand,
    selectedCategory,
    selectedZone,
    sortBy,
  ]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleAskAi = async () => {
    if (!query.trim()) return;
    setAiLoading(true);
    try {
      const allRes = await fetch("/api/inventory?limit=50", { cache: "no-store" });
      const allJson = await allRes.json();
      const allParts = (allJson.parts || []) as ISparePart[];

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "search_match",
          textInput: query.trim(),
          inventory: allParts,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI search failed");

      const subs: AiSubstituteItem[] = (data.matches || [])
        .map((m: { partId: string; partCode: string; reason: string }) => {
          const hit = allParts.find(
            (p) =>
              String(p._id) === m.partId ||
              p.partCode.toLowerCase() === m.partCode.toLowerCase()
          );
          return hit ? { part: hit, reason: m.reason } : null;
        })
        .filter((x: AiSubstituteItem | null): x is AiSubstituteItem => x !== null);

      setAiSubstitutes(subs);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "AI lookup failed", "error");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppShell
      searchInput={query}
      onSearchInputChange={(val) => {
        setQuery(val);
      }}
      onSearchSubmit={(val) => {
        const clean = val.trim();
        router.replace(clean ? `/search?q=${encodeURIComponent(clean)}` : "/search");
      }}
    >
      {({ profile, requireAuth }) => (
        <>
          <BuyView
            pageTitle={
              query.trim()
                ? `Search Results for "${query.trim()}"`
                : "Search Spare Parts"
            }
            pageDescription="Exact part code, brand, and specification matches across verified MIDC suppliers."
            categories={categories}
            totalCatalogCount={totalCatalogCount}
            parts={parts}
            totalMatchedCount={totalMatchedCount}
            brands={brands}
            loading={loading}
            query={query}
            onQueryChange={(val) => {
              setQuery(val);
              const clean = val.trim();
              router.replace(
                clean ? `/search?q=${encodeURIComponent(clean)}` : "/search",
                { scroll: false }
              );
            }}
            selectedCategory={selectedCategory}
            selectedSubcategory={selectedSubcategory}
            selectedZone={selectedZone}
            selectedBrand={selectedBrand}
            inStockOnly={inStockOnly}
            sortBy={sortBy}
            viewMode={viewMode}
            onSelectCategory={setSelectedCategory}
            onSelectSubcategory={setSelectedSubcategory}
            onSelectZone={setSelectedZone}
            onSelectBrand={setSelectedBrand}
            onToggleInStock={setInStockOnly}
            onChangeSort={setSortBy}
            onChangeViewMode={setViewMode}
            onLoadMore={() => setLimit((l) => l + 12)}
            hasMore={parts.length < totalMatchedCount}
            onOpenDetail={(p) =>
              router.push(`/marketplace/${encodeURIComponent(String(p._id))}`)
            }
            onDispatch={(part) => {
              if (!requireAuth(`/search?q=${encodeURIComponent(query)}`)) return;
              setDispatchPart(part);
            }}
            onAskAi={handleAskAi}
            aiLoading={aiLoading}
            aiSubstitutes={aiSubstitutes}
            onBroadcastRequest={async () => {
              if (!requireAuth(`/search?q=${encodeURIComponent(query)}`)) return;
              setBroadcasting(true);
              try {
                const res = await fetch("/api/ping", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    query: query.trim() || "Industrial Spare Part",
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
              fetchResults();
            }}
          />
        </>
      )}
    </AppShell>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center text-sm text-[#777777]">
          Loading search results...
        </div>
      }
    >
      <SearchInner />
    </Suspense>
  );
}
