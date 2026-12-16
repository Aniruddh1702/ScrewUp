export interface CategoryDef {
  name: string;
  slug: string;
  description: string;
  iconKey: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    name: "Nuts, Bolts & Fasteners",
    slug: "nuts-bolts-fasteners",
    description:
      "High-tensile hex bolts, lock nuts, washers, socket screws, studs, and industrial anchors.",
    iconKey: "nut",
    subcategories: [
      "Hex Bolts",
      "Nuts",
      "Washers",
      "Screws",
      "Studs",
      "Anchors",
    ],
  },
  {
    name: "Bearings & Bushings",
    slug: "bearings-bushings",
    description:
      "Deep groove ball bearings, tapered roller bearings, pillow blocks, and bronze bushings.",
    iconKey: "disc",
    subcategories: [],
  },
  {
    name: "Sensors & Switches",
    slug: "sensors-switches",
    description:
      "Inductive proximity sensors, photoelectric detectors, limit switches, and safety interlocks.",
    iconKey: "radar",
    subcategories: [],
  },
  {
    name: "Electrical & Contactors",
    slug: "electrical-contactors",
    description:
      "3-pole power contactors, thermal overload relays, MCBs, and industrial control switchgear.",
    iconKey: "zap",
    subcategories: [],
  },
  {
    name: "Motors & Drives",
    slug: "motors-drives",
    description:
      "Three-phase TEFC electric motors, variable frequency drives (VFDs), and gearmotors.",
    iconKey: "cpu",
    subcategories: [],
  },
  {
    name: "Pneumatics & Hydraulics",
    slug: "pneumatics-hydraulics",
    description:
      "Pneumatic cylinders, solenoid valves, FRL units, hydraulic manifolds, and high-pressure fittings.",
    iconKey: "wind",
    subcategories: [],
  },
  {
    name: "Belts, Chains & Gears",
    slug: "belts-chains-gears",
    description:
      "Industrial V-belts, timing belts, roller chains, sprockets, and precision spur gears.",
    iconKey: "link",
    subcategories: [],
  },
  {
    name: "Machinery & Equipment",
    slug: "machinery-equipment",
    description:
      "Workshop compressors, pumps, industrial fans, and plant maintenance equipment.",
    iconKey: "factory",
    subcategories: [],
  },
  {
    name: "Tools & Consumables",
    slug: "tools-consumables",
    description:
      "Torque wrenches, precision measuring instruments, cutting tools, and MRO consumables.",
    iconKey: "wrench",
    subcategories: [],
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export function categoryToSlug(name: string): string {
  const found = CATEGORIES.find(
    (c) => c.name.toLowerCase() === name.trim().toLowerCase()
  );
  if (found) return found.slug;
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function slugToCategory(slug: string): CategoryDef | undefined {
  const clean = decodeURIComponent(slug).toLowerCase().trim();
  return CATEGORIES.find((c) => c.slug === clean);
}
