// Budget shopping simulator: picks a menu that fits a budget, then builds the shopping list.
import type { Recipe } from "../lib/types";
import { recipeCost, toPurchase } from "./cost";
import { INGREDIENT_MAP } from "./ingredients";
import { PRICES, type PriceUnit } from "./prices";

export interface BudgetInput {
  budget: number; // ariary
  people: number;
  meals: number;
  rice: boolean; // add a portion of rice per person and meal, as most Malagasy meals have
  have: (id: string) => boolean; // ingredients already at home are not bought
  seed?: number; // changes the menu for the same inputs
}
export interface ShoppingItem { id: string; qty: number; per: PriceUnit; cost: number }
export interface BudgetPlan {
  menu: { recipe: Recipe; cost: number }[];
  items: ShoppingItem[];
  owned: string[];
  total: number;
  fits: boolean;
}

export const RICE_G_PER_PERSON = 150; // raw rice for one plate

// A dish that already has its starch (rice, pasta, bread, cassava...) gets no extra rice.
export const needsRice = (r: Recipe) =>
  !r.ingredients.some((i) => { const c = INGREDIENT_MAP.get(i.id)?.category; return c === "cereal" || c === "tuber"; });

// Small deterministic PRNG so "another menu" is reproducible.
// mulberry32: consecutive seeds (1, 2, 3...) give unrelated sequences, so "another menu" really changes.
function rng(seed: number) {
  let s = (seed * 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

// What the shop actually sells: whole pieces and bunches, kilos and litres by 50 g / 50 ml.
const buyable = (q: number, per: PriceUnit) =>
  per === "piece" || per === "bunch" ? Math.max(1, Math.ceil(q - 0.05)) : Math.max(0.05, Math.ceil(q * 20 - 0.01) / 20);

function shoppingList(menu: { recipe: Recipe; factor: number }[], input: BudgetInput) {
  const need = new Map<string, number>();
  const owned = new Set<string>();
  const add = (id: string, q: number) => need.set(id, (need.get(id) ?? 0) + q);
  for (const { recipe, factor } of menu)
    for (const i of recipe.ingredients) {
      if (input.have(i.id)) { owned.add(i.id); continue; }
      const q = i.amount ? toPurchase(i.id, i.amount, i.quantity.fr) : null;
      if (q != null && PRICES[i.id].ar > 0) add(i.id, q * factor);
    }
  const riceMeals = input.rice ? menu.filter((m) => needsRice(m.recipe)).length : 0;
  if (riceMeals) {
    if (input.have("rice")) owned.add("rice");
    else add("rice", (RICE_G_PER_PERSON * input.people * riceMeals) / 1000);
  }
  const items: ShoppingItem[] = [...need].map(([id, q]) => {
    const { ar, per } = PRICES[id];
    const qty = buyable(q, per);
    return { id, qty, per, cost: qty * ar };
  }).sort((a, b) => b.cost - a.cost);
  return { items, owned: [...owned], total: items.reduce((s, i) => s + i.cost, 0) };
}

export function planBudget(recipes: Recipe[], input: BudgetInput): BudgetPlan {
  const mains = recipes.filter((r) => r.course === "main");
  const rand = rng(input.seed ?? 1);
  // Cost of each main for the household, counting only what must be bought.
  const priced = mains.map((r) => {
    const factor = input.people / Math.max(1, r.servings);
    const buy = { ...r, ingredients: r.ingredients.filter((i) => !input.have(i.id)) };
    const rice = input.rice && !input.have("rice") && needsRice(r) ? (RICE_G_PER_PERSON / 1000) * input.people * PRICES.rice.ar : 0;
    return { recipe: r, factor, cost: recipeCost(buy).total * factor + rice };
  });

  // Rounding up to whole pieces adds a little; tighten the per-meal cap until the list fits.
  for (let squeeze = 1; squeeze > 0.3; squeeze -= 0.08) {
    const used = new Set<string>();
    const menu: { recipe: Recipe; factor: number; cost: number }[] = [];
    let left = input.budget * squeeze;
    let lastCuisine = "";
    for (let m = input.meals; m > 0; m--) {
      const cap = left / m;
      const fit = priced.filter((p) => !used.has(p.recipe.slug) && p.cost <= cap);
      if (!fit.length) break;
      // Prefer the dishes that use the budget well (top of what fits), vary the cuisine.
      fit.sort((a, b) => b.cost - a.cost);
      const pool = fit.slice(0, 12);
      const varied = pool.filter((p) => p.recipe.cuisine !== lastCuisine);
      const pick = (varied.length ? varied : pool)[Math.floor(rand() * Math.min(6, (varied.length ? varied : pool).length))];
      used.add(pick.recipe.slug);
      lastCuisine = pick.recipe.cuisine;
      menu.push(pick);
      left -= pick.cost;
    }
    const list = shoppingList(menu, input);
    const plan: BudgetPlan = {
      menu: menu.map(({ recipe, cost }) => ({ recipe, cost })),
      ...list,
      fits: menu.length === input.meals && list.total <= input.budget,
    };
    if (plan.fits) return plan;
  }
  // Tight budget: the cheapest dishes, which often share ingredients and so cost less together.
  const cheapest = [...priced].sort((a, b) => a.cost - b.cost).slice(0, input.meals);
  const list = shoppingList(cheapest, input);
  const plan: BudgetPlan = { menu: cheapest.map(({ recipe, cost }) => ({ recipe, cost })), ...list, fits: list.total <= input.budget };
  return plan;
}

/** Real cost of the cheapest menu for these settings, to tell the user what is realistic. */
export function minimumBudget(recipes: Recipe[], input: Omit<BudgetInput, "budget" | "seed">) {
  return planBudget(recipes, { ...input, budget: 0 }).total;
}
