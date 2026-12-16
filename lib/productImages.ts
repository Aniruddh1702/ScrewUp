export type CatalogueImageKey =
  | "hex-bolt"
  | "hex-nut"
  | "washer"
  | "socket-screw"
  | "anchor-stud"
  | "ball-bearing"
  | "roller-bearing"
  | "proximity-sensor"
  | "limit-switch"
  | "contactor"
  | "electric-motor"
  | "pneumatic-cylinder"
  | "hydraulic-valve"
  | "belt"
  | "chain"
  | "gear"
  | "tools";

export interface ProductImageSpec {
  key: CatalogueImageKey;
  alt: string;
}

/**
 * Centralized product image resolver.
 * Matches product name, subcategory, specs, and category to the most
 * accurate industrial catalogue visual so the same product always displays
 * the same image everywhere in LineUp.
 */
export function resolveProductImage(input: {
  partCode?: string;
  name?: string;
  category?: string;
  subcategory?: string;
  specs?: string;
}): ProductImageSpec {
  const text = `${input.name || ""} ${input.subcategory || ""} ${input.specs || ""} ${input.partCode || ""}`.toLowerCase();
  const cat = (input.category || "").toLowerCase();

  // 1. Fasteners — distinct images for bolts, nuts, washers, screws, studs/anchors
  if (text.includes("washer")) {
    return { key: "washer", alt: `${input.name || "Industrial washer"} catalogue image` };
  }
  if (text.includes("nut") && !text.includes("bolt")) {
    return { key: "hex-nut", alt: `${input.name || "Industrial hex nut"} catalogue image` };
  }
  if (text.includes("allen") || text.includes("socket") || text.includes("screw")) {
    return { key: "socket-screw", alt: `${input.name || "Socket head screw"} catalogue image` };
  }
  if (text.includes("anchor") || text.includes("stud")) {
    return { key: "anchor-stud", alt: `${input.name || "Threaded stud & anchor"} catalogue image` };
  }
  if (text.includes("bolt") || cat.includes("fastener")) {
    return { key: "hex-bolt", alt: `${input.name || "Hex-head bolt"} catalogue image` };
  }

  // 2. Bearings & Bushings
  if (text.includes("pillow") || text.includes("taper") || text.includes("roller") || text.includes("bushing")) {
    return { key: "roller-bearing", alt: `${input.name || "Roller bearing"} catalogue image` };
  }
  if (text.includes("bearing") || cat.includes("bearing")) {
    return { key: "ball-bearing", alt: `${input.name || "Ball bearing"} catalogue image` };
  }

  // 3. Sensors & Switches
  if (text.includes("limit") || text.includes("switch") || text.includes("pushbutton")) {
    return { key: "limit-switch", alt: `${input.name || "Industrial switch"} catalogue image` };
  }
  if (text.includes("sensor") || text.includes("proximity") || text.includes("photoelectric") || cat.includes("sensor")) {
    return { key: "proximity-sensor", alt: `${input.name || "Proximity sensor"} catalogue image` };
  }

  // 4. Electrical & Contactors
  if (text.includes("contactor") || text.includes("relay") || text.includes("mcb") || text.includes("breaker") || cat.includes("electrical")) {
    return { key: "contactor", alt: `${input.name || "Electrical contactor"} catalogue image` };
  }

  // 5. Motors & Drives
  if (text.includes("motor") || text.includes("vfd") || text.includes("drive") || cat.includes("motor") || cat.includes("machinery")) {
    return { key: "electric-motor", alt: `${input.name || "Industrial motor"} catalogue image` };
  }

  // 6. Pneumatics & Hydraulics
  if (text.includes("hydraulic") || text.includes("hose") || text.includes("manifold") || text.includes("pump")) {
    return { key: "hydraulic-valve", alt: `${input.name || "Hydraulic component"} catalogue image` };
  }
  if (text.includes("pneumatic") || text.includes("cylinder") || text.includes("festo") || text.includes("solenoid") || cat.includes("pneumatic")) {
    return { key: "pneumatic-cylinder", alt: `${input.name || "Pneumatic cylinder"} catalogue image` };
  }

  // 7. Belts, Chains & Gears
  if (text.includes("chain") || text.includes("sprocket")) {
    return { key: "chain", alt: `${input.name || "Industrial roller chain"} catalogue image` };
  }
  if (text.includes("gear")) {
    return { key: "gear", alt: `${input.name || "Industrial spur gear"} catalogue image` };
  }
  if (text.includes("belt") || text.includes("pulley") || cat.includes("belt")) {
    return { key: "belt", alt: `${input.name || "Industrial V-belt"} catalogue image` };
  }

  // 8. Tools & Consumables
  return { key: "tools", alt: `${input.name || "Industrial tool"} catalogue image` };
}
