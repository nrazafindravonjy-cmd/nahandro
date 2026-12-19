// Turns a recipe quantity into a purchase quantity and an indicative cost in ariary.
// Conversions are kitchen averages (typical Malagasy market sizes); they give an order of
// magnitude, not an exact receipt.
import type { Amount, Unit } from "./quantity";
import { PRICES, type Price } from "./prices";

// Average weight in grams of one piece, as bought on the market.
const PIECE_G: Record<string, number> = {
  apple: 150, banana: 120, beetroot: 200, bell_pepper: 150, black_pepper: 0.1, cabbage: 1000, carrot: 100,
  cassava: 500, chayote: 300, chicken: 1300, chili: 5, chinese_cabbage: 800, clove: 0.1, crab: 300,
  cucumber: 300, dried_fish: 50, eggplant: 250, green_papaya: 800, guava: 100, leek: 200, lemon: 80,
  lime: 50, lobster: 500, onion: 120, orange: 180, passion_fruit: 50, peach: 150, pear: 170, persimmon: 200,
  plantain: 250, plum: 60, pork: 200, potato: 150, sausage: 80, sweet_potato: 300, tilapia: 350,
  tomato: 100, tomato_tree: 80, zebu_beef: 200, zucchini: 250, corn: 300, garlic: 40, bread: 30,
  duck: 200, fish: 150, mango: 300, coconut: 400, baking_powder: 10, gelatin: 10,
};
// Grams per spoon for powders and dense ingredients; liquids use 15 / 5 ml.
const TBSP_G = 12, TSP_G = 4, PINCH_G = 0.4;
// Fixed-weight units, in grams (or ml).
const UNIT_G: Partial<Record<Unit, number>> = {
  g: 1, ml: 1, tbsp: TBSP_G, tsp: TSP_G, pinch: PINCH_G, clove: 5, cm: 5, stick: 3, sprig: 2, leaf: 1,
  stem: 20, handful: 30, sachet: 10, can: 400, pot: 150, baguette: 250, bunch: 250,
};
// Share of a market bunch.
const BUNCH_SHARE: Partial<Record<Unit, number>> = {
  bunch: 1, handful: 0.25, sprig: 0.05, leaf: 0.02, stem: 0.1, piece: 0.1, tbsp: 0.05, tsp: 0.02,
};
const BUNCH_G = 250;
const PIECE_UNITS: Unit[] = ["piece", "head", "ear", "fillet", "slice"];

// The French text sometimes names a cut, which weighs far less than the whole animal.
const CUT_G: [RegExp, number][] = [[/cuisses?/, 250], [/blancs?/, 200], [/ailes?/, 100]];
const pieceWeight = (id: string, text = "") => {
  for (const [re, g] of CUT_G) if (re.test(text)) return g;
  const g = PIECE_G[id] ?? 150;
  return /\bpetite?s?\b/.test(text) ? g * 0.6 : /\bgrosse?s?\b/.test(text) ? g * 1.4 : g;
};

/** Quantity expressed in the unit the ingredient is priced in, or null if it cannot be converted. */
export function toPurchase(id: string, a: Amount, text = "", price: Price = PRICES[id]): number | null {
  if (!price || a.kind !== "exact") return null;
  const { value, unit } = a;
  const pieceG = pieceWeight(id, text);
  // Vanilla is bought by the pod ("gousse"), and a sachet of yeast/baking powder is one piece.
  if (price.per === "piece") {
    if (PIECE_UNITS.includes(unit) || unit === "clove" || unit === "sachet") return value * pieceWeight(id, text) / (PIECE_G[id] ?? 150);
    if (unit === "pinch") return value * 0.01;
    const g = UNIT_G[unit];
    return g == null ? null : (value * g) / pieceG;
  }
  if (price.per === "bunch") {
    if (unit === "g") return value / BUNCH_G;
    return BUNCH_SHARE[unit] != null ? value * BUNCH_SHARE[unit]! : null;
  }
  // kg or l: go through grams (liquids: 1 ml ≈ 1 g, close enough for a budget).
  let g: number | undefined;
  if (PIECE_UNITS.includes(unit)) g = unit === "head" ? (id === "garlic" ? 40 : 1000) : pieceG;
  else if (price.per === "l" && (unit === "tbsp" || unit === "tsp")) g = unit === "tbsp" ? 15 : 5;
  else g = UNIT_G[unit];
  return g == null ? null : (value * g) / 1000;
}

/** Indicative cost in ariary of one ingredient line, or null (to taste, as needed, unknown). */
export function lineCost(id: string, a: Amount | null | undefined, text = ""): number | null {
  if (!a) return null;
  const q = toPurchase(id, a, text);
  return q == null ? null : q * PRICES[id].ar;
}

export interface RecipeCost { total: number; perServing: number; priced: number; lines: number }

/** Total for the recipe as written; lines without a fixed amount (salt, frying oil) are left out. */
export function recipeCost(r: { servings: number; ingredients: { id: string; amount?: Amount | null; quantity?: { fr: string } }[] }): RecipeCost {
  let total = 0, priced = 0;
  for (const i of r.ingredients) {
    const c = lineCost(i.id, i.amount, i.quantity?.fr);
    if (c != null) { total += c; priced++; }
  }
  return { total, perServing: total / Math.max(1, r.servings), priced, lines: r.ingredients.length };
}

/** Rounds to a readable market price: nearest 100 Ar (nearest 50 under 1 000). */
export const roundAr = (n: number) => (n < 1000 ? Math.round(n / 50) * 50 : Math.round(n / 100) * 100);
export const formatAr = (n: number) => `${roundAr(n).toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ")} Ar`;
