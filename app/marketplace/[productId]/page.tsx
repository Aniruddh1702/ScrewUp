"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Clock,
  MapPin,
  MessageSquare,
  PackageCheck,
  Share2,
  ShieldCheck,
  Store,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProductImage } from "@/components/ProductImage";
import { ProductCard } from "@/components/ProductCard";
import { DispatchModal } from "@/components/DispatchModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { ISparePart } from "@/models/Inventory";

const WISHLIST_KEY = "lineup_wishlist_ids";

interface EnrichedPart extends ISparePart {
  supplierTotalDispatches?: number;
}

export default function ProductDetailPage() {
  const params = useParams<{ productId: string }>();
  const router = useRouter();
  const { pushToast } = useToast();
  const productId = params?.productId || "";

  const [part, setPart] = useState<EnrichedPart | null>(null);
  const [related, setRelated] = useState<ISparePart[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);
  const [dispatchPart, setDispatchPart] = useState<ISparePart | null>(null);
  const [wishlisted, setWishlisted] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!productId) {
      setNotFoundError("Missing product ID.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFoundError(null);
    try {
      const res = await fetch(`/api/inventory/${encodeURIComponent(productId)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.part) {
        setNotFoundError(data.error || "Spare part not found.");
        setPart(null);
        return;
      }
      setPart(data.part);
      setRelated(data.related || []);
    } catch {
      setNotFoundError("Failed to load spare part details.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  useEffect(() => {
    if (!productId) return;
    try {
      const saved: string[] = JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
      );
      setWishlisted(saved.includes(productId));
    } catch {
      // ignore
    }
  }, [productId]);

  const handleToggleWishlist = () => {
    if (!part?._id) return;
    const id = String(part._id);
    try {
      const saved: string[] = JSON.parse(
        localStorage.getItem(WISHLIST_KEY) || "[]"
      );
      const exists = saved.includes(id);
      const next = exists ? saved.filter((x) => x !== id) : [id, ...saved];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      setWishlisted(!exists);
      pushToast(
        exists
          ? `Removed ${part.partCode} from Wishlist`
          : `Added ${part.partCode} to Wishlist`,
        exists ? "info" : "ok"
      );
    } catch {
      pushToast("Could not update wishlist", "error");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast("Product link copied to clipboard", "info");
    } catch {
      pushToast("Could not copy link", "error");
    }
  };

  return (
    <AppShell>
      {({ requireAuth }) => (
        <div className="space-y-12">
          {/* Breadcrumb / Back Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777777] transition hover:text-[#111111]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            <div className="flex items-center gap-2 text-xs text-[#777777]">
              <Link href="/marketplace" className="hover:text-[#111111]">
                Marketplace
              </Link>
              {part && (
                <>
                  <span>/</span>
                  <Link
                    href={`/marketplace?cat=${encodeURIComponent(part.category)}`}
                    className="hover:text-[#111111]"
                  >
                    {part.category}
                  </Link>
                  <span>/</span>
                  <span className="mono font-semibold text-[#111111]">
                    {part.partCode}
                  </span>
                </>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid gap-8 lg:grid-cols-12">
              <Skeleton className="h-[380px] rounded-2xl lg:col-span-5" />
              <div className="space-y-4 lg:col-span-7">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-28 w-full rounded-2xl" />
                <Skeleton className="h-12 w-48 rounded-full" />
              </div>
            </div>
          ) : notFoundError || !part ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-12 text-center">
              <h1 className="text-xl font-bold text-[#111111]">
                Spare Part Not Found
              </h1>
              <p className="mt-2 text-sm text-[#777777]">
                {notFoundError || "The requested product ID could not be found."}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link href="/marketplace">
                  <Button type="button" variant="primary" size="md">
                    Browse Marketplace
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Main Product Detail Section */}
              <div className="grid gap-8 lg:grid-cols-12">
                {/* Left: Catalogue Product Image */}
                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-[#F1F3F2] p-6">
                    <div className="h-[320px] sm:h-[380px]">
                      <ProductImage
                        partCode={part.partCode}
                        name={part.name}
                        category={part.category}
                        subcategory={part.subcategory}
                        specs={part.specs}
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Full Product & Supplier Specs + Working Actions */}
                <div className="space-y-6 lg:col-span-7">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mono rounded-full bg-[#101318] px-3 py-1 text-xs font-bold text-white">
                        SKU: {part.partCode}
                      </span>
                      <Badge variant={part.stockQty > 0 ? "ok" : "error"}>
                        {part.stockQty > 0
                          ? `In Stock · ${part.stockQty} Units Available`
                          : "Out of Stock"}
                      </Badge>
                      <Badge variant="neutral">{part.category}</Badge>
                    </div>

                    <h1 className="text-2xl font-black tracking-tight text-[#111111] sm:text-4xl">
                      {part.name}
                    </h1>

                    <p className="text-sm font-medium text-[#777777]">
                      Manufacturer:{" "}
                      <strong className="text-[#111111]">{part.brand}</strong>
                      {part.subcategory ? ` · ${part.subcategory}` : ""}
                    </p>
                  </div>

                  {/* Price & MOQ */}
                  <div className="flex flex-wrap items-baseline justify-between gap-4 rounded-2xl bg-[#F1F3F2] p-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                        Unit Price
                      </p>
                      <p className="mt-1 text-3xl font-black tracking-tight text-[#111111]">
                        ₹{part.priceInr.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold text-[#15803D]">
                        Estimated Dispatch: {part.etaMinutes} Minutes
                      </p>
                      <p className="mt-0.5 text-xs text-[#777777]">
                        Minimum Order Qty: 1 Unit
                      </p>
                    </div>
                  </div>

                  {/* Technical Specifications */}
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                      Technical Specifications & Description
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#111111]">
                      {part.specs}
                    </p>

                    {part.equivalents && part.equivalents.length > 0 && (
                      <div className="mt-4 border-t border-[#F1F3F2] pt-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                          Cross-Brand Equivalents
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {part.equivalents.map((eq) => (
                            <Link
                              key={eq}
                              href={`/marketplace?q=${encodeURIComponent(eq)}`}
                              className="mono rounded-full border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1 text-xs font-medium text-[#111111] hover:border-[#111111]"
                            >
                              {eq}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Supplier Information */}
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                          <span className="text-sm font-bold text-[#111111]">
                            {part.supplierName}
                          </span>
                          <Badge variant="ok">Verified</Badge>
                        </div>
                        <p className="flex items-center gap-1.5 text-xs text-[#777777]">
                          <MapPin className="h-3.5 w-3.5" />
                          {part.zone} ({part.distanceKm} km away) ·{" "}
                          {part.supplierOnTimeRate ?? 94}% On-Time Rate
                        </p>
                      </div>

                      <Link
                        href={`/suppliers?zone=${encodeURIComponent(part.zone)}`}
                      >
                        <Button type="button" variant="secondary" size="sm">
                          <Store className="h-3.5 w-3.5" />
                          View Supplier Profile
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* Product Actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      disabled={part.stockQty <= 0}
                      onClick={() => {
                        if (!requireAuth(`/marketplace/${productId}`)) return;
                        setDispatchPart(part);
                      }}
                    >
                      <PackageCheck className="h-4 w-4" />
                      {part.stockQty > 0 ? "Request Part" : "Out of Stock"}
                    </Button>

                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      onClick={() => {
                        if (!requireAuth("/requests")) return;
                        router.push(
                          `/requests?part=${encodeURIComponent(part.partCode)}`
                        );
                      }}
                    >
                      <MessageSquare className="h-4 w-4" />
                      Contact Supplier
                    </Button>

                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      onClick={handleToggleWishlist}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          wishlisted ? "fill-[#111111]" : ""
                        }`}
                      />
                      {wishlisted ? "Saved" : "Add to Wishlist"}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="lg"
                      onClick={handleShare}
                    >
                      <Share2 className="h-4 w-4" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>

              {/* Related Products */}
              {related.length > 0 && (
                <section className="space-y-5 border-t border-[#E5E7EB] pt-10">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold tracking-tight text-[#111111]">
                      Related {part.category}
                    </h2>
                    <Link
                      href={`/marketplace?cat=${encodeURIComponent(part.category)}`}
                      className="text-xs font-semibold text-[#111111] hover:underline"
                    >
                      View all in category →
                    </Link>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {related.map((rel) => (
                      <ProductCard
                        key={String(rel._id)}
                        part={rel}
                        onOpenDetail={(p) =>
                          router.push(
                            `/marketplace/${encodeURIComponent(String(p._id))}`
                          )
                        }
                        onDispatch={(p) => {
                          if (!requireAuth(`/marketplace/${String(p._id)}`)) return;
                          setDispatchPart(p);
                        }}
                      />
                    ))}
                  </div>
                </section>
              )}

              <DispatchModal
                part={dispatchPart}
                onClose={() => setDispatchPart(null)}
                onSuccess={() => {
                  loadProduct();
                }}
              />
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
