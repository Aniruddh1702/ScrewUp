import mongoose, { Schema, Model, Document } from "mongoose";

export interface ISupplier {
  _id?: string;
  name: string;
  zone: string;
  trustScore: number;
  onTimeRate: number;
  totalDispatches: number;
  verified: boolean;
}

export interface ISupplierDocument extends Omit<ISupplier, "_id">, Document {}

export interface IBulkTier {
  minQty: number;
  unitPrice: number;
}

export interface ISparePart {
  _id?: string;
  partCode: string;
  name: string;
  brand: string;
  category: string;
  subcategory?: string;
  specs: string;
  keywords: string[];
  equivalents: string[];
  supplierName: string;
  zone: string;
  distanceKm: number;
  etaMinutes: number;
  stockQty: number;
  priceInr: number;
  sourceType: string;
  hsnCode?: string;
  gstRate?: number;
  moq?: number;
  warranty?: string;
  dimensions?: string;
  datasheetUrl?: string;
  bulkTiers?: IBulkTier[];
  supplierTrustScore?: number;
  supplierOnTimeRate?: number;
  supplierVerified?: boolean;
}

export interface ISparePartDocument extends Omit<ISparePart, "_id">, Document {}

export interface IRfqQuote {
  _id?: string;
  supplierUserId?: string;
  supplierName: string;
  zone: string;
  unitPrice: number;
  availableQty: number;
  etaMinutes: number;
  notes?: string;
  accepted?: boolean;
  createdAt: Date | string;
}

export interface ISosPing {
  _id?: string;
  query: string;
  buyerUserId?: string;
  buyerFactory: string;
  requiredQty?: number;
  resolved: boolean;
  expiresAt?: Date | string;
  quotes?: IRfqQuote[];
  createdAt: Date | string;
}

export interface ISosPingDocument extends Omit<ISosPing, "_id">, Document {}

export type DispatchStatus = "locked" | "in_transit" | "delivered" | "cancelled";
export type PaymentTerms = "UPI" | "NEFT" | "Net 15" | "Net 30";
export type PaymentStatus = "pending" | "paid" | "credit";
export type ApprovalStatus = "approved" | "pending_approval" | "rejected";
export type ReturnStatus = "none" | "requested" | "approved";

export interface IAuditLogEntry {
  action: string;
  actor: string;
  timestamp: Date | string;
  note?: string;
}

export interface IDispatch {
  _id?: string;
  poNumber?: string;
  partId: string;
  partNumber: string;
  partName?: string;
  buyerUserId?: string;
  buyer: string;
  supplier: string;
  zone: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  hsnCode?: string;
  gstRate?: number;
  taxableAmount?: number;
  gstAmount?: number;
  grandTotal?: number;
  costCenter?: string;
  paymentTerms?: PaymentTerms;
  paymentStatus?: PaymentStatus;
  approvalStatus?: ApprovalStatus;
  approvedBy?: string;
  etaMinutes: number;
  otp: string;
  status: DispatchStatus;
  grnNumber?: string;
  grnReceivedAt?: Date | string | null;
  grnNotes?: string;
  returnStatus?: ReturnStatus;
  returnReason?: string;
  auditLog?: IAuditLogEntry[];
  createdAt: Date | string;
  deliveredAt?: Date | string | null;
}

export interface IDispatchDocument extends Omit<IDispatch, "_id">, Document {}

const SupplierSchema = new Schema<ISupplierDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    zone: { type: String, required: true, trim: true },
    trustScore: { type: Number, required: true, min: 0, max: 100, default: 92 },
    onTimeRate: { type: Number, required: true, min: 0, max: 100, default: 94 },
    totalDispatches: { type: Number, required: true, default: 0 },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const SparePartSchema = new Schema<ISparePartDocument>(
  {
    partCode: { type: String, required: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true, default: "Generic" },
    category: { type: String, required: true, trim: true, index: true },
    subcategory: { type: String, trim: true, default: "" },
    specs: { type: String, required: true, trim: true },
    keywords: { type: [String], default: [] },
    equivalents: { type: [String], default: [] },
    supplierName: { type: String, required: true, trim: true },
    zone: { type: String, required: true, trim: true, index: true },
    distanceKm: { type: Number, required: true, default: 3.5 },
    etaMinutes: { type: Number, required: true, default: 20 },
    stockQty: { type: Number, required: true, min: 0, default: 1 },
    priceInr: { type: Number, required: true, min: 0 },
    sourceType: {
      type: String,
      required: true,
      default: "VERIFIED_DEALER",
    },
    hsnCode: { type: String, default: "84839000", trim: true },
    gstRate: { type: Number, default: 18, min: 0, max: 28 },
    moq: { type: Number, default: 1, min: 1 },
    warranty: { type: String, default: "6 months OEM", trim: true },
    dimensions: { type: String, default: "", trim: true },
    datasheetUrl: { type: String, default: "", trim: true },
    bulkTiers: {
      type: [
        {
          minQty: { type: Number, required: true },
          unitPrice: { type: Number, required: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

SparePartSchema.index({
  partCode: "text",
  name: "text",
  brand: "text",
  specs: "text",
  category: "text",
  subcategory: "text",
  keywords: "text",
});

const RfqQuoteSchema = new Schema<IRfqQuote>(
  {
    supplierUserId: { type: String, default: "" },
    supplierName: { type: String, required: true, trim: true },
    zone: { type: String, required: true, trim: true },
    unitPrice: { type: Number, required: true, min: 1 },
    availableQty: { type: Number, required: true, min: 1 },
    etaMinutes: { type: Number, default: 25, min: 1 },
    notes: { type: String, default: "", trim: true },
    accepted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const SosPingSchema = new Schema<ISosPingDocument>({
  query: { type: String, required: true, trim: true },
  buyerUserId: { type: String, default: "", index: true },
  buyerFactory: {
    type: String,
    required: true,
    default: "Apex Packaging • Hingna MIDC",
  },
  requiredQty: { type: Number, default: 1, min: 1 },
  resolved: { type: Boolean, default: false },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
  quotes: { type: [RfqQuoteSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
});

const AuditLogSchema = new Schema<IAuditLogEntry>(
  {
    action: { type: String, required: true },
    actor: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const DispatchSchema = new Schema<IDispatchDocument>({
  poNumber: { type: String, trim: true, index: true },
  partId: { type: String, required: true },
  partNumber: { type: String, required: true, trim: true },
  partName: { type: String, trim: true },
  buyerUserId: { type: String, default: "", index: true },
  buyer: {
    type: String,
    required: true,
    default: "Apex Packaging • Hingna MIDC",
  },
  supplier: { type: String, required: true, trim: true },
  zone: { type: String, required: true, trim: true },
  qty: { type: Number, required: true, min: 1, default: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  hsnCode: { type: String, default: "84839000" },
  gstRate: { type: Number, default: 18 },
  taxableAmount: { type: Number, default: 0 },
  gstAmount: { type: Number, default: 0 },
  grandTotal: { type: Number, default: 0 },
  costCenter: { type: String, default: "Maintenance - Line 1" },
  paymentTerms: {
    type: String,
    enum: ["UPI", "NEFT", "Net 15", "Net 30"],
    default: "Net 15",
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "credit"],
    default: "credit",
  },
  approvalStatus: {
    type: String,
    enum: ["approved", "pending_approval", "rejected"],
    default: "approved",
  },
  approvedBy: { type: String, default: "" },
  etaMinutes: { type: Number, required: true, min: 1 },
  otp: { type: String, required: true },
  status: {
    type: String,
    enum: ["locked", "in_transit", "delivered", "cancelled"],
    default: "locked",
  },
  grnNumber: { type: String, default: "" },
  grnReceivedAt: { type: Date, default: null },
  grnNotes: { type: String, default: "" },
  returnStatus: {
    type: String,
    enum: ["none", "requested", "approved"],
    default: "none",
  },
  returnReason: { type: String, default: "" },
  auditLog: { type: [AuditLogSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
  deliveredAt: { type: Date, default: null },
});

export const Supplier: Model<ISupplierDocument> =
  mongoose.models.Supplier ||
  mongoose.model<ISupplierDocument>("Supplier", SupplierSchema);

export const SparePart: Model<ISparePartDocument> =
  mongoose.models.SparePart ||
  mongoose.model<ISparePartDocument>("SparePart", SparePartSchema);

export const SosPing: Model<ISosPingDocument> =
  mongoose.models.SosPing ||
  mongoose.model<ISosPingDocument>("SosPing", SosPingSchema);

export const Dispatch: Model<IDispatchDocument> =
  mongoose.models.Dispatch ||
  mongoose.model<IDispatchDocument>("Dispatch", DispatchSchema);

export const SEED_SUPPLIERS: Omit<ISupplier, "_id">[] = [
  {
    name: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    trustScore: 97,
    onTimeRate: 96,
    totalDispatches: 42,
    verified: true,
  },
  {
    name: "Nagpur Automation & Controls",
    zone: "Hingna MIDC",
    trustScore: 95,
    onTimeRate: 93,
    totalDispatches: 31,
    verified: true,
  },
  {
    name: "Central Pneumatic & Hydraulics",
    zone: "Central Ave",
    trustScore: 91,
    onTimeRate: 89,
    totalDispatches: 24,
    verified: true,
  },
  {
    name: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    trustScore: 88,
    onTimeRate: 86,
    totalDispatches: 19,
    verified: true,
  },
  {
    name: "MIHAN Electro-Spares Hub",
    zone: "MIHAN SEZ",
    trustScore: 94,
    onTimeRate: 92,
    totalDispatches: 27,
    verified: true,
  },
  {
    name: "Mahalaxmi Switchgear Depot",
    zone: "Hingna MIDC",
    trustScore: 93,
    onTimeRate: 91,
    totalDispatches: 22,
    verified: true,
  },
];

export const SEED_SPARE_PARTS: Omit<ISparePart, "_id">[] = [
  // 1. Bearings & Bushings (includes original 6205-2RS)
  {
    partCode: "6205-2RS",
    name: "SKF Deep Groove Ball Bearing (Double Rubber Seal)",
    brand: "SKF",
    category: "Bearings & Bushings",
    subcategory: "Ball Bearings",
    specs: "ID 25mm x OD 52mm x Width 15mm, C3 clearance, max 8500 RPM",
    keywords: ["bearing", "ball bearing", "25x52x15", "6205", "skf", "rubber seal"],
    equivalents: ["6205-2RSH", "FAG 6205-2RSR", "NTN 6205LLU", "NSK 6205DDU"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 14,
    priceInr: 420,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "6308-2RS",
    name: "FAG Heavy-Duty Deep Groove Ball Bearing",
    brand: "FAG",
    category: "Bearings & Bushings",
    subcategory: "Ball Bearings",
    specs: "ID 40mm x OD 90mm x Width 23mm, double lip seal, 6000 RPM",
    keywords: ["bearing", "6308", "fag", "40x90x23", "motor bearing"],
    equivalents: ["SKF 6308-2RS1", "NSK 6308DDU", "NTN 6308LLU"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 8,
    priceInr: 1180,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "UCP205",
    name: "NTN Cast-Iron Pillow Block Bearing Unit",
    brand: "NTN",
    category: "Bearings & Bushings",
    subcategory: "Pillow Blocks",
    specs: "25mm shaft bore, self-aligning insert, grease nipple, M10 bolt mount",
    keywords: ["pillow block", "pedestal bearing", "ucp205", "conveyor bearing", "ntn"],
    equivalents: ["SKF SY 25 TF", "FYH UCP205", "ARB UCP205"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 35,
    stockQty: 10,
    priceInr: 690,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "PB-2532-BR",
    name: "Sintered Bronze Oil-Impregnated Sleeve Bushing",
    brand: "NBC",
    category: "Bearings & Bushings",
    subcategory: "Bushings",
    specs: "ID 25mm x OD 32mm x Length 30mm, self-lubricating sintered bronze",
    keywords: ["bushing", "sleeve bush", "bronze bush", "25x32x30", "nbc"],
    equivalents: ["SKF PSM 253230", "Oilite AA-2532"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 14,
    stockQty: 22,
    priceInr: 185,
    sourceType: "SEED_VERIFIED",
  },

  // 2. Sensors & Switches (includes original E2B-M12KS04-WP-B1 and E3Z-D61)
  {
    partCode: "E2B-M12KS04-WP-B1",
    name: "Omron Inductive Proximity Sensor M12 Shielded PNP",
    brand: "Omron",
    category: "Sensors & Switches",
    subcategory: "Proximity Sensors",
    specs: "M12x1 barrel, 4mm sensing, 10-30V DC, PNP NO, 2m cable, IP67",
    keywords: ["proximity", "inductive sensor", "m12", "pnp", "omron", "3rg4012"],
    equivalents: ["3RG4012-0AG01", "Siemens 3RG4012-0AG01", "Sick IME12-04BPSZC0S"],
    supplierName: "Nagpur Automation & Controls",
    zone: "Hingna MIDC",
    distanceKm: 2.6,
    etaMinutes: 16,
    stockQty: 6,
    priceInr: 1450,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "E3Z-D61",
    name: "Omron Photoelectric Diffuse-Reflective Sensor",
    brand: "Omron",
    category: "Sensors & Switches",
    subcategory: "Photoelectric Sensors",
    specs: "100mm sensing range, NPN output, 12-24V DC, Infrared LED, IP67",
    keywords: ["photoelectric", "optical sensor", "e3z", "omron", "npn"],
    equivalents: ["E3Z-D81", "Sick WTB4-3P2161", "Autonics BJ100-DDT"],
    supplierName: "MIHAN Electro-Spares Hub",
    zone: "MIHAN SEZ",
    distanceKm: 13.2,
    etaMinutes: 24,
    stockQty: 5,
    priceInr: 2150,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "XCKP2118P16",
    name: "Schneider Roller Lever Limit Switch 1NO+1NC",
    brand: "Schneider",
    category: "Sensors & Switches",
    subcategory: "Limit Switches",
    specs: "Thermoplastic body, snap-action 1NO+1NC, IP66, M16 cable entry",
    keywords: ["limit switch", "roller switch", "schneider", "telemecanique", "1no 1nc"],
    equivalents: ["Omron WLCA12-2", "Siemens 3SE5232-0HK21"],
    supplierName: "Nagpur Automation & Controls",
    zone: "Hingna MIDC",
    distanceKm: 2.6,
    etaMinutes: 16,
    stockQty: 11,
    priceInr: 890,
    sourceType: "SEED_VERIFIED",
  },

  // 3. Electrical & Contactors (includes original LC1D18M7)
  {
    partCode: "LC1D18M7",
    name: "Schneider TeSys D 3-Pole Power Contactor 18A",
    brand: "Schneider",
    category: "Electrical & Contactors",
    subcategory: "Contactors",
    specs: "18A AC-3 (440V), 220V AC coil, 1NO+1NC auxiliary, DIN rail",
    keywords: ["contactor", "relay", "18a", "schneider", "220v", "3rt2025"],
    equivalents: ["3RT2025-1AN20", "Siemens 3RT2025", "L&T MNX-18"],
    supplierName: "Mahalaxmi Switchgear Depot",
    zone: "Hingna MIDC",
    distanceKm: 3.1,
    etaMinutes: 18,
    stockQty: 7,
    priceInr: 1890,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "MNX-25-220V",
    name: "L&T MNX-25 3-Pole AC Power Contactor 25A",
    brand: "L&T",
    category: "Electrical & Contactors",
    subcategory: "Contactors",
    specs: "25A AC-3, 220/240V AC 50Hz coil, 2NO+2NC auxiliary block",
    keywords: ["contactor", "relay", "l&t", "mnx25", "25a", "switchgear"],
    equivalents: ["Schneider LC1D25M7", "Siemens 3RT2026-1AN20"],
    supplierName: "Mahalaxmi Switchgear Depot",
    zone: "Hingna MIDC",
    distanceKm: 3.1,
    etaMinutes: 18,
    stockQty: 9,
    priceInr: 2150,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "A9F74332",
    name: "Schneider Acti9 3-Pole MCB 32A C-Curve",
    brand: "Schneider",
    category: "Electrical & Contactors",
    subcategory: "Circuit Breakers",
    specs: "32A 415V AC, 10kA breaking capacity, C-curve, DIN rail mount",
    keywords: ["mcb", "breaker", "32a", "3 pole", "schneider", "acti9"],
    equivalents: ["ABB S203-C32", "Siemens 5SL6332-7", "L&T BB30320C"],
    supplierName: "MIHAN Electro-Spares Hub",
    zone: "MIHAN SEZ",
    distanceKm: 13.2,
    etaMinutes: 24,
    stockQty: 16,
    priceInr: 940,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "MY4N-24VDC",
    name: "Omron 14-Pin Control Relay 24V DC with LED",
    brand: "Omron",
    category: "Electrical & Contactors",
    subcategory: "Relays",
    specs: "4PDT 5A, 24V DC coil, mechanical flag + LED indicator, plug-in",
    keywords: ["relay", "control relay", "24v", "omron", "my4n", "contactor"],
    equivalents: ["Schneider RXM4AB2BD", "Finder 55.34.9.024"],
    supplierName: "Nagpur Automation & Controls",
    zone: "Hingna MIDC",
    distanceKm: 2.6,
    etaMinutes: 15,
    stockQty: 20,
    priceInr: 340,
    sourceType: "SEED_VERIFIED",
  },

  // 4. Nuts, Bolts & Fasteners (Hex Bolts, Nuts, Washers, Screws, Studs, Anchors)
  {
    partCode: "HEX-M8X40-8.8",
    name: "M8 x 40mm High-Tensile Hex Bolt (Pack of 50)",
    brand: "Unbrako",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Hex Bolts",
    specs: "DIN 933 full thread, Grade 8.8 zinc-plated steel, 13mm spanner",
    keywords: ["nut bolt", "fastener", "m8", "hex bolt", "bolt", "8.8", "unbrako"],
    equivalents: ["DIN933-M8-40", "TVS M8x40 8.8"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 34,
    stockQty: 40,
    priceInr: 260,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "HEX-M10X50-10.9",
    name: "M10 x 50mm Grade 10.9 Hex Flange Bolt (Pack of 25)",
    brand: "TVS",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Hex Bolts",
    specs: "ISO 4017, Grade 10.9 black oxide alloy steel, 1.5mm pitch",
    keywords: ["nut bolt", "fastener", "m10", "hex bolt", "10.9", "tvs", "flange bolt"],
    equivalents: ["Unbrako M10x50 10.9", "DIN933-M10-50"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 32,
    priceInr: 310,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "HEX-M12X60-SS304",
    name: "M12 x 60mm Stainless Steel SS304 Hex Bolt (Pack of 20)",
    brand: "Unbrako",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Hex Bolts",
    specs: "A2-70 SS304 corrosion-resistant, 19mm hex head, 1.75mm pitch",
    keywords: ["nut bolt", "fastener", "m12", "hex bolt", "ss304", "stainless"],
    equivalents: ["DIN933-M12-60-A2"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 36,
    stockQty: 18,
    priceInr: 480,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "NYL-M10-DIN985",
    name: "M10 Nylon-Insert Lock Nut / Nylock Nut (Pack of 50)",
    brand: "TVS",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Nuts",
    specs: "DIN 985 Grade 8 zinc-plated, anti-vibration nylon collar, 1.5mm pitch",
    keywords: ["nut bolt", "fastener", "nylock", "lock nut", "m10 nut", "din985"],
    equivalents: ["Unbrako M10 Nylock", "ISO 10511 M10"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 45,
    priceInr: 190,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "WSH-M12-DIN127",
    name: "M12 Heavy Spring Lock Washer (Pack of 100)",
    brand: "TVS",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Washers",
    specs: "DIN 127B spring steel, black phosphated, ID 12.2mm x OD 21.1mm",
    keywords: ["washer", "spring washer", "m12 washer", "fastener", "lock washer"],
    equivalents: ["DIN127-M12", "IS 3063 M12"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 34,
    stockQty: 60,
    priceInr: 145,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "GRB-M6X12-12.9",
    name: "M6 x 12mm Allen Socket Set Grub Screw (Pack of 50)",
    brand: "Unbrako",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Screws",
    specs: "DIN 916 cup point, Grade 12.9 alloy steel, 3mm hex key",
    keywords: ["grub screw", "set screw", "allen screw", "m6", "fastener", "pulley screw"],
    equivalents: ["DIN916-M6-12", "ISO 4029 M6x12"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 35,
    priceInr: 175,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "STD-M16X1000-B7",
    name: "M16 x 1000mm ASTM A193 B7 Threaded Stud Rod",
    brand: "Unbrako",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Studs",
    specs: "Full thread alloy steel studding bar, 2.0mm pitch, high-temp",
    keywords: ["stud", "threaded rod", "m16", "b7", "fastener", "stud bolt"],
    equivalents: ["DIN975-M16-B7"],
    supplierName: "Central Pneumatic & Hydraulics",
    zone: "Central Ave",
    distanceKm: 9.4,
    etaMinutes: 26,
    stockQty: 12,
    priceInr: 540,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "ANC-M12X110-WEDGE",
    name: "M12 x 110mm Heavy-Duty Wedge Anchor Bolt (Pack of 10)",
    brand: "Hilti",
    category: "Nuts, Bolts & Fasteners",
    subcategory: "Anchors",
    specs: "Galvanized carbon steel concrete expansion anchor, 12mm drill",
    keywords: ["anchor", "anchor bolt", "wedge anchor", "m12", "foundation bolt", "hilti"],
    equivalents: ["Fischer FBN II 12/20", "Rawlplug R-XPT M12"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 38,
    stockQty: 24,
    priceInr: 620,
    sourceType: "SEED_VERIFIED",
  },

  // 5. Motors & Drives
  {
    partCode: "VFD007EL21A",
    name: "Delta 0.75kW (1HP) Single-to-3-Phase AC VFD Drive",
    brand: "Delta",
    category: "Motors & Drives",
    subcategory: "VFDs",
    specs: "230V 1-Phase input, 0.75kW 3-Phase output, RS-485 Modbus, DIN rail",
    keywords: ["vfd", "ac drive", "inverter", "delta", "1hp", "0.75kw", "motor drive"],
    equivalents: ["ABB ACS150-01E-04A7", "Schneider ATV12H075M2"],
    supplierName: "Nagpur Automation & Controls",
    zone: "Hingna MIDC",
    distanceKm: 2.6,
    etaMinutes: 16,
    stockQty: 3,
    priceInr: 8900,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "M2BAX-90S-4",
    name: "ABB 1.5kW (2HP) 3-Phase Induction Motor 1440 RPM",
    brand: "ABB",
    category: "Motors & Drives",
    subcategory: "3-Phase Motors",
    specs: "415V 50Hz IE2 efficiency, B3 foot mount, 24mm shaft, IP55 TEFC",
    keywords: ["motor", "3 phase motor", "2hp", "1.5kw", "abb", "1440 rpm", "induction motor"],
    equivalents: ["Siemens 1LE7 90S-4", "Crompton ND90S", "Havells 2HP B3"],
    supplierName: "Mahalaxmi Switchgear Depot",
    zone: "Hingna MIDC",
    distanceKm: 3.1,
    etaMinutes: 20,
    stockQty: 2,
    priceInr: 11800,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "NMRV-050-20",
    name: "Bonfiglioli NMRV 050 Worm Gearbox Ratio 20:1",
    brand: "Bonfiglioli",
    category: "Motors & Drives",
    subcategory: "Gearboxes",
    specs: "25mm hollow output bore, IEC 80 B5 flange input, aluminum housing",
    keywords: ["gearbox", "worm gearbox", "nmrv", "20:1", "reducer", "bonfiglioli"],
    equivalents: ["Motovario NMRV 050 20:1", "Radicon M050"],
    supplierName: "MIHAN Electro-Spares Hub",
    zone: "MIHAN SEZ",
    distanceKm: 13.2,
    etaMinutes: 25,
    stockQty: 4,
    priceInr: 6450,
    sourceType: "SEED_VERIFIED",
  },

  // 6. Pneumatics & Hydraulics (includes original 4V210-08)
  {
    partCode: "4V210-08",
    name: "Airtac 5/2-Way Pneumatic Solenoid Valve 24V DC",
    brand: "Airtac",
    category: "Pneumatics & Hydraulics",
    subcategory: "Solenoid Valves",
    specs: "1/4 inch BSP ports, 24V DC coil, 0.15-0.8 MPa pressure, single coil",
    keywords: ["solenoid", "pneumatic valve", "4v210", "5/2 valve", "airtac", "24v"],
    equivalents: ["Festo VUVS-L20-M52-AD-G14-F8", "SMC SY5120-5LZD-02"],
    supplierName: "Central Pneumatic & Hydraulics",
    zone: "Central Ave",
    distanceKm: 9.4,
    etaMinutes: 28,
    stockQty: 9,
    priceInr: 980,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "DSNU-25-50-P-A",
    name: "Festo Round Pneumatic Cylinder 25mm Bore x 50mm Stroke",
    brand: "Festo",
    category: "Pneumatics & Hydraulics",
    subcategory: "Cylinders",
    specs: "Double-acting, ISO 6432, G1/8 ports, elastic cushioning, magnetic",
    keywords: ["cylinder", "pneumatic cylinder", "festo", "dsnu", "25x50", "air cylinder"],
    equivalents: ["SMC CM2B25-50Z", "Airtac MI25X50S"],
    supplierName: "Central Pneumatic & Hydraulics",
    zone: "Central Ave",
    distanceKm: 9.4,
    etaMinutes: 27,
    stockQty: 5,
    priceInr: 3150,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "PU-08X5.5-20M",
    name: "Janatics 8mm OD Blue PU Pneumatic Tubing (20m Coil)",
    brand: "Janatics",
    category: "Pneumatics & Hydraulics",
    subcategory: "Tubing & Hoses",
    specs: "8mm OD x 5.5mm ID polyurethane air pipe, 10 bar max working",
    keywords: ["pu tube", "tubing", "air pipe", "8mm", "hose", "janatics", "pneumatic"],
    equivalents: ["Festo PUN-8X1.25-BL", "SMC TU0805B-20"],
    supplierName: "Central Pneumatic & Hydraulics",
    zone: "Central Ave",
    distanceKm: 9.4,
    etaMinutes: 26,
    stockQty: 15,
    priceInr: 780,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "HYD-R2AT-12-2M",
    name: "Parker 1/2\" SAE 100R2AT Hydraulic Hose Assembly (2m)",
    brand: "Parker",
    category: "Pneumatics & Hydraulics",
    subcategory: "Tubing & Hoses",
    specs: "2-wire braided steel, 275 bar WP, 1/2\" BSP female swivel ends",
    keywords: ["hydraulic hose", "hose", "r2at", "parker", "high pressure hose"],
    equivalents: ["Gates M2T-08", "Polyhose R2-08"],
    supplierName: "Central Pneumatic & Hydraulics",
    zone: "Central Ave",
    distanceKm: 9.4,
    etaMinutes: 29,
    stockQty: 6,
    priceInr: 1650,
    sourceType: "SEED_VERIFIED",
  },

  // 7. Belts, Chains & Gears (includes original B-54)
  {
    partCode: "B-54",
    name: "Fenner Classical Wrapped V-Belt B-Section 54\"",
    brand: "Fenner",
    category: "Belts, Chains & Gears",
    subcategory: "V-Belts",
    specs: "17mm top width x 11mm thick, 54 inch inside length, oil/heat resistant",
    keywords: ["vee belt", "v-belt", "vbelt", "b54", "b-54", "fenner", "drive belt"],
    equivalents: ["Gates B54", "Pix B54", "Optibelt VB B54"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 38,
    stockQty: 18,
    priceInr: 360,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "RS50-1-CL",
    name: "Diamond 08B / RS50 Simplex Roller Chain Connecting Link (Pack of 5)",
    brand: "Diamond",
    category: "Belts, Chains & Gears",
    subcategory: "Chains & Links",
    specs: "15.875mm pitch (5/8\"), spring-clip master link, heat-treated pins",
    keywords: ["chain link", "roller chain", "master link", "rs50", "08b", "diamond"],
    equivalents: ["Tsubaki RS50-CL", "Rolon 08B-CL"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 25,
    priceInr: 220,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "HTD-5M-750-15",
    name: "Gates HTD 5M Synchronous Timing Belt 750mm x 15mm",
    brand: "Gates",
    category: "Belts, Chains & Gears",
    subcategory: "Timing Belts",
    specs: "150 teeth, 5mm pitch, fiberglass tensile cord, neoprene body",
    keywords: ["timing belt", "htd", "5m", "750", "gates", "synchronous belt"],
    equivalents: ["Optibelt OMEGA 750-5M-15", "Fenner 750-5M-15"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 36,
    stockQty: 7,
    priceInr: 640,
    sourceType: "SEED_VERIFIED",
  },

  // 8. Machinery & Equipment
  {
    partCode: "ACP-400P-COOL",
    name: "Kirloskar 40W Machine Tool Coolant Immersion Pump",
    brand: "Kirloskar",
    category: "Machinery & Equipment",
    subcategory: "Coolant Pumps",
    specs: "415V 3-Phase, 40 LPM @ 3m head, 130mm immersion depth, 3/8\" BSP",
    keywords: ["coolant pump", "lathe pump", "cnc pump", "kirloskar", "machinery"],
    equivalents: ["Rajendra KP-40", "Grundfos MTR-1"],
    supplierName: "MIHAN Electro-Spares Hub",
    zone: "MIHAN SEZ",
    distanceKm: 13.2,
    etaMinutes: 25,
    stockQty: 3,
    priceInr: 3450,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "FLEX-CPL-L095",
    name: "Lovejoy L-095 Jaw Coupling with NBR Spider (25mm Bore)",
    brand: "Lovejoy",
    category: "Machinery & Equipment",
    subcategory: "Couplings",
    specs: "3-piece cast iron jaw coupling + nitrile elastomer spider, 25mm keyway",
    keywords: ["coupling", "jaw coupling", "spider", "l095", "lovejoy", "shaft coupling"],
    equivalents: ["Fenner HRC 95", "Rathi L-095"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 13,
    stockQty: 8,
    priceInr: 580,
    sourceType: "SEED_VERIFIED",
  },

  // 9. Tools & Consumables
  {
    partCode: "CNMG-120408-PM",
    name: "Sandvik Coromant CNMG 120408 Carbide Lathe Inserts (Box of 10)",
    brand: "Sandvik",
    category: "Tools & Consumables",
    subcategory: "Cutting Inserts",
    specs: "GC4325 CVD coated grade for steel turning, 0.8mm nose radius",
    keywords: ["lathe insert", "carbide insert", "cnmg", "sandvik", "cnc tool"],
    equivalents: ["Korloy CNMG120408-HM", "Widialoy CNMG 120408"],
    supplierName: "Butibori Industrial Hardware",
    zone: "Butibori MIDC",
    distanceKm: 21.5,
    etaMinutes: 35,
    stockQty: 6,
    priceInr: 2850,
    sourceType: "SEED_VERIFIED",
  },
  {
    partCode: "LGMT2-400G",
    name: "SKF LGMT 2 Industrial Lithium Complex Bearing Grease (400g)",
    brand: "SKF",
    category: "Tools & Consumables",
    subcategory: "Lubricants",
    specs: "NLGI 2 mineral oil lithium soap grease, -30°C to +120°C cartridge",
    keywords: ["grease", "bearing grease", "skf", "lgmt2", "lubricant", "consumable"],
    equivalents: ["Shell Gadus S2 V100", "Mobilux EP 2"],
    supplierName: "Vidarbha Bearings & Mill Stores",
    zone: "Hingna MIDC",
    distanceKm: 1.8,
    etaMinutes: 12,
    stockQty: 19,
    priceInr: 390,
    sourceType: "SEED_VERIFIED",
  },
];

export async function ensureSeededDatabase() {
  const [partCount, supplierCount, dispatchCount] = await Promise.all([
    SparePart.countDocuments(),
    Supplier.countDocuments(),
    Dispatch.countDocuments(),
  ]);

  if (supplierCount === 0) {
    await Supplier.insertMany(SEED_SUPPLIERS);
  }

  // Ensure all ~32 categorized parts are present (handles both fresh DB and upgrading old 6-part DB)
  if (partCount === 0) {
    await SparePart.insertMany(SEED_SPARE_PARTS);
  } else if (partCount < 15) {
    for (const seed of SEED_SPARE_PARTS) {
      const existing = await SparePart.findOne({ partCode: seed.partCode });
      if (existing) {
        existing.category = seed.category;
        existing.subcategory = seed.subcategory;
        existing.brand = seed.brand;
        existing.keywords = seed.keywords;
        await existing.save();
      } else {
        await SparePart.create(seed);
      }
    }
  }

  const parts = await SparePart.find({}).lean();

  if (dispatchCount === 0 && parts.length > 0) {
    const now = Date.now();
    const buyers = [
      "Apex Packaging • Hingna MIDC",
      "Vidarbha Steel Rolling • Hingna MIDC",
      "Deccan Polymers • Butibori MIDC",
      "Orange City Pharma • MIHAN SEZ",
    ];
    const historical: Array<Omit<IDispatch, "_id">> = [];
    for (let i = 0; i < 12; i++) {
      const part = parts[i % parts.length];
      const created = new Date(now - (i + 1) * 4 * 60 * 60 * 1000);
      const qty = (i % 3) + 1;
      const status: DispatchStatus =
        i === 0 ? "in_transit" : i === 1 ? "locked" : "delivered";
      historical.push({
        partId: String(part._id),
        partNumber: part.partCode,
        partName: part.name,
        buyer: buyers[i % buyers.length],
        supplier: part.supplierName,
        zone: part.zone,
        qty,
        unitPrice: part.priceInr,
        totalPrice: part.priceInr * qty,
        etaMinutes: part.etaMinutes,
        otp: `OTP-${1400 + i * 37}`,
        status,
        createdAt: created,
        deliveredAt:
          status === "delivered"
            ? new Date(created.getTime() + part.etaMinutes * 60 * 1000)
            : null,
      });
    }
    await Dispatch.insertMany(historical);
  }
}
