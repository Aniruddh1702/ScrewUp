"use client";

import React from "react";
import { Clock, MapPin, PackageCheck, ShieldCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { ISparePart } from "@/models/Inventory";

interface ProductDetailDrawerProps {
  part: ISparePart | null;
  onClose: () => void;
  onDispatch: (part: ISparePart) => void;
}

export function ProductDetailDrawer({
  part,
  onClose,
  onDispatch,
}: ProductDetailDrawerProps) {
  return (
    <Modal
      open={Boolean(part)}
      onClose={onClose}
      title={part ? part.partCode : "Part Details"}
      mode="drawer-right"
    >
      {part && (
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono rounded bg-[#F3F4F6] px-2.5 py-1 text-xs font-semibold text-[#111827]">
                {part.partCode}
              </span>
              <Badge variant={part.stockQty > 0 ? "ok" : "error"}>
                {part.stockQty > 0
                  ? `In stock · ${part.stockQty} units`
                  : "Out of stock"}
              </Badge>
            </div>
            <h3 className="mt-2.5 text-lg font-semibold text-[#111827]">
              {part.name}
            </h3>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Brand: <span className="font-medium text-[#111827]">{part.brand}</span> •{" "}
              {part.category}
              {part.subcategory ? ` / ${part.subcategory}` : ""}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
              Technical Specifications
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#111827]">
              {part.specs}
            </p>
          </div>

          {part.equivalents && part.equivalents.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
                Compatible Equivalents
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {part.equivalents.map((eq) => (
                  <span
                    key={eq}
                    className="mono rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs text-[#111827]"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5 rounded-xl border border-[#E5E7EB] bg-white p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#6B7280]">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                Supplier
              </span>
              <span className="font-medium text-[#111827]">
                {part.supplierName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#6B7280]">
                <MapPin className="h-4 w-4 text-[#F97316]" />
                Location
              </span>
              <span className="text-[#111827]">
                {part.zone} ({part.distanceKm} km)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#6B7280]">
                <Clock className="h-4 w-4 text-[#16A34A]" />
                Estimated Arrival
              </span>
              <span className="font-semibold text-[#16A34A]">
                {part.etaMinutes} min
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-2.5">
              <span className="flex items-center gap-2 text-[#6B7280]">
                <PackageCheck className="h-4 w-4 text-[#111827]" />
                Unit Price
              </span>
              <span className="text-lg font-bold text-[#111827]">
                ₹{part.priceInr.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={part.stockQty <= 0}
            onClick={() => {
              onClose();
              onDispatch(part);
            }}
          >
            {part.stockQty > 0 ? "Dispatch Now" : "Out of Stock"}
          </Button>
        </div>
      )}
    </Modal>
  );
}
