"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { computeBulkUnitPrice, computeGstBreakdown } from "@/lib/procurement";
import type { ISparePart, PaymentTerms } from "@/models/Inventory";

export interface CartItem {
  part: ISparePart;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (part: ISparePart, qty?: number) => void;
  updateQty: (partId: string, qty: number) => void;
  removeItem: (partId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = "lineup_po_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [costCenter, setCostCenter] = useState("Maintenance - Line 1");
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerms>("Net 15");
  const [submitting, setSubmitting] = useState(false);
  const [poResult, setPoResult] = useState<{
    poNumber: string;
    otp: string;
    grandTotal: number;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const addItem = useCallback(
    (part: ISparePart, qty = 1) => {
      const id = String(part._id || part.partCode);
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => String(i.part._id || i.part.partCode) === id
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            qty: Math.min(part.stockQty, next[idx].qty + qty),
          };
          return next;
        }
        return [...prev, { part, qty: Math.min(part.stockQty, Math.max(1, qty)) }];
      });
      setPoResult(null);
      pushToast(`Added ${part.partCode} to Purchase Order`, "ok");
    },
    [pushToast]
  );

  const updateQty = useCallback((partId: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          String(i.part._id || i.part.partCode) === partId
            ? {
                ...i,
                qty: Math.min(i.part.stockQty, Math.max(1, qty)),
              }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeItem = useCallback((partId: string) => {
    setItems((prev) =>
      prev.filter((i) => String(i.part._id || i.part.partCode) !== partId)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items]
  );

  const summary = useMemo(() => {
    let taxable = 0;
    let gst = 0;
    for (const item of items) {
      const unit = computeBulkUnitPrice(
        item.part.priceInr,
        item.qty,
        item.part.bulkTiers
      );
      const line = computeGstBreakdown(
        unit * item.qty,
        item.part.gstRate ?? 18
      );
      taxable += line.taxableAmount;
      gst += line.gstAmount;
    }
    return {
      taxable,
      gst,
      cgst: Math.round(gst / 2),
      sgst: gst - Math.round(gst / 2),
      grandTotal: taxable + gst,
    };
  }, [items]);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            partId: String(i.part._id),
            qty: i.qty,
          })),
          costCenter,
          paymentTerms,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        pushToast("Please sign in to submit a Purchase Order.", "error");
        setIsOpen(false);
        window.location.href = `/auth/signin?next=${encodeURIComponent(
          window.location.pathname + window.location.search
        )}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || "PO submission failed");

      setPoResult({
        poNumber: data.poNumber,
        otp: data.gatePassOtp,
        grandTotal: data.grandTotal ?? summary.grandTotal,
      });
      clearCart();
      pushToast(`Purchase Order ${data.poNumber} submitted!`, "ok");
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Could not submit PO",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Purchase Order Cart"
        mode="drawer-right"
      >
        {poResult ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">
              Purchase Order Created
            </h3>
            <p className="text-sm text-[#9ca3af]">
              PO <span className="mono font-bold text-white">{poResult.poNumber}</span> • Total{" "}
              <span className="mono font-bold text-[#C7F34A]">
                ₹{poResult.grandTotal.toLocaleString("en-IN")}
              </span>
            </p>
            <div className="rounded-xl border border-white/10 bg-[#101318] p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#9ca3af]">
                Gate Pass OTP
              </p>
              <p className="mono mt-1 text-2xl font-bold tracking-[0.2em] text-[#C7F34A]">
                {poResult.otp}
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/orders" className="flex-1" onClick={() => setIsOpen(false)}>
                <Button variant="primary" className="w-full">
                  View in Orders
                </Button>
              </Link>
              <Button variant="secondary" onClick={() => setIsOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#9ca3af]" />
            <p className="mt-3 text-sm font-semibold text-white">
              Your PO cart is empty
            </p>
            <p className="mt-1 text-xs text-[#9ca3af]">
              Add multiple spare parts to combine them into a single GST-compliant Purchase Order.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {items.map((item) => {
                const id = String(item.part._id || item.part.partCode);
                const unitPrice = computeBulkUnitPrice(
                  item.part.priceInr,
                  item.qty,
                  item.part.bulkTiers
                );
                return (
                  <div
                    key={id}
                    className="rounded-xl border border-white/10 bg-[#101318] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="mono text-[11px] font-semibold text-[#C7F34A]">
                          {item.part.partCode}
                        </p>
                        <p className="truncate text-sm font-semibold text-white">
                          {item.part.name}
                        </p>
                        <p className="text-[11px] text-[#9ca3af]">
                          {item.part.supplierName} • HSN {item.part.hsnCode || "84839000"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(id)}
                        className="text-[#9ca3af] hover:text-red-400"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQty(id, item.qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-[#161a21] text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="mono w-8 text-center text-xs font-bold text-white">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(id, item.qty + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-[#161a21] text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="mono text-sm font-bold text-white">
                        ₹{(unitPrice * item.qty).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-3 rounded-xl border border-white/10 bg-[#101318] p-3 text-xs">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9ca3af]">
                  Cost Center / Department
                </label>
                <select
                  value={costCenter}
                  onChange={(e) => setCostCenter(e.target.value)}
                  className="h-9 w-full rounded-lg border border-white/15 bg-[#161a21] px-3 text-xs text-white"
                >
                  <option value="Maintenance - Line 1">Maintenance - Line 1</option>
                  <option value="Assembly Bay A">Assembly Bay A</option>
                  <option value="Packaging Unit">Packaging Unit</option>
                  <option value="CNC Cell 2">CNC Cell 2</option>
                  <option value="Boiler & Utilities">Boiler & Utilities</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#9ca3af]">
                  Payment Terms
                </label>
                <select
                  value={paymentTerms}
                  onChange={(e) =>
                    setPaymentTerms(e.target.value as PaymentTerms)
                  }
                  className="h-9 w-full rounded-lg border border-white/15 bg-[#161a21] px-3 text-xs text-white"
                >
                  <option value="Net 15">Net 15 (B2B Credit)</option>
                  <option value="Net 30">Net 30 (B2B Credit)</option>
                  <option value="UPI">Instant UPI</option>
                  <option value="NEFT">NEFT / RTGS</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#101318] p-3 text-xs">
              <div className="flex justify-between text-[#9ca3af]">
                <span>Taxable Subtotal</span>
                <span className="mono text-white">
                  ₹{summary.taxable.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-[#9ca3af]">
                <span>CGST (9%) + SGST (9%)</span>
                <span className="mono text-white">
                  ₹{summary.gst.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-white">
                <span>Grand Total (incl. GST)</span>
                <span className="mono text-[#C7F34A]">
                  ₹{summary.grandTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <Button
              variant="primary"
              className="w-full"
              disabled={submitting}
              onClick={handleCheckout}
            >
              {submitting ? "Submitting PO..." : "Submit Purchase Order"}
            </Button>
          </div>
        )}
      </Modal>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
