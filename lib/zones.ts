export const NAGPUR_ZONES = [
  "Hingna MIDC",
  "Butibori MIDC",
  "MIHAN SEZ",
  "Central Ave",
] as const;

export type NagpurZone = (typeof NAGPUR_ZONES)[number];

const ZONE_LOGISTICS: Record<string, { distanceKm: number; etaMinutes: number }> = {
  "Hingna MIDC": { distanceKm: 2.2, etaMinutes: 14 },
  "MIHAN SEZ": { distanceKm: 13.4, etaMinutes: 25 },
  "Central Ave": { distanceKm: 9.5, etaMinutes: 27 },
  "Butibori MIDC": { distanceKm: 21.8, etaMinutes: 38 },
};

/**
 * Estimates road distance and hyperlocal courier ETA from a Nagpur industrial zone
 * to the buyer's plant in Hingna MIDC.
 */
export function getZoneLogistics(zone: string): {
  distanceKm: number;
  etaMinutes: number;
} {
  return ZONE_LOGISTICS[zone] ?? { distanceKm: 8.5, etaMinutes: 25 };
}
