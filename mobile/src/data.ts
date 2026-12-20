// Shared with the web app: the recipes and the Malagasy ingredient list live in ../../src/data.
import type { Recipe } from "../../src/lib/types";
export type { Recipe };
import { RECIPES } from "../../src/data/recipes";
export { RECIPES };
export const RECIPE_MAP = new Map(RECIPES.map((r) => [r.slug, r]));
export { INGREDIENTS, INGREDIENT_MAP, CATEGORY_LABELS } from "../../src/data/ingredients";
export type { Category, Ingredient } from "../../src/data/ingredients";

export const COURSES = ["starter", "main", "side", "dessert", "snack", "breakfast", "drink"] as const;
export type Course = (typeof COURSES)[number];
export const COURSE_LABELS: Record<Course, { fr: string; en: string }> = {
  starter: { fr: "Entrées", en: "Starters" },
  main: { fr: "Plats", en: "Mains" },
  side: { fr: "Accompagnements", en: "Sides" },
  dessert: { fr: "Desserts", en: "Desserts" },
  snack: { fr: "En-cas", en: "Snacks" },
  breakfast: { fr: "Petit-déj", en: "Breakfast" },
  drink: { fr: "Boissons", en: "Drinks" },
};

export { cuisineLabel } from "../../src/data/cuisine";
export { indexText, searchScore, type SearchIndex } from "../../src/data/search";
export { recipeCost, formatAr } from "../../src/data/cost";
export { planBudget, minimumBudget } from "../../src/data/budget";
export type { PriceUnit } from "../../src/data/prices";
