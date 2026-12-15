/**
 * Normalizes a part code or search query by lowercasing and stripping hyphens,
 * spaces, underscores, and dots so "6205 2rs", "6205-2RS", and "6205_2rs" match.
 */
export function normalizeToken(input: string): string {
  return input.toLowerCase().replace(/[\s\-_.]+/g, "");
}

const SYNONYM_GROUPS: string[][] = [
  ["nut bolt", "nutbolt", "fastener", "fasteners", "bolt", "hex bolt", "screw"],
  ["proximity", "inductive sensor", "proximity sensor", "pnp sensor", "npn sensor"],
  ["contactor", "relay", "magnetic switch", "starter"],
  ["vee belt", "vbelt", "v-belt", "v belt", "drive belt"],
  ["bearing", "ball bearing", "roller bearing", "bushing"],
  ["solenoid", "pneumatic valve", "5/2 valve", "air valve"],
  ["vfd", "variable frequency drive", "ac drive", "inverter"],
  ["circlip", "snap ring", "retaining ring"],
  ["anchor", "anchor bolt", "wedge anchor", "expansion bolt"],
  ["hose", "hydraulic hose", "pu tube", "tubing", "pneumatic pipe"],
];

/**
 * Expands a search query into normalized tokens plus matching domain synonyms.
 */
export function expandSearchTerms(rawQuery: string): {
  rawLower: string;
  normalizedFull: string;
  terms: string[];
} {
  const rawLower = rawQuery.trim().toLowerCase();
  const normalizedFull = normalizeToken(rawLower);
  const baseWords = rawLower
    .split(/[\s,;/]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);

  const expanded = new Set<string>(baseWords);
  if (normalizedFull) expanded.add(normalizedFull);

  for (const group of SYNONYM_GROUPS) {
    const hitsGroup = group.some(
      (phrase) => rawLower.includes(phrase) || normalizedFull.includes(normalizeToken(phrase))
    );
    if (hitsGroup) {
      for (const phrase of group) {
        expanded.add(phrase);
        expanded.add(normalizeToken(phrase));
      }
    }
  }

  return {
    rawLower,
    normalizedFull,
    terms: Array.from(expanded),
  };
}
