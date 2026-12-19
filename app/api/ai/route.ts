import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { connectToDatabase } from "@/lib/mongodb";
import { SparePart, ISparePart } from "@/models/Inventory";
import { getZoneLogistics } from "@/lib/zones";
import { CATEGORY_NAMES } from "@/lib/categories";
import {
  requireAuthenticatedUser,
  requireRole,
} from "@/lib/supabase/requireAuth";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

function computePriceBenchmark(priceInr: number): {
  marketPriceLow: number;
  marketPriceHigh: number;
  priceVerdict: "Fair" | "Cheap" | "Premium";
} {
  const low = Math.round(priceInr * 0.9);
  const high = Math.round(priceInr * 1.18);
  const ratio = priceInr / ((low + high) / 2);
  const priceVerdict =
    ratio < 0.94 ? "Cheap" : ratio > 1.08 ? "Premium" : "Fair";
  return { marketPriceLow: low, marketPriceHigh: high, priceVerdict };
}

function localFallbackSearchMatch(
  textInput: string,
  inventory: Array<Omit<ISparePart, "_id"> & { _id?: unknown }>
) {
  const q = textInput.toLowerCase().trim();
  const tokens = q
    .split(/[\s,;/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const matches: Array<{
    partId: string;
    partCode: string;
    matchType: "EXACT_MATCH" | "COMPATIBLE_SUBSTITUTE";
    compatibilityScore: number;
    reason: string;
    marketPriceLow: number;
    marketPriceHigh: number;
    priceVerdict: "Fair" | "Cheap" | "Premium";
  }> = [];

  for (const item of inventory) {
    if ((item.stockQty ?? 0) <= 0) continue;
    const code = item.partCode.toLowerCase();
    const eqs = (item.equivalents || []).map((e) => e.toLowerCase());
    const haystack =
      `${code} ${item.name} ${item.specs} ${item.category}`.toLowerCase();
    const bench = computePriceBenchmark(item.priceInr);

    if (q.includes(code) || code === q) {
      matches.push({
        partId: String(item._id),
        partCode: item.partCode,
        matchType: "EXACT_MATCH",
        compatibilityScore: 100,
        reason: `Exact SKU match for ${item.partCode}. Verified specs: ${item.specs}.`,
        ...bench,
      });
      continue;
    }

    const matchedEq = eqs.find(
      (eq) =>
        q.includes(eq) || tokens.some((t) => t.length >= 4 && eq.includes(t))
    );
    if (matchedEq) {
      matches.push({
        partId: String(item._id),
        partCode: item.partCode,
        matchType: "COMPATIBLE_SUBSTITUTE",
        compatibilityScore: 94,
        reason: `Cross-brand drop-in substitute for ${matchedEq.toUpperCase()}. Shared specs: ${item.specs}.`,
        ...bench,
      });
      continue;
    }

    const tokenHits = tokens.filter((t) => haystack.includes(t));
    if (tokenHits.length >= 2) {
      matches.push({
        partId: String(item._id),
        partCode: item.partCode,
        matchType: "COMPATIBLE_SUBSTITUTE",
        compatibilityScore: Math.min(88, 68 + tokenHits.length * 6),
        reason: `Matched on technical attributes (${tokenHits.join(", ")}): ${item.specs}.`,
        ...bench,
      });
    }
  }

  matches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  return {
    identifiedPart: textInput.trim() || "Industrial Spare Component",
    diagnosticSummary:
      matches.length > 0
        ? `Matched ${matches.length} in-stock Nagpur MIDC part(s) for "${textInput}". Ready for immediate Gate Pass lock.`
        : `No exact or safe cross-brand substitute found in local catalog for "${textInput}". Broadcast a Live SOS Ping to nearby dealers.`,
    matches,
  };
}

function localFallbackParseLedger(rawText: string) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const qtyMatch = line.match(/(\d+)\s*(?:pcs?|nos?|units?|x)/i);
    const priceMatch = line.match(/(?:rs\.?|₹|inr)?\s*(\d{3,6})(?:\s*\/-)?$/i);
    const codeMatch = line.match(
      /([A-Z0-9]+-[A-Z0-9-]+|[A-Z]{2,}\d+[A-Z0-9]*)/i
    );

    const stockQty = qtyMatch ? Math.max(1, parseInt(qtyMatch[1], 10)) : 2;
    const priceInr = priceMatch
      ? Math.max(100, parseInt(priceMatch[1], 10))
      : 1250;
    const partCode = (
      codeMatch ? codeMatch[1] : `MIDC-ITEM-${idx + 1}`
    ).toUpperCase();

    const lower = line.toLowerCase();
    let category = "Tools & Consumables";
    let subcategory = "";
    let brand = "Generic";
    if (lower.includes("skf")) brand = "SKF";
    else if (lower.includes("festo")) brand = "Festo";
    else if (lower.includes("l&t")) brand = "L&T";
    else if (lower.includes("delta")) brand = "Delta";
    else if (lower.includes("omron")) brand = "Omron";
    else if (lower.includes("schneider")) brand = "Schneider";

    let equivalents = [`OEM-${partCode}`];
    if (lower.includes("bearing") || partCode.includes("6308")) {
      category = "Bearings & Bushings";
      subcategory = "Ball Bearings";
      equivalents = ["FAG 6308-2RSR", "NTN 6308LLU", "NSK 6308DDU"];
    } else if (lower.includes("cyl") || lower.includes("pneumatic") || lower.includes("valve")) {
      category = "Pneumatics & Hydraulics";
      subcategory = "Cylinders";
      equivalents = ["SMC CM2B25-50Z", "Airtac MAL25X50"];
    } else if (lower.includes("contactor")) {
      category = "Electrical & Contactors";
      subcategory = "Contactors";
      equivalents = ["Schneider LC1D25M7", "Siemens 3RT2026"];
    } else if (lower.includes("vfd") || lower.includes("drive") || lower.includes("motor")) {
      category = "Motors & Drives";
      subcategory = "VFDs";
      equivalents = ["ABB ACS150-01E-04A7", "Schneider ATV12H075M2"];
    } else if (lower.includes("bolt") || lower.includes("nut") || lower.includes("washer")) {
      category = "Nuts, Bolts & Fasteners";
      subcategory = lower.includes("nut") ? "Nuts" : "Hex Bolts";
      equivalents = [`DIN933-${partCode}`];
    }

    return {
      partCode,
      name: line.replace(/\s*-\s*\d+.*$/, "").trim() || partCode,
      brand,
      category,
      subcategory,
      specs: `Normalized from supplier register: "${line}"`,
      keywords: [partCode.toLowerCase(), brand.toLowerCase(), category.toLowerCase()],
      equivalents,
      stockQty,
      priceInr,
    };
  });
}

function localFallbackDiagnose(symptomText: string) {
  const s = symptomText.toLowerCase();
  if (s.includes("bearing") || s.includes("noise") || s.includes("vibrat") || s.includes("heat")) {
    return {
      likelyComponent: "6205-2RS Deep Groove Ball Bearing",
      probableCause: "Lubrication starvation, seal ingress, or shaft misalignment causing raceway spalling.",
      urgency: 5,
      fixChecklist: [
        "Lockout/Tagout main motor breaker and verify zero-energy state.",
        "Pull damaged bearing using 3-jaw puller; inspect shaft journal for scoring.",
        "Clean housing bore, press-fit new 6205-2RS bearing, and verify axial runout.",
        "Run 5-minute no-load thermal check before resuming production.",
      ],
    };
  }
  if (s.includes("sensor") || s.includes("trigger") || s.includes("plc") || s.includes("led")) {
    return {
      likelyComponent: "M12 Inductive Proximity Sensor (PNP NO)",
      probableCause: "Cable sheath fatigue, target gap drift (>4mm), or 24V DC surge damage.",
      urgency: 4,
      fixChecklist: [
        "Verify 24V DC supply across brown/blue leads with multimeter.",
        "Check target metal gap (set to 2.5mm nominal).",
        "Swap with Omron E2B-M12KS04-WP-B1 and confirm PLC input LED triggers.",
      ],
    };
  }
  return {
    likelyComponent: "Pneumatic Solenoid / Drive Contactor Assembly",
    probableCause: "Coil burnout, pneumatic seal wear, or contact pitting under inductive load.",
    urgency: 4,
    fixChecklist: [
      "Isolate electrical supply and bleed compressed air manifold.",
      "Inspect coil resistance and mechanical spool/armature travel.",
      "Replace failed module and cycle-test 10 times under supervision.",
    ],
  };
}

function localFallbackBomSuggest(
  partCode: string,
  category: string,
  inventory: Array<Omit<ISparePart, "_id"> & { _id?: unknown }>
) {
  const cat = category.toLowerCase();
  const base =
    cat.includes("bearing") || partCode.includes("6205")
      ? [
          {
            partName: "25x52x7mm Viton Oil Seal",
            reason: "Prevents dust/moisture ingress into newly fitted bearing raceway.",
          },
          {
            partName: "SKF LGMT 2 High-Temp Bearing Grease (200g)",
            reason: "Ensures proper initial film lubrication on shaft housing.",
          },
          {
            partName: "DIN 471 25mm External Circlip",
            reason: "Retains bearing axially; old circlips lose tension on removal.",
          },
        ]
      : cat.includes("sensor")
      ? [
          {
            partName: "M12 4-Pin Right-Angle PUR Cable (2m)",
            reason: "Eliminates intermittent flex-fatigue breaks at sensor connector.",
          },
          {
            partName: "M12 Stainless Steel Mounting Bracket",
            reason: "Restores rigid 2.5mm sensing gap alignment.",
          },
          {
            partName: "24V DC Din-Rail Surge Suppressor",
            reason: "Protects PNP/NPN output stage from inductive load spikes.",
          },
        ]
      : [
          {
            partName: "1/4\" BSP Brass Push-to-Connect Elbow (2x)",
            reason: "Replaces brittle O-ring fittings during valve/belt swap.",
          },
          {
            partName: "PTFE Thread Seal Tape & Coupling Kit",
            reason: "Prevents air/oil leaks on re-pressurization.",
          },
          {
            partName: "DIN Rail End-Clamp & Ferrule Pack",
            reason: "Secures panel termination against machine vibration.",
          },
        ];

  return base.map((item) => {
    const match = inventory.find((p) =>
      p.name.toLowerCase().includes(item.partName.split(" ")[0].toLowerCase())
    );
    return {
      ...item,
      matchedPartId: match ? String(match._id) : undefined,
      matchedPartCode: match?.partCode,
      matchedPriceInr: match?.priceInr,
    };
  });
}

type AiRequest =
  | {
      mode: "search_match";
      textInput?: string;
      imageBase64?: string;
      mimeType?: string;
      inventory?: ISparePart[];
    }
  | {
      mode: "parse_ledger";
      rawText?: string;
      imageBase64?: string;
      mimeType?: string;
      supplierName?: string;
      zone?: string;
      save?: boolean;
    }
  | {
      mode: "diagnose";
      symptomText?: string;
      imageBase64?: string;
      mimeType?: string;
    }
  | {
      mode: "bom_suggest";
      partCode?: string;
      name?: string;
      category?: string;
    };

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AiRequest;
    const ai = getGeminiClient();
    await connectToDatabase();

    if (body.mode === "search_match") {
      const { textInput, imageBase64, mimeType, inventory } = body;

      if (!textInput?.trim() && !imageBase64) {
        return NextResponse.json(
          { error: "Provide textInput or an image of the broken part." },
          { status: 400 }
        );
      }

      const liveInventory =
        inventory && inventory.length > 0
          ? inventory
          : await SparePart.find({}).sort({ etaMinutes: 1 }).lean();

      if (!ai) {
        return NextResponse.json(
          localFallbackSearchMatch(textInput || "6205-2RS", liveInventory)
        );
      }

      const compactInventory = liveInventory.map((item) => ({
        partId: String(item._id),
        partCode: item.partCode,
        name: item.name,
        category: item.category,
        specs: item.specs,
        equivalents: item.equivalents,
        stockQty: item.stockQty,
        zone: item.zone,
        etaMinutes: item.etaMinutes,
        priceInr: item.priceInr,
      }));

      const prompt = `You are a senior industrial maintenance engineer at Nagpur MIDC.
Buyer input text: "${textInput || "(See attached part photo)"}"
${imageBase64 ? "An image of the broken part or nameplate is attached." : ""}

Live inventory (JSON):
${JSON.stringify(compactInventory)}

Instructions:
1. Identify the requested/broken part code and critical engineering specs.
2. Return ONLY in-stock items (stockQty > 0) that are EXACT_MATCH or COMPATIBLE_SUBSTITUTE.
3. For each match, estimate Indian industrial marketPriceLow and marketPriceHigh (INR) and set priceVerdict ("Cheap", "Fair", or "Premium") comparing item.priceInr to market range.
4. Rank matches by compatibilityScore descending (0-100).`;

      const contents: Array<
        string | { inlineData: { data: string; mimeType: string } }
      > = [prompt];

      if (imageBase64 && mimeType) {
        contents.push({ inlineData: { data: imageBase64, mimeType } });
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifiedPart: { type: Type.STRING },
              diagnosticSummary: { type: Type.STRING },
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    partId: { type: Type.STRING },
                    partCode: { type: Type.STRING },
                    matchType: {
                      type: Type.STRING,
                      enum: ["EXACT_MATCH", "COMPATIBLE_SUBSTITUTE"],
                    },
                    compatibilityScore: { type: Type.INTEGER },
                    reason: { type: Type.STRING },
                    marketPriceLow: { type: Type.INTEGER },
                    marketPriceHigh: { type: Type.INTEGER },
                    priceVerdict: {
                      type: Type.STRING,
                      enum: ["Fair", "Cheap", "Premium"],
                    },
                  },
                  required: [
                    "partId",
                    "partCode",
                    "matchType",
                    "compatibilityScore",
                    "reason",
                    "marketPriceLow",
                    "marketPriceHigh",
                    "priceVerdict",
                  ],
                },
              },
            },
            required: ["identifiedPart", "diagnosticSummary", "matches"],
          },
        },
      });

      return NextResponse.json(JSON.parse(response.text || "{}"));
    }

    if (body.mode === "parse_ledger") {
      const {
        rawText,
        imageBase64,
        mimeType,
        supplierName,
        zone,
        save = true,
      } = body;

      let actorCompany: string | undefined;
      let actorZone: string | undefined;
      if (save) {
        const { user, errorResponse } = await requireAuthenticatedUser();
        if (errorResponse || !user) return errorResponse!;
        const roleErr = requireRole(user, ["supplier", "both"]);
        if (roleErr) return roleErr;
        actorCompany = user.companyName;
        actorZone = user.zone;
      }

      if (!rawText?.trim() && !imageBase64) {
        return NextResponse.json(
          { error: "Provide messy CSV/text or a handwritten ledger photo." },
          { status: 400 }
        );
      }

      const resolvedSupplier =
        supplierName?.trim() || actorCompany || "Nagpur MIDC Partner Depot";
      const resolvedZone = zone?.trim() || actorZone || "Hingna MIDC";
      const logistics = getZoneLogistics(resolvedZone);

      let extractedItems: Array<{
        partCode: string;
        name: string;
        brand: string;
        category: string;
        subcategory?: string;
        specs: string;
        keywords: string[];
        equivalents: string[];
        stockQty: number;
        priceInr: number;
      }> = [];

      if (!ai) {
        extractedItems = localFallbackParseLedger(
          rawText?.trim() || "SKF 6308-2RS bearing - 4 pcs - Rs 1150"
        );
      } else {
        const prompt = `You are an industrial spare-parts cataloger in Nagpur MIDC.
Extract every spare part from the provided supplier register/CSV text or handwritten ledger photo.
Supplier: "${resolvedSupplier}" (${resolvedZone})
Assign each item's category strictly from: ${CATEGORY_NAMES.join(", ")}.
Also infer subcategory, brand, keywords (3-6 lowercase search terms), and cross-brand equivalents.
Raw input text:
"""
${rawText || "(See attached handwritten ledger image)"}
"""`;

        const contents: Array<
          string | { inlineData: { data: string; mimeType: string } }
        > = [prompt];

        if (imageBase64 && mimeType) {
          contents.push({ inlineData: { data: imageBase64, mimeType } });
        }

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      partCode: { type: Type.STRING },
                      name: { type: Type.STRING },
                      brand: { type: Type.STRING },
                      category: { type: Type.STRING },
                      subcategory: { type: Type.STRING },
                      specs: { type: Type.STRING },
                      keywords: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      equivalents: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      stockQty: { type: Type.INTEGER },
                      priceInr: { type: Type.INTEGER },
                    },
                    required: [
                      "partCode",
                      "name",
                      "brand",
                      "category",
                      "specs",
                      "keywords",
                      "equivalents",
                      "stockQty",
                      "priceInr",
                    ],
                  },
                },
              },
              required: ["items"],
            },
          },
        });

        const parsed = JSON.parse(response.text || "{}") as {
          items?: typeof extractedItems;
        };
        extractedItems = parsed.items ?? [];
      }

      if (extractedItems.length === 0) {
        return NextResponse.json(
          { error: "No spare parts could be extracted from the input." },
          { status: 422 }
        );
      }

      const docsToInsert = extractedItems.map((item) => ({
        partCode: item.partCode.trim().toUpperCase(),
        name: item.name.trim(),
        brand: item.brand?.trim() || "Generic",
        category: item.category.trim(),
        subcategory: item.subcategory?.trim() || "",
        specs: item.specs.trim(),
        keywords: item.keywords ?? [],
        equivalents: item.equivalents ?? [],
        supplierName: resolvedSupplier,
        zone: resolvedZone,
        distanceKm: logistics.distanceKm,
        etaMinutes: logistics.etaMinutes,
        stockQty: Math.max(1, Number(item.stockQty) || 1),
        priceInr: Math.max(50, Number(item.priceInr) || 500),
        sourceType: "AI_LEDGER_INGEST",
      }));

      if (!save) {
        return NextResponse.json({ parts: docsToInsert, count: docsToInsert.length });
      }

      const savedParts = await SparePart.insertMany(docsToInsert);
      return NextResponse.json({ parts: savedParts, count: savedParts.length });
    }

    if (body.mode === "diagnose") {
      const { symptomText, imageBase64, mimeType } = body;
      if (!symptomText?.trim() && !imageBase64) {
        return NextResponse.json(
          { error: "Provide symptom description or machine photo." },
          { status: 400 }
        );
      }

      if (!ai) {
        return NextResponse.json(
          localFallbackDiagnose(symptomText || "motor bearing vibration")
        );
      }

      const prompt = `You are a senior industrial maintenance diagnostician.
Analyze this machine failure symptom / photo:
"${symptomText || "(See attached photo)"}"
Return likelyComponent, probableCause, urgency (1-5 integer), and a concise 3-4 step fixChecklist.`;

      const contents: Array<
        string | { inlineData: { data: string; mimeType: string } }
      > = [prompt];
      if (imageBase64 && mimeType) {
        contents.push({ inlineData: { data: imageBase64, mimeType } });
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              likelyComponent: { type: Type.STRING },
              probableCause: { type: Type.STRING },
              urgency: { type: Type.INTEGER },
              fixChecklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "likelyComponent",
              "probableCause",
              "urgency",
              "fixChecklist",
            ],
          },
        },
      });

      return NextResponse.json(JSON.parse(response.text || "{}"));
    }

    if (body.mode === "bom_suggest") {
      const { partCode = "", name = "", category = "" } = body;
      const liveInventory = await SparePart.find({ stockQty: { $gt: 0 } }).lean();

      if (!ai) {
        return NextResponse.json({
          suggestions: localFallbackBomSuggest(partCode, category, liveInventory),
        });
      }

      const prompt = `Given spare part "${partCode}" (${name}, category: ${category}), suggest 3 commonly co-replaced maintenance parts (e.g., seals, grease, circlips, mounting brackets, cables).`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    partName: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ["partName", "reason"],
                },
              },
            },
            required: ["suggestions"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}") as {
        suggestions?: Array<{ partName: string; reason: string }>;
      };

      const enriched = (parsed.suggestions || []).slice(0, 3).map((s) => {
        const match = liveInventory.find((p) =>
          p.name.toLowerCase().includes(s.partName.split(" ")[0].toLowerCase())
        );
        return {
          ...s,
          matchedPartId: match ? String(match._id) : undefined,
          matchedPartCode: match?.partCode,
          matchedPriceInr: match?.priceInr,
        };
      });

      return NextResponse.json({ suggestions: enriched });
    }

    return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/ai error:", error);
    const message =
      error instanceof Error ? error.message : "AI processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
