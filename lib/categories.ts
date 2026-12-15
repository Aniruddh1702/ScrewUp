export interface CategoryDef {
  name: string;
  iconKey: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    name: "Nuts, Bolts & Fasteners",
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
    iconKey: "disc",
    subcategories: [],
  },
  {
    name: "Sensors & Switches",
    iconKey: "radar",
    subcategories: [],
  },
  {
    name: "Electrical & Contactors",
    iconKey: "zap",
    subcategories: [],
  },
  {
    name: "Motors & Drives",
    iconKey: "cpu",
    subcategories: [],
  },
  {
    name: "Pneumatics & Hydraulics",
    iconKey: "wind",
    subcategories: [],
  },
  {
    name: "Belts, Chains & Gears",
    iconKey: "link",
    subcategories: [],
  },
  {
    name: "Machinery & Equipment",
    iconKey: "factory",
    subcategories: [],
  },
  {
    name: "Tools & Consumables",
    iconKey: "wrench",
    subcategories: [],
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);
