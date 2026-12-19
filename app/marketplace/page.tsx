"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { CategorySummary } from "@/components/CategorySidebar";
import { BuyView, AiSubstituteItem } from "@/components/BuyView";
import { ProductDetailDrawer } from "@/components/ProductDetailDrawer";
import { useToast } from "@/components/ui/Toast";
import { slugToCategory } from "@/lib/categories";
import type { ISosPing, ISparePart } from "@/models/Inventory";

const RECENT_KEY = "lineup_recent_searches";

function fileToBase64(
  file: File
): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const idx = dataUrl.indexOf(",");
      resolve({
        base64: idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl,
        mimeType: file.type || "image/jpeg",
      });
    };
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}

function MarketplaceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("q") || ""
  );
  const [debouncedQuery, setDebouncedQuery] = useState(
    () => searchParams.get("q") || ""
  );
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const raw = searchParams.get("cat") || "";
    if (!raw || raw === "All Parts") return "All Parts";
    return slugToCategory(raw)?.name || raw;
  });
  const [selectedSubcategory, setSelectedSubcategory] = useState(
    () => searchParams.get("sub") || "All"
  );
  const [selectedZone, setSelectedZone] = useState(
    () => searchParams.get("zone") || "All zones"
  );
  const [selectedBrand, setSelectedBrand] = useState(
    () => searchParams.get("brand") || "All brands"
  );
  const [selectedSupplier, setSelectedSupplier] = useState(
    () => searchParams.get("supplier") || ""
  );
  const [inStockOnly, setInStockOnly] = useState(
    () =>
      searchParams.get("inStock") === "true" || searchParams.get("stock") === "1"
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
  const [imageSearching, setImageSearching] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSubstitutes, setAiSubstitutes] = useState<AiSubstituteItem[]>([]);
  const [broadcasting, setBroadcasting] = useState(false);

  const [dispatchPart, setDispatchPart] = useState<ISparePart | null>(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    const rawCat = searchParams.get("cat") || "";
    const cat =
      !rawCat || rawCat === "All Parts"
        ? "All Parts"
        : slugToCategory(rawCat)?.name || rawCat;
    const sub = searchParams.get("sub") || "All";
    const zone = searchParams.get("zone") || "All zones";
    const brand = searchParams.get("brand") || "All brands";
    const sup = searchParams.get("supplier") || "";
    const inStock =
      searchParams.get("inStock") === "true" ||
      searchParams.get("stock") === "1";
    const sort = searchParams.get("sort") || "eta";

    setSearchInput(q);
    setDebouncedQuery(q);
    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setSelectedZone(zone);
    setSelectedBrand(brand);
    setSelectedSupplier(sup);
    setInStockOnly(inStock);
    setSortBy(sort);
  }, [searchParams]);

  const saveRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    try {
      const prev = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const next = [clean, ...prev.filter((t: string) => t !== clean)].slice(0, 5);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setLimit(12);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
    if (selectedCategory !== "All Parts") params.set("cat", selectedCategory);
    if (selectedSubcategory !== "All") params.set("sub", selectedSubcategory);
    if (selectedZone !== "All zones") params.set("zone", selectedZone);
    if (selectedBrand !== "All brands") params.set("brand", selectedBrand);
    if (inStockOnly) params.set("inStock", "true");
    if (sortBy !== "eta") params.set("sort", sortBy);

    const qs = params.toString();
    router.replace(qs ? `/marketplace?${qs}` : "/marketplace", { scroll: false });
  }, [
    debouncedQuery,
    inStockOnly,
    router,
    selectedBrand,
    selectedCategory,
    selectedSubcategory,
    selectedSupplier,
    selectedZone,
    sortBy,
  ]);

  const fetchCategories = useCallback(async () => {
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
  }, []);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    setAiSubstitutes([]);
    try {
      const params = new URLSearchParams();
      if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
      if (selectedCategory !== "All Parts") params.set("cat", selectedCategory);
      if (selectedSubcategory !== "All") params.set("sub", selectedSubcategory);
      if (selectedZone !== "All zones") params.set("zone", selectedZone);
      if (selectedBrand !== "All brands") params.set("brand", selectedBrand);
      if (selectedSupplier) params.set("supplier", selectedSupplier);
      if (inStockOnly) params.set("inStock", "true");
      params.set("sort", sortBy);
      params.set("limit", String(limit));

      const invRes = await fetch(`/api/inventory?${params.toString()}`, {
        cache: "no-store",
      });
      const invJson = await invRes.json();
      if (!invRes.ok) throw new Error(invJson.error || "Failed to load");

      setParts(invJson.parts || []);
      setTotalMatchedCount(invJson.totalCount ?? (invJson.parts || []).length);
      setBrands(invJson.brands || []);
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to load inventory",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [
    debouncedQuery,
    inStockOnly,
    limit,
    pushToast,
    selectedBrand,
    selectedCategory,
    selectedSubcategory,
    selectedSupplier,
    selectedZone,
    sortBy,
  ]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleImageSearch = async (file: File) => {
    setImageSearching(true);
    try {
      const { base64, mimeType } = await fileToBase64(file);
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "search_match",
          textInput: "Identify part code and component from photo",
          imageBase64: base64,
          mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Photo identification failed");
      const identified = data.identifiedPart || "";
      if (identified) {
        setSearchInput(identified);
        setDebouncedQuery(identified);
        saveRecentSearch(identified);
        pushToast(`Identified part: ${identified}`, "ok");
      }
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not identify photo",
        "error"
      );
    } finally {
      setImageSearching(false);
    }
  };

  const handleAskAi = async () => {
    if (!debouncedQuery.trim()) return;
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
          textInput: debouncedQuery.trim(),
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
      if (subs.length === 0) {
        pushToast("No compatible substitutes found in local stock.", "info");
      }
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "AI substitute lookup failed",
        "error"
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppShell
      searchInput={searchInput}
      onSearchInputChange={setSearchInput}
      onSearchSubmit={(val) => {
        setDebouncedQuery(val);
        saveRecentSearch(val);
      }}
      onImageSearch={handleImageSearch}
      imageSearching={imageSearching}
    >
      {({ profile, requireAuth }) => {
        const handleBroadcastRequest = async () => {
          if (!requireAuth("/marketplace")) return;
          const q = debouncedQuery.trim() || "Industrial Spare Part";
          setBroadcasting(true);
          try {
            const res = await fetch("/api/ping", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                query: q,
                buyerFactory: profile?.business_name
                  ? `${profile.business_name} · ${profile.industrial_location || "Nagpur MIDC"}`
                  : "Apex Packaging · Hingna MIDC",
              }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Broadcast failed");
            void (data.ping as ISosPing);
            pushToast(`Request broadcasted for "${q}"`, "ok");
          } catch (err) {
            pushToast(
              err instanceof Error ? err.message : "Broadcast failed",
              "error"
            );
          } finally {
            setBroadcasting(false);
          }
        };

        return (
          <>
            <BuyView
              pageTitle="Industrial Spare Parts Catalogue"
              pageDescription="Browse verified spare parts across Hingna, Butibori, MIHAN, and Central Ave."
              categories={categories}
              totalCatalogCount={totalCatalogCount}
              parts={parts}
              totalMatchedCount={totalMatchedCount}
              brands={brands}
              loading={loading || imageSearching}
              query={debouncedQuery}
              onQueryChange={setSearchInput}
              selectedCategory={selectedCategory}
              selectedSubcategory={selectedSubcategory}
              selectedZone={selectedZone}
              selectedBrand={selectedBrand}
              inStockOnly={inStockOnly}
              sortBy={sortBy}
              viewMode={viewMode}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                setSelectedSubcategory("All");
                setLimit(12);
              }}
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
              onOpenDetail={(p) => setDispatchPart(p)}
              onDispatch={(part) => {
                if (!requireAuth("/marketplace")) return;
                setDispatchPart(part);
              }}
              onAskAi={handleAskAi}
              aiLoading={aiLoading}
              aiSubstitutes={aiSubstitutes}
              onBroadcastRequest={handleBroadcastRequest}
              broadcasting={broadcasting}
            />

            <ProductDetailDrawer
              part={dispatchPart}
              onClose={() => setDispatchPart(null)}
              onRequestConfirmed={() => {
                fetchInventory();
              }}
            />
          </>
        );
      }}
    </AppShell>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center text-sm text-[#777777]">
          Loading Marketplace...
        </div>
      }
    >
      <MarketplaceInner />
    </Suspense>
  );
}
