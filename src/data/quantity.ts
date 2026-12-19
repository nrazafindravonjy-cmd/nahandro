// Structured quantities, parsed from the French quantity text of each recipe ingredient.
// The text stays the source shown to people; this gives the app numbers it can add up, scale
// and later price.

export const UNITS = [
  "g", "ml", "piece", "clove", "tbsp", "tsp", "pinch", "bunch", "sprig", "stick", "cm",
  "slice", "ear", "fillet", "head", "handful", "leaf", "stem", "sachet", "can", "pot", "baguette",
] as const;
export type Unit = (typeof UNITS)[number];

export type Amount =
  | { kind: "exact"; value: number; unit: Unit }
  // "selon goût", "généreusement": a seasoning adjusted by the cook.
  | { kind: "taste" }
  // "pour friture", "pour servir", "quelques brins": needed, but no fixed amount.
  | { kind: "asNeeded" };

const FRACTIONS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
const NUM = String.raw`(\d+\/\d+|\d+(?:[.,]\d+)?|[½¼¾⅓⅔])`;

function toNumber(s: string): number {
  if (s in FRACTIONS) return FRACTIONS[s];
  if (s.includes("/")) { const [a, b] = s.split("/").map(Number); return a / b; }
  return Number(s.replace(",", "."));
}

// Ordered: longer words first so that "c. à soupe" wins over a bare number.
const UNIT_WORDS: [RegExp, Unit, number?][] = [
  [/^kg(?!\p{L})/u, "g", 1000], [/^g(?!\p{L})/u, "g"], [/^l(?!\p{L})/u, "ml", 1000], [/^ml(?!\p{L})/u, "ml"], [/^cl(?!\p{L})/u, "ml", 10],
  [/^c\. à soupe(?!\p{L})/u, "tbsp"], [/^c\. à café(?!\p{L})/u, "tsp"],
  [/^gousses?(?!\p{L})/u, "clove"], [/^pincées?(?!\p{L})/u, "pinch"], [/^(petites? |grosses? )?bottes?(?!\p{L})/u, "bunch"],
  [/^brins?(?!\p{L})/u, "sprig"], [/^bâtons?(?!\p{L})/u, "stick"], [/^cm(?!\p{L})/u, "cm"], [/^morceaux? de (\d+) cm(?!\p{L})/u, "cm"],
  [/^tranches?(?!\p{L})/u, "slice"], [/^épis?(?!\p{L})/u, "ear"], [/^filets?(?!\p{L})/u, "fillet"], [/^têtes?(?!\p{L})/u, "head"],
  [/^poignées?(?!\p{L})/u, "handful"], [/^feuilles?(?!\p{L})/u, "leaf"], [/^tiges?(?!\p{L})/u, "stem"], [/^sachets?(?!\p{L})/u, "sachet"],
  [/^boîtes?(?!\p{L})/u, "can"], [/^pots?(?!\p{L})/u, "pot"], [/^baguettes?(?!\p{L})/u, "baguette"], [/^morceaux?(?!\p{L})/u, "piece"],
];

const TASTE = /^(selon goût|généreusement|gros sel)/;
const AS_NEEDED = /^(pour |selon besoin|quelques )/;

export function parseQuantity(text: string): Amount | null {
  const t = text.trim().toLowerCase();
  if (TASTE.test(t)) return { kind: "taste" };
  if (AS_NEEDED.test(t)) return { kind: "asNeeded" };

  const m = t.match(new RegExp(`^${NUM}(?:\\s*(?:à|-)\\s*${NUM})?\\s*(.*)$`));
  if (!m) return null;
  // A range such as "2 à 3" counts as its middle.
  const value = m[2] ? (toNumber(m[1]) + toNumber(m[2])) / 2 : toNumber(m[1]);
  const rest = m[3];

  // A weight in brackets, e.g. "1 sachet (11 g)" or "4 tranches (1,2 kg)", is the most useful figure.
  const weight = rest.match(/\((\d+(?:[.,]\d+)?)\s*(kg|g)\)/);
  if (weight) {
    const w = toNumber(weight[1]) * (weight[2] === "kg" ? 1000 : 1);
    // "2 pavés de 150 g" style weights are per piece; bracketed ones are totals.
    return { kind: "exact", value: round(w), unit: "g" };
  }
  const each = rest.match(/de (\d+(?:[.,]\d+)?)\s*(kg|g)(?!\p{L})/u);
  if (each) return { kind: "exact", value: round(value * toNumber(each[1]) * (each[2] === "kg" ? 1000 : 1)), unit: "g" };

  for (const [re, unit, factor] of UNIT_WORDS) {
    const u = rest.match(re);
    if (!u) continue;
    // "1 morceau de 3 cm" means 3 cm of the ingredient.
    if (unit === "cm" && u[1]) return { kind: "exact", value: round(value * Number(u[1])), unit };
    return { kind: "exact", value: round(value * (factor ?? 1)), unit };
  }
  // A bare number ("3", "2 bien mûres", "4 escalopes") counts pieces.
  return { kind: "exact", value: round(value), unit: "piece" };
}

const round = (n: number) => Math.round(n * 100) / 100;
