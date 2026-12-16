"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProductImage } from "@/components/ProductImage";
import { DispatchModal } from "@/components/DispatchModal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { ISparePart } from "@/models/Inventory";

const WISHLIST_KEY = "lineup_wishlist_ids";

export default function WishlistPage() {
  const router = useRouter();
  const { pushToast } = useToast();

  const [savedParts, setSavedParts] = useState<ISparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [dispatchPart, setDispatchPart] = useState<ISparePart | null>(null);

  const loadWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const ids: string[] = JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
      );
      if (ids.length === 0) {
        setSavedParts([]);
        return;
      }
      const res = await fetch("/api/inventory?limit=100", { cache: "no-store" });
      const data = await res.json();
      const all = (data.parts || []) as ISparePart[];
      setSavedParts(all.filter((p) => ids.includes(String(p._id))));
    } catch {
      setSavedParts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const handleRemove = (part: ISparePart) => {
    const id = String(part._id);
    try {
      const ids: string[] = JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
      );
      localStorage.setItem(
        WISHLIST_KEY,
        JSON.stringify(ids.filter((x) => x !== id))
      );
      setSavedParts((prev) => prev.filter((p) => String(p._id) !== id));
      pushToast(`Removed ${part.partCode} from Wishlist`, "info");
    } catch {
      // ignore
    }
  };

  return (
    <AppShell>
      {({ requireAuth }) => (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#111111]">
                Saved Spare Parts (Wishlist)
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Quick access to your bookmarked industrial components.
              </p>
            </div>
            <Link href="/marketplace">
              <Button type="button" variant="secondary" size="sm">
                Browse More Parts
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              Loading saved parts...
            </div>
          ) : savedParts.length === 0 ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-12 text-center">
              <Bookmark className="mx-auto h-8 w-8 text-[#777777]" />
              <h2 className="mt-3 text-base font-bold text-[#111111]">
                No saved spare parts yet
              </h2>
              <p className="mt-1 text-sm text-[#777777]">
                Bookmark parts on the marketplace or product detail page to
                access them quickly here.
              </p>
              <Link href="/marketplace" className="mt-5 inline-block">
                <Button type="button" variant="primary" size="md">
                  Explore Marketplace
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedParts.map((part) => {
                const id = String(part._id);
                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between rounded-2xl bg-[#F1F3F2] p-5"
                  >
                    <Link
                      href={`/marketplace/${encodeURIComponent(id)}`}
                      className="block space-y-3"
                    >
                      <div className="h-36 overflow-hidden rounded-xl bg-white">
                        <ProductImage
                          partCode={part.partCode}
                          name={part.name}
                          category={part.category}
                          subcategory={part.subcategory}
                          specs={part.specs}
                          className="h-full w-full"
                        />
                      </div>
                      <span className="mono inline-block rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                        {part.partCode}
                      </span>
                      <h3 className="line-clamp-2 text-sm font-bold text-[#111111]">
                        {part.name}
                      </h3>
                      <p className="text-xs text-[#777777]">
                        {part.supplierName} · {part.etaMinutes} min ETA
                      </p>
                    </Link>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3">
                      <span className="text-lg font-extrabold text-[#111111]">
                        ₹{part.priceInr.toLocaleString("en-IN")}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRemove(part)}
                          aria-label={`Remove ${part.partCode}`}
                          className="rounded-full bg-white p-2 text-[#777777] transition hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={part.stockQty <= 0}
                          onClick={() => {
                            if (!requireAuth("/wishlist")) return;
                            setDispatchPart(part);
                          }}
                        >
                          Request Part
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <DispatchModal
            part={dispatchPart}
            onClose={() => setDispatchPart(null)}
            onSuccess={() => {
              loadWishlist();
              router.refresh();
            }}
          />
        </div>
      )}
    </AppShell>
  );
}
