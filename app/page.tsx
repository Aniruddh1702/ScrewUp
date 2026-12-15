"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TopBar, PageTab } from "@/components/TopBar";
import { CategorySummary } from "@/components/CategorySidebar";
import { BuyView, AiSubstituteItem } from "@/components/BuyView";
import { SellView } from "@/components/SellView";
import { RequestsView } from "@/components/RequestsView";
import { ProductDetailDrawer } from "@/components/ProductDetailDrawer";
import { DispatchModal } from "@/components/DispatchModal";
import { useToast } from "@/components/ui/Toast";
import type { IDispatch, ISosPing, ISparePart } from "@/models/Inventory";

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

function LineUpMarketplaceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const [activeTab, setActiveTab] = useState<PageTab>("buy");

  // URL-synced filters
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("q") || ""
  );
  const [debouncedQuery, setDebouncedQuery] = useState(
    () => searchParams.get("q") || ""
  );
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get("cat") || "All Parts"
  );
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

  // Data state
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [totalCatalogCount, setTotalCatalogCount] = useState(0);
  const [parts, setParts] = useState<ISparePart[]>([]);
  const [totalMatchedCount, setTotalMatchedCount] = useState(0);
  const [brands, setBrands] = useState<string[]>([]);
  const [pings, setPings] = useState<ISosPing[]>([]);
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [loading, setLoading] = useState(true);

  // Search UX state
  const [suggestions, setSuggestions] = useState<ISparePart[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [imageSearching, setImageSearching] = useState(false);

  // AI substitutes & broadcast
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSubstitutes, setAiSubstitutes] = useState<AiSubstituteItem[]>([]);
  const [broadcasting, setBroadcasting] = useState(false);

  // Drawers & Modals
  const [detailPart, setDetailPart] = useState<ISparePart | null>(null);
  const [dispatchPart, setDispatchPart] = useState<ISparePart | null>(null);

  const isFirstMount = useRef(true);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      if (saved) setRecentSearches(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const saveRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t !== clean)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Debounce search input 250ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setLimit(12);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Sync URL query params so links are shareable and back button works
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
    router.replace(qs ? `/?${qs}` : "/", { scroll: false });
  }, [
    debouncedQuery,
    inStockOnly,
    router,
    selectedBrand,
    selectedCategory,
    selectedSubcategory,
    selectedZone,
    sortBy,
  ]);

  // Sync state when browser back/forward changes URL
  useEffect(() => {
    const q = searchParams.get("q") || "";
    const cat = searchParams.get("cat") || "All Parts";
    const sub = searchParams.get("sub") || "All";
    const zone = searchParams.get("zone") || "All zones";
    const brand = searchParams.get("brand") || "All brands";
    const inStock = searchParams.get("inStock") === "true";
    const sort = searchParams.get("sort") || "eta";

    setSearchInput(q);
    setDebouncedQuery(q);
    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setSelectedZone(zone);
    setSelectedBrand(brand);
    setInStockOnly(inStock);
    setSortBy(sort);
  }, [searchParams]);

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
      if (inStockOnly) params.set("inStock", "true");
      params.set("sort", sortBy);
      params.set("limit", String(limit));

      const [invRes, dispRes] = await Promise.all([
        fetch(`/api/inventory?${params.toString()}`, { cache: "no-store" }),
        fetch("/api/dispatch", { cache: "no-store" }),
      ]);
      const invJson = await invRes.json();
      const dispJson = await dispRes.json();

      if (!invRes.ok) throw new Error(invJson.error || "Failed to load");

      setParts(invJson.parts || []);
      setTotalMatchedCount(invJson.totalCount ?? (invJson.parts || []).length);
      setBrands(invJson.brands || []);
      setPings(invJson.pings || []);
      if (dispRes.ok) setDispatches(dispJson.dispatches || []);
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
    selectedZone,
    sortBy,
  ]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // Autocomplete suggestions fetch (up to 6)
  useEffect(() => {
    const q = searchInput.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/inventory?q=${encodeURIComponent(q)}&limit=6`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (res.ok) setSuggestions(data.parts || []);
      } catch {
        // ignore
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleImageSearch = async (file: File) => {
    setImageSearching(true);
    setActiveTab("buy");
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
      const allRes = await fetch("/api/inventory?limit=50", {
        cache: "no-store",
      });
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

  const handleBroadcastRequest = async () => {
    const q = debouncedQuery.trim() || "Industrial Spare Part";
    setBroadcasting(true);
    try {
      const res = await fetch("/api/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          buyerFactory: "Apex Packaging • Hingna MIDC",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Broadcast failed");
      setPings((prev) => [data.ping as ISosPing, ...prev]);
      pushToast(
        `Request broadcasted to all Nagpur MIDC suppliers for "${q}"`,
        "ok"
      );
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Broadcast failed",
        "error"
      );
    } finally {
      setBroadcasting(false);
    }
  };

  const unresolvedCount = pings.filter((p) => !p.resolved).length;

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unresolvedCount={unresolvedCount}
        searchInput={searchInput}
        onSearchInputChange={(val) => {
          setSearchInput(val);
          if (activeTab !== "buy") setActiveTab("buy");
        }}
        onSearchSubmit={(val) => {
          setDebouncedQuery(val);
          saveRecentSearch(val);
          setActiveTab("buy");
        }}
        suggestions={suggestions}
        recentSearches={recentSearches}
        onImageSearch={handleImageSearch}
        imageSearching={imageSearching}
      />

      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        {activeTab === "buy" && (
          <BuyView
            categories={categories}
            totalCatalogCount={totalCatalogCount}
            parts={parts}
            totalMatchedCount={totalMatchedCount}
            brands={brands}
            loading={loading || imageSearching}
            query={debouncedQuery}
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
            onOpenDetail={setDetailPart}
            onDispatch={setDispatchPart}
            onAskAi={handleAskAi}
            aiLoading={aiLoading}
            aiSubstitutes={aiSubstitutes}
            onBroadcastRequest={handleBroadcastRequest}
            broadcasting={broadcasting}
          />
        )}

        {activeTab === "sell" && (
          <SellView
            onSaved={async () => {
              await Promise.all([fetchCategories(), fetchInventory()]);
              setActiveTab("buy");
            }}
          />
        )}

        {activeTab === "requests" && (
          <RequestsView
            pings={pings}
            dispatches={dispatches}
            onQuoteConfirmed={(createdPart) => {
              setSearchInput(createdPart.partCode);
              setDebouncedQuery(createdPart.partCode);
              setSelectedCategory("All Parts");
              setActiveTab("buy");
            }}
            onRefresh={async () => {
              await Promise.all([fetchCategories(), fetchInventory()]);
            }}
          />
        )}
      </main>

      <ProductDetailDrawer
        part={detailPart}
        onClose={() => setDetailPart(null)}
        onDispatch={setDispatchPart}
      />

      <DispatchModal
        part={dispatchPart}
        onClose={() => setDispatchPart(null)}
        onSuccess={() => {
          fetchInventory();
        }}
      />
    </div>
  );
}

export default function LineUpMarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F7F9] p-8 text-center text-sm text-[#6B7280]">
          Loading LineUp Marketplace...
        </div>
      }
    >
      <LineUpMarketplaceInner />
    </Suspense>
  );
}
