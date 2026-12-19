import { z } from "zod";
import type { Amount } from "@/data/quantity";
import { INGREDIENT_IDS } from "@/data/ingredients";

export const COURSES = ["starter", "main", "side", "dessert", "snack", "breakfast", "drink"] as const;
export const COURSE_LABELS: Record<(typeof COURSES)[number], { fr: string; en: string }> = {
  starter: { fr: "Entrée", en: "Starter" },
  main: { fr: "Plat", en: "Main" },
  side: { fr: "Accompagnement", en: "Side" },
  dessert: { fr: "Dessert", en: "Dessert" },
  snack: { fr: "En-cas", en: "Snack" },
  breakfast: { fr: "Petit-déjeuner", en: "Breakfast" },
  drink: { fr: "Boisson", en: "Drink" },
};

const Bi = z.object({ fr: z.string(), en: z.string() });

export const RecipeSchema = z.object({
  title: Bi,
  description: Bi,
  cuisine: z.string().describe("Culinary origin, e.g. Malagasy, Indian, French, Thai, Mexican"),
  course: z.enum(COURSES),
  servings: z.number().int(),
  prepMinutes: z.number().int(),
  cookMinutes: z.number().int(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  ingredients: z.array(z.object({
    id: z.enum(INGREDIENT_IDS),
    quantity: Bi.describe("Metric quantity in each language, e.g. {fr: \"2 c. à soupe\", en: \"2 tbsp\"}"),
    note: Bi.optional(),
  })),
  steps: z.array(z.object({ fr: z.string(), en: z.string(), timerMinutes: z.number().int().optional() })),
  tips: Bi.optional(),
});

type RecipeBase = z.infer<typeof RecipeSchema>;
export type Recipe = Omit<RecipeBase, "ingredients"> & {
  slug: string;
  // `amount` is filled in from the quantity text when the recipe list is assembled.
  ingredients: (RecipeBase["ingredients"][number] & { amount?: Amount | null })[];
};
