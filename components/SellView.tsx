"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { CATEGORY_NAMES } from "@/lib/categories";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ISparePart } from "@/models/Inventory";

interface SellViewProps {
  onSaved: () => Promise<void>;
}

const SAMPLE_STOCK_TEXT = `SKF 6308-2RS deep groove bearing - 4 pcs - Rs 1150
Festo DSNU-25-50-P-A pneumatic cylinder - 2 nos - 3200
L&T MNX-25 contactor 220V - 5 pcs - 2100
Unbrako M10x40 hex bolt - 20 pcs - 280`;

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
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function SellView({ onSaved }: SellViewProps) {
  const { pushToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [businessName, setBusinessName] = useState("Shree Ganesh Mill Stores");
  const [zone, setZone] = useState("Hingna MIDC");
  const [rawText, setRawText] = useState("");
  const [imageData, setImageData] = useState<{
    base64: string;
    mimeType: string;
    name: string;
  } | null>(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [previewItems, setPreviewItems] = useState<ISparePart[]>([]);

  const handleFile = async (file: File) => {
    if (file.name.endsWith(".csv") || file.type.includes("text")) {
      const text = await file.text();
      setRawText((prev) => (prev ? `${prev}\n${text}` : text));
      pushToast(`Loaded ${file.name}`, "info");
      return;
    }
    const conv = await fileToBase64(file);
    setImageData({ ...conv, name: file.name });
    pushToast(`Attached ${file.name}`, "info");
  };

  const handleParse = async () => {
    if (!rawText.trim() && !imageData) {
      pushToast("Paste stock text, upload CSV, or attach a photo.", "error");
      return;
    }
    setParsing(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "parse_ledger",
          rawText: rawText.trim(),
          imageBase64: imageData?.base64,
          mimeType: imageData?.mimeType,
          supplierName: businessName.trim() || "Nagpur MIDC Partner Depot",
          zone,
          save: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Parsing failed");
      setPreviewItems(data.parts || []);
      pushToast(`Parsed ${(data.parts || []).length} items for review`, "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Parse error", "error");
    } finally {
      setParsing(false);
    }
  };

  const handleSaveToInventory = async () => {
    if (previewItems.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: previewItems,
          supplierName: businessName.trim(),
          zone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      pushToast(`Saved ${data.count} parts to live inventory!`, "ok");
      setPreviewItems([]);
      setRawText("");
      setImageData(null);
      await onSaved();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Save error", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827]">
          Sell Spare Parts on LineUp
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Upload a stock photo, CSV, or paste your register text. Review the
          parsed items and publish them to Nagpur MIDC buyers.
        </p>
      </div>

      <div className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111827]">
              Business Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#111827]">
              MIDC Zone
            </label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#F97316] focus:outline-none"
            >
              {NAGPUR_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Big Drag-and-Drop Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className={`rounded-xl border-2 border-dashed p-6 text-center transition ${
            dragActive
              ? "border-[#F97316] bg-[#FFF7ED]"
              : "border-[#E5E7EB] bg-[#F6F7F9]"
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.csv,.txt"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
            className="hidden"
          />
          <Upload className="mx-auto h-6 w-6 text-[#F97316]" />
          <p className="mt-2 text-sm font-medium text-[#111827]">
            Upload stock photo / CSV / paste text below
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            {imageData
              ? `Attached: ${imageData.name}`
              : "Drag and drop a file here, or click to browse"}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileRef.current?.click()}
            >
              Choose File
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setRawText(SAMPLE_STOCK_TEXT)}
            >
              Load Sample List
            </Button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#111827]">
            Paste stock list or register lines
          </label>
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="e.g. SKF 6308-2RS bearing - 4 pcs - Rs 1150"
            className="w-full rounded-lg border border-[#E5E7EB] p-3 text-sm text-[#111827] focus:border-[#F97316] focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="primary"
            disabled={parsing}
            onClick={handleParse}
          >
            <Sparkles className="h-4 w-4" />
            {parsing ? "Parsing items..." : "Parse Stock List"}
          </Button>
        </div>
      </div>

      {parsing && (
        <div className="space-y-2 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {previewItems.length > 0 && (
        <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111827]">
              Preview Parsed Items ({previewItems.length})
            </h2>
            <Button
              type="button"
              variant="primary"
              disabled={saving}
              onClick={handleSaveToInventory}
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? "Saving..." : "Save to inventory"}
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-xs text-[#6B7280]">
                  <th className="py-2 pr-3">Part Code</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2">Price (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {previewItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="mono py-2.5 pr-3 text-xs font-semibold text-[#111827]">
                      {item.partCode}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-[#111827]">
                      {item.name}
                    </td>
                    <td className="py-2.5 pr-3">
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setPreviewItems((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, category: e.target.value } : p
                            )
                          )
                        }
                        className="rounded border border-[#E5E7EB] px-2 py-1 text-xs"
                      >
                        {CATEGORY_NAMES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-3">
                      <input
                        type="number"
                        min={1}
                        value={item.stockQty}
                        onChange={(e) =>
                          setPreviewItems((prev) =>
                            prev.map((p, i) =>
                              i === idx
                                ? { ...p, stockQty: Math.max(1, Number(e.target.value) || 1) }
                                : p
                            )
                          )
                        }
                        className="w-16 rounded border border-[#E5E7EB] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5">
                      <input
                        type="number"
                        min={1}
                        value={item.priceInr}
                        onChange={(e) =>
                          setPreviewItems((prev) =>
                            prev.map((p, i) =>
                              i === idx
                                ? { ...p, priceInr: Math.max(1, Number(e.target.value) || 1) }
                                : p
                            )
                          )
                        }
                        className="w-20 rounded border border-[#E5E7EB] px-2 py-1 text-xs"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
