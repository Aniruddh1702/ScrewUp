"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  FileText,
  History,
  KeyRound,
  PackageCheck,
  Printer,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import type { DispatchStatus, IDispatch } from "@/models/Inventory";

function OrdersInner() {
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<IDispatch | null>(null);
  const [openAuditId, setOpenAuditId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | DispatchStatus>(
    () => {
      const st = searchParams.get("status");
      return st === "locked" || st === "in_transit" || st === "delivered"
        ? st
        : "all";
    }
  );

  const loadDispatches = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/dispatch?scope=mine", {
        cache: "no-store",
      });
      const data = await res.json();
      if (res.ok) setDispatches(data.dispatches || []);
    } catch {
      // ignore
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDispatches(false);
    const interval = setInterval(() => loadDispatches(true), 10000);
    return () => clearInterval(interval);
  }, [loadDispatches]);

  const handleAction = async (
    id: string,
    payload: {
      action: "approve" | "reject" | "grn" | "return";
      reason?: string;
      note?: string;
    },
    successMsg: string
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/dispatch/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        pushToast("Please sign in to manage orders.", "error");
        window.location.href = `/auth/signin?next=${encodeURIComponent("/orders")}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || "Action failed");
      setDispatches((prev) =>
        prev.map((d) =>
          String(d._id) === id ? (data.dispatch as IDispatch) : d
        )
      );
      pushToast(successMsg, "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Action failed", "error");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = dispatches.filter((d) => {
    if (statusFilter !== "all" && d.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (
      q &&
      !d.partNumber.toLowerCase().includes(q) &&
      !d.supplier.toLowerCase().includes(q) &&
      !d.otp.toLowerCase().includes(q) &&
      !(d.poNumber || "").toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <AppShell>
      {() => (
        <div className="space-y-6">
          <PageHeader
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Orders" }]}
            title="Purchase Orders & Deliveries"
            description="Live order tracking, approvals, GST invoices, and Goods Receipt Notes (auto-refreshes every 10s)."
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search PO number, part, OTP, or supplier"
          />

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", "All"],
                ["locked", "Locked"],
                ["in_transit", "In transit"],
                ["delivered", "Delivered"],
              ] as const
            ).map(([st, label]) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "border-[#C7F34A] bg-[#C7F34A] text-[#111111]"
                    : "border-white/10 bg-[#161a21] text-[#9ca3af] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center text-sm text-[#9ca3af]">
              Loading orders...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center">
              <PackageCheck className="mx-auto h-8 w-8 text-[#9ca3af]" />
              <p className="mt-3 text-base font-bold text-white">
                No orders yet
              </p>
              <p className="mt-1 text-sm text-[#9ca3af]">
                Request a spare part from the catalogue to generate a Purchase
                Order & Gate Pass OTP.
              </p>
              <Link
                href="/marketplace"
                className="mt-4 inline-flex h-10 items-center rounded-full bg-[#C7F34A] px-5 text-xs font-bold text-[#111111]"
              >
                Browse all parts
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((d) => {
                const id = String(d._id);
                const grandTotal = d.grandTotal || d.totalPrice;
                const auditOpen = openAuditId === id;
                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#161a21] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="mono text-base font-bold text-white">
                            {d.partNumber}
                          </span>
                          <Badge
                            variant={
                              d.status === "delivered"
                                ? "ok"
                                : d.status === "cancelled"
                                ? "error"
                                : "lime"
                            }
                          >
                            {d.status.replace("_", " ")}
                          </Badge>
                          {d.approvalStatus === "pending_approval" && (
                            <Badge variant="amber">Pending Approval</Badge>
                          )}
                          {d.grnNumber && (
                            <Badge variant="ok">{d.grnNumber}</Badge>
                          )}
                          {d.returnStatus === "requested" && (
                            <Badge variant="amber">Return Requested</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#9ca3af]">
                          {d.poNumber ? `${d.poNumber} · ` : ""}
                          {d.supplier} · {d.zone}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#9ca3af]">
                          {d.costCenter || "Maintenance"} ·{" "}
                          {d.paymentTerms || "Net 15"} · HSN{" "}
                          {d.hsnCode || "84839000"}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="mono text-lg font-bold text-white">
                          ₹{grandTotal.toLocaleString("en-IN")}
                        </p>
                        <p className="text-[11px] text-[#9ca3af]">
                          Qty {d.qty} {d.gstAmount ? `(incl. ₹${d.gstAmount} GST)` : ""}
                        </p>
                      </div>
                    </div>

                    {d.approvalStatus === "pending_approval" && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
                        <span className="flex items-center gap-1.5 text-amber-300">
                          <ShieldAlert className="h-4 w-4" />
                          Exceeds spend limit — manager approval required
                        </span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            disabled={busyId === id}
                            onClick={() =>
                              handleAction(
                                id,
                                { action: "approve" },
                                "PO approved for dispatch"
                              )
                            }
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={busyId === id}
                            onClick={() =>
                              handleAction(
                                id,
                                { action: "reject" },
                                "PO rejected and stock restored"
                              )
                            }
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                      <span className="mono inline-flex items-center gap-1.5 font-semibold text-[#C7F34A]">
                        <KeyRound className="h-3.5 w-3.5" />
                        {d.otp}
                      </span>
                      <span className="mono inline-flex items-center gap-1 text-[#9ca3af]">
                        <Clock className="h-3.5 w-3.5" />
                        {d.etaMinutes} min ETA
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setInvoiceOrder(d)}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Tax Invoice
                      </Button>

                      {d.status === "delivered" && !d.grnNumber && (
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={busyId === id}
                          onClick={() =>
                            handleAction(
                              id,
                              { action: "grn" },
                              "Goods Receipt Note (GRN) issued!"
                            )
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Confirm GRN
                        </Button>
                      )}

                      {d.status === "delivered" &&
                        (!d.returnStatus || d.returnStatus === "none") && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={busyId === id}
                            onClick={() =>
                              handleAction(
                                id,
                                {
                                  action: "return",
                                  reason: "Part mismatch / quality inspection",
                                },
                                "Return request submitted to supplier"
                              )
                            }
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Return
                          </Button>
                        )}

                      {d.auditLog && d.auditLog.length > 0 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setOpenAuditId(auditOpen ? null : id)
                          }
                        >
                          <History className="h-3.5 w-3.5" />
                          Audit ({d.auditLog.length})
                        </Button>
                      )}
                    </div>

                    {auditOpen && d.auditLog && (
                      <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#101318] p-3 text-[11px]">
                        {d.auditLog.map((entry, idx) => (
                          <div
                            key={idx}
                            className="flex items-start justify-between gap-2 text-[#9ca3af]"
                          >
                            <div>
                              <span className="font-semibold text-white">
                                {entry.action}
                              </span>{" "}
                              by {entry.actor}
                              {entry.note ? ` — ${entry.note}` : ""}
                            </div>
                            <span className="mono shrink-0">
                              {new Date(entry.timestamp).toLocaleTimeString(
                                "en-IN",
                                { hour: "2-digit", minute: "2-digit" }
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* GST Tax Invoice Modal */}
          <Modal
            open={Boolean(invoiceOrder)}
            onClose={() => setInvoiceOrder(null)}
            title="GST Tax Invoice"
          >
            {invoiceOrder && (
              <div className="space-y-4 text-xs text-white">
                <div className="rounded-xl border border-white/10 bg-[#101318] p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Invoice / PO No.</span>
                    <span className="mono font-bold text-[#C7F34A]">
                      {invoiceOrder.poNumber || String(invoiceOrder._id).slice(-8).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Supplier</span>
                    <span className="font-semibold">
                      {invoiceOrder.supplier} ({invoiceOrder.zone})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Buyer</span>
                    <span className="font-semibold">{invoiceOrder.buyer}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9ca3af]">Payment Terms</span>
                    <span>
                      {invoiceOrder.paymentTerms || "Net 15"} (
                      {invoiceOrder.paymentStatus || "credit"})
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#101318] p-4 space-y-2">
                  <div className="flex justify-between font-semibold">
                    <span>
                      {invoiceOrder.partNumber} × {invoiceOrder.qty} (HSN{" "}
                      {invoiceOrder.hsnCode || "84839000"})
                    </span>
                    <span className="mono">
                      ₹
                      {(
                        invoiceOrder.taxableAmount || invoiceOrder.totalPrice
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#9ca3af]">
                    <span>CGST ({(invoiceOrder.gstRate ?? 18) / 2}%)</span>
                    <span className="mono">
                      ₹
                      {Math.round(
                        (invoiceOrder.gstAmount ??
                          Math.round(invoiceOrder.totalPrice * 0.18)) / 2
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#9ca3af]">
                    <span>SGST ({(invoiceOrder.gstRate ?? 18) / 2}%)</span>
                    <span className="mono">
                      ₹
                      {(
                        (invoiceOrder.gstAmount ??
                          Math.round(invoiceOrder.totalPrice * 0.18)) -
                        Math.round(
                          (invoiceOrder.gstAmount ??
                            Math.round(invoiceOrder.totalPrice * 0.18)) / 2
                        )
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-[#C7F34A]">
                    <span>Grand Total</span>
                    <span className="mono">
                      ₹
                      {(
                        invoiceOrder.grandTotal ||
                        invoiceOrder.totalPrice +
                          Math.round(invoiceOrder.totalPrice * 0.18)
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-4 w-4" />
                    Print / Save PDF
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setInvoiceOrder(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      )}
    </AppShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#101318] p-8 text-center text-sm text-[#9ca3af]">
          Loading orders...
        </div>
      }
    >
      <OrdersInner />
    </Suspense>
  );
}
