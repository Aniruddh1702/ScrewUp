"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Copy, MapPin, ShieldCheck, ShoppingBag } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { useCart } from "@/components/CartContext";
import { computeGstBreakdown } from "@/lib/procurement";
import type { ISparePart } from "@/models/Inventory";

interface ProductDetailDrawerProps {
  part: ISparePart | null;
  onClose: () => void;
  onRequestConfirmed: (updatedPart: ISparePart) => void;
}

export function ProductDetailDrawer({
  part,
  onClose,
  onRequestConfirmed,
}: ProductDetailDrawerProps) {
  const { pushToast } = useToast();
  const { addItem, openCart } = useCart();
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    otp: string;
    etaMinutes: number;
    totalPrice: number;
    partCode: string;
    supplierName: string;
  } | null>(null);

  useEffect(() => {
    setQty(1);
    setConfirmed(null);
  }, [part]);

  const handleConfirm = async () => {
    if (!part?._id) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partId: part._id, qty }),
      });
      const data = await res.json();
      if (res.status === 401) {
        pushToast("Please sign in to confirm your request.", "error");
        window.location.href = `/auth/signin?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || "Request failed");

      setConfirmed({
        otp: data.gatePassOtp,
        etaMinutes: data.dispatchEtaMinutes ?? part.etaMinutes,
        totalPrice: part.priceInr * qty,
        partCode: part.partCode,
        supplierName: part.supplierName,
      });
      onRequestConfirmed(data.part as ISparePart);
      pushToast(`Order confirmed • OTP ${data.gatePassOtp}`, "ok");
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not confirm request",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(part)}
      onClose={onClose}
      title={part ? part.partCode : "Part Details"}
      mode="drawer-right"
    >
      {part && !confirmed && (
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono rounded bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
                {part.partCode}
              </span>
              <Badge variant={part.stockQty > 0 ? "ok" : "error"}>
                {part.stockQty > 0
                  ? `In stock · ${part.stockQty} units`
                  : "Out of stock"}
              </Badge>
            </div>
            <h3 className="mt-2.5 text-lg font-semibold text-white">
              {part.name}
            </h3>
            <p className="mt-0.5 text-sm text-[#9ca3af]">
              Brand: <span className="font-medium text-white">{part.brand}</span>{" "}
              · {part.category}
              {part.subcategory ? ` / ${part.subcategory}` : ""}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#101318] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#9ca3af]">
              Technical Specifications
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white">
              {part.specs}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs">
              <div>
                <span className="text-[#9ca3af]">HSN Code: </span>
                <span className="mono text-white">{part.hsnCode || "84839000"}</span>
              </div>
              <div>
                <span className="text-[#9ca3af]">GST Rate: </span>
                <span className="mono text-white">{part.gstRate ?? 18}%</span>
              </div>
              <div>
                <span className="text-[#9ca3af]">MOQ: </span>
                <span className="mono text-white">{part.moq ?? 1} unit(s)</span>
              </div>
              <div>
                <span className="text-[#9ca3af]">Warranty: </span>
                <span className="text-white">{part.warranty || "6 months OEM"}</span>
              </div>
            </div>
          </div>

          {part.equivalents && part.equivalents.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#9ca3af]">
                Compatible Equivalents
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {part.equivalents.map((eq) => (
                  <span
                    key={eq}
                    className="mono rounded-lg border border-white/10 bg-[#101318] px-2.5 py-1 text-xs text-white"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5 rounded-xl border border-white/10 bg-[#101318] p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#9ca3af]">
                <ShieldCheck className="h-4 w-4 text-[#C7F34A]" />
                Supplier
              </span>
              <span className="font-medium text-white">
                {part.supplierName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#9ca3af]">
                <MapPin className="h-4 w-4 text-[#C7F34A]" />
                Location
              </span>
              <span className="text-white">
                {part.zone} ({part.distanceKm} km)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#9ca3af]">
                <Clock className="h-4 w-4 text-[#16A34A]" />
                Estimated Arrival
              </span>
              <span className="mono font-semibold text-[#C7F34A]">
                {part.etaMinutes} min
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#101318] p-4">
            <label htmlFor="drawer-qty" className="text-sm font-medium text-white">
              Quantity (max {part.stockQty})
            </label>
            <input
              id="drawer-qty"
              type="number"
              min={1}
              max={Math.max(1, part.stockQty)}
              value={qty}
              onChange={(e) =>
                setQty(
                  Math.max(
                    1,
                    Math.min(Math.max(1, part.stockQty), Number(e.target.value) || 1)
                  )
                )
              }
              className="mono h-10 w-20 rounded-lg border border-white/15 bg-[#161a21] text-center text-sm font-semibold text-white"
            />
          </div>

          {(() => {
            const gst = computeGstBreakdown(
              part.priceInr * qty,
              part.gstRate ?? 18
            );
            return (
              <div className="space-y-1 border-t border-white/10 pt-3 text-xs">
                <div className="flex items-center justify-between text-[#9ca3af]">
                  <span>Taxable Value</span>
                  <span className="mono text-white">
                    ₹{gst.taxableAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#9ca3af]">
                  <span>GST ({gst.gstRate}% CGST+SGST)</span>
                  <span className="mono text-white">
                    ₹{gst.gstAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-semibold text-white">
                    Total (incl. GST)
                  </span>
                  <span className="mono text-xl font-bold text-[#C7F34A]">
                    ₹{gst.grandTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              disabled={part.stockQty <= 0}
              onClick={() => {
                addItem(part, qty);
                onClose();
                openCart();
              }}
            >
              <ShoppingBag className="h-4 w-4" />
              Add to PO
            </Button>
            <Button
              type="button"
              variant="lime"
              size="lg"
              disabled={part.stockQty <= 0 || submitting}
              onClick={handleConfirm}
            >
              {submitting
                ? "Confirming..."
                : part.stockQty <= 0
                ? "Out of Stock"
                : "Confirm Request"}
            </Button>
          </div>
        </div>
      )}

      {confirmed && (
        <div className="space-y-5 py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#C7F34A]" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9ca3af]">
              Gate Pass OTP
            </p>
            <p className="mono mt-1 text-3xl font-bold tracking-widest text-white">
              {confirmed.otp}
            </p>
            <p className="mt-2 text-sm text-[#C7F34A]">
              Arriving in {confirmed.etaMinutes} min from{" "}
              {confirmed.supplierName}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(confirmed.otp);
                pushToast("OTP copied", "info");
              }}
            >
              <Copy className="h-4 w-4" />
              Copy OTP
            </Button>

            <Link
              href="/orders"
              onClick={onClose}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#C7F34A] px-5 text-sm font-bold text-[#111111] transition hover:bg-[#d8fa6e]"
            >
              View in Orders
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}
