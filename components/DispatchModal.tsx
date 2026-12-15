"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Copy, Share2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { ISparePart } from "@/models/Inventory";

interface DispatchModalProps {
  part: ISparePart | null;
  onClose: () => void;
  onSuccess: (updatedPart: ISparePart) => void;
}

export function DispatchModal({
  part,
  onClose,
  onSuccess,
}: DispatchModalProps) {
  const { pushToast } = useToast();
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    otp: string;
    etaMinutes: number;
    totalPrice: number;
    partCode: string;
    supplierName: string;
    zone: string;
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
      if (!res.ok) throw new Error(data.error || "Dispatch failed");

      setConfirmed({
        otp: data.gatePassOtp,
        etaMinutes: data.dispatchEtaMinutes ?? part.etaMinutes,
        totalPrice: part.priceInr * qty,
        partCode: part.partCode,
        supplierName: part.supplierName,
        zone: part.zone,
      });
      onSuccess(data.part as ISparePart);
      pushToast(`Dispatched ${part.partCode} (${data.gatePassOtp})`, "ok");
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Dispatch failed",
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
      title={confirmed ? "Dispatch Confirmed" : "Confirm Dispatch"}
    >
      {part && !confirmed && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-4">
            <span className="mono rounded bg-white px-2 py-0.5 text-xs font-semibold text-[#111827] border border-[#E5E7EB]">
              {part.partCode}
            </span>
            <h3 className="mt-2 text-sm font-semibold text-[#111827]">
              {part.name}
            </h3>
            <p className="mt-1 text-xs text-[#6B7280]">
              {part.supplierName} • {part.zone} • {part.etaMinutes} min ETA
            </p>
          </div>

          <div className="flex items-center justify-between">
            <label
              htmlFor="dispatch-qty"
              className="text-sm font-medium text-[#111827]"
            >
              Quantity (max {part.stockQty})
            </label>
            <input
              id="dispatch-qty"
              type="number"
              min={1}
              max={part.stockQty}
              value={qty}
              onChange={(e) =>
                setQty(
                  Math.max(
                    1,
                    Math.min(part.stockQty, Number(e.target.value) || 1)
                  )
                )
              }
              className="w-24 rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-center text-sm font-semibold text-[#111827]"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-3">
            <span className="text-sm text-[#6B7280]">Total Amount</span>
            <span className="text-lg font-bold text-[#111827]">
              ₹{(part.priceInr * qty).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={submitting}
              onClick={handleConfirm}
            >
              {submitting ? "Confirming..." : "Confirm Dispatch"}
            </Button>
          </div>
        </div>
      )}

      {confirmed && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#16A34A]" />
          <div>
            <p className="text-sm text-[#6B7280]">Gate Pass OTP</p>
            <p className="mono mt-1 text-3xl font-bold tracking-wider text-[#111827]">
              {confirmed.otp}
            </p>
            <p className="mt-2 text-sm text-[#16A34A] font-medium">
              Arriving in {confirmed.etaMinutes} min from{" "}
              {confirmed.supplierName}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                navigator.clipboard.writeText(confirmed.otp);
                pushToast("Gate Pass OTP copied", "info");
              }}
            >
              <Copy className="h-4 w-4" />
              Copy OTP
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `LineUp Dispatch Gate Pass\nPart: ${confirmed.partCode}\nSupplier: ${confirmed.supplierName} (${confirmed.zone})\nGate Pass OTP: ${confirmed.otp}\nETA: ${confirmed.etaMinutes} min\nTotal: ₹${confirmed.totalPrice}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2 text-sm font-medium text-white hover:bg-[#EA580C]"
            >
              <Share2 className="h-4 w-4" />
              Share on WhatsApp
            </a>
          </div>
        </div>
      )}
    </Modal>
  );
}
