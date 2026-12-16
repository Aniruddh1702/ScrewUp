"use client";

import React from "react";
import { Clock, MapPin, PackageCheck, ShieldCheck } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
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
          <div className="h-44 overflow-hidden rounded-2xl border border-[#E5E7EB]">
            <ProductImage
              partCode={part.partCode}
              name={part.name}
              category={part.category}
              subcategory={part.subcategory}
              specs={part.specs}
              className="h-full w-full"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono rounded-full bg-[#F1F3F2] px-3 py-1 text-xs font-bold text-[#111111]">
                {part.partCode}
              </span>
              <Badge variant={part.stockQty > 0 ? "ok" : "error"}>
                {part.stockQty > 0
                  ? `In stock · ${part.stockQty} units`
                  : "Out of stock"}
              </Badge>
            </div>
            <h3 className="mt-3 text-lg font-bold text-[#111111]">
              {part.name}
            </h3>
            <p className="mt-0.5 text-sm text-[#777777]">
              Brand:{" "}
              <span className="font-semibold text-[#111111]">{part.brand}</span>{" "}
              · {part.category}
              {part.subcategory ? ` / ${part.subcategory}` : ""}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F1F3F2] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
              Technical Specifications
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#111111]">
              {part.specs}
            </p>
          </div>

          {part.equivalents && part.equivalents.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                Compatible Equivalents
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {part.equivalents.map((eq) => (
                  <span
                    key={eq}
                    className="mono rounded-full border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1 text-xs font-medium text-[#111111]"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#777777]">
                <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                Supplier
              </span>
              <span className="font-semibold text-[#111111]">
                {part.supplierName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#777777]">
                <MapPin className="h-4 w-4 text-[#111111]" />
                Location
              </span>
              <span className="text-[#111111]">
                {part.zone} ({part.distanceKm} km)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#777777]">
                <Clock className="h-4 w-4 text-[#15803D]" />
                Estimated Arrival
              </span>
              <span className="font-bold text-[#15803D]">
                {part.etaMinutes} min
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#F1F3F2] pt-3">
              <span className="flex items-center gap-2 text-[#777777]">
                <PackageCheck className="h-4 w-4 text-[#111111]" />
                Unit Price
              </span>
              <span className="text-lg font-extrabold text-[#111111]">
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
            {part.stockQty > 0 ? "Request Part" : "Out of Stock"}
          </Button>
        </div>
      )}
    </Modal>
  );
}
