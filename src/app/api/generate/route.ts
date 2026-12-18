import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { INGREDIENTS, INGREDIENT_MAP } from "@/data/ingredients";
import { COURSES, RecipeSchema } from "@/lib/types";

export const maxDuration = 300;

const client = new Anthropic();

const SYSTEM = `You are a professional chef and recipe developer creating recipes for home cooks in Madagascar.

Hard constraint: every ingredient must come from the allowed list below (by id). Never mention any other ingredient anywhere in the recipe, including in the steps, tips or notes. Salt, water and oil are in the list; use them by id when needed. If a classic dish needs something unavailable, adapt it with a local substitute and say so in the description.

Quality bar:
- Recipes can come from any culture (Malagasy, Indian, Chinese, French, Italian, Thai, Mexican, Middle Eastern, African...) as long as the allowed-ingredient rule holds.
- Recipes must be tested-quality: realistic metric quantities, correct ratios, accurate times and temperatures, and steps in a logical order that a beginner can follow.
- Each step does one thing, says what to look for ("until golden", "until the sauce coats a spoon"), and carries timerMinutes when it involves waiting.
- Write natural French and natural English (not literal translations). Use French cooking units in the French text (c. à soupe, c. à café).
- Keep cooking methods practical for a Malagasy kitchen (charcoal stove or gas, pot, pan; an oven is optional).

Allowed ingredients (id: French / English):
${INGREDIENTS.map((i) => `${i.id}: ${i.fr} / ${i.en}`).join("\n")}`;

const Body = z.object({
  request: z.string().max(500).default(""),
  course: z.enum(COURSES).optional(),
  have: z.array(z.string()).max(60).default([]),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "invalid_request" }, { status: 400 });
  const { request, course, have } = parsed.data;
  const haveNames = have.filter((id) => INGREDIENT_MAP.has(id));

  const prompt = [
    "Create one recipe.",
    course ? `Course: ${course}.` : "",
    request ? `The cook asks for: ${request}` : "Surprise the cook with something delicious.",
    haveNames.length ? `Build the recipe mainly around these ingredients the cook already has: ${haveNames.join(", ")}. You may add common pantry items from the allowed list.` : "",
  ].filter(Boolean).join("\n");

  try {
    const response = await client.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "high", format: zodOutputFormat(RecipeSchema) },
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return Response.json({ error: "generation_failed" }, { status: 502 });
    }
    const recipe = response.parsed_output;
    // Double check: every ingredient must be in the whitelist.
    if (recipe.ingredients.some((ing) => !INGREDIENT_MAP.has(ing.id))) {
      return Response.json({ error: "invalid_ingredient" }, { status: 502 });
    }
    return Response.json({ recipe: { ...recipe, slug: `ai-${Date.now()}`, source: "ai" } });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return Response.json({ error: "rate_limited" }, { status: 429 });
    if (error instanceof Anthropic.AuthenticationError) return Response.json({ error: "missing_api_key" }, { status: 500 });
    if (error instanceof Anthropic.APIError) return Response.json({ error: "api_error" }, { status: 502 });
    throw error;
  }
}
