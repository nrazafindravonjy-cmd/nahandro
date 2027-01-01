// Data checks for the recipe list: run with `npm run check:data`. Exits non-zero on any problem.
import { RECIPES } from "../src/data/recipes";
import { INGREDIENT_MAP, INGREDIENTS } from "../src/data/ingredients";
import { PRICES } from "../src/data/prices";
import { lineCost } from "../src/data/cost";
import { untranslatedCuisine } from "../src/data/cuisine";
import { DETAILED_STEPS } from "../src/data/steps";

const problems: string[] = [];
const expect = (ok: boolean, message: string) => { if (!ok) problems.push(message); };
const slugs = new Set<string>();

for (const r of RECIPES) {
  expect(!slugs.has(r.slug), `duplicate slug ${r.slug}`);
  slugs.add(r.slug);
  for (const l of ["fr", "en"] as const) {
    expect(!!r.title[l]?.trim(), `${r.slug}: missing title (${l})`);
    expect(!!r.description[l]?.trim(), `${r.slug}: missing description (${l})`);
  }
  expect((DETAILED_STEPS[r.slug]?.length ?? 0) >= 6, `${r.slug}: fewer than 6 detailed steps`);
  expect(r.steps.length > 0 && r.ingredients.length > 0, `${r.slug}: no steps or ingredients`);
  expect(r.servings > 0 && r.prepMinutes >= 0 && r.cookMinutes >= 0, `${r.slug}: invalid numbers`);
  r.steps.forEach((s, k) => {
    expect(!!s.fr.trim() && !!s.en.trim(), `${r.slug}: empty step ${k + 1}`);
    if (s.timerMinutes !== undefined) expect(s.timerMinutes > 0, `${r.slug}: bad timer on step ${k + 1}`);
  });
  for (const i of r.ingredients) {
    expect(INGREDIENT_MAP.has(i.id), `${r.slug}: unknown ingredient ${i.id}`);
    expect(!!i.amount, `${r.slug}: quantity not understood "${i.quantity.fr}"`);
    if (i.amount?.kind === "exact") expect(i.amount.value > 0 && Number.isFinite(i.amount.value), `${r.slug}: bad amount "${i.quantity.fr}"`);
  }
}

for (const i of INGREDIENTS) expect(!!PRICES[i.id], `no price for ingredient ${i.id}`);
for (const id of Object.keys(PRICES)) expect(INGREDIENT_MAP.has(id), `price for unknown ingredient ${id}`);
for (const r of RECIPES) for (const i of r.ingredients)
  if (i.amount?.kind === "exact") expect(lineCost(i.id, i.amount, i.quantity.fr) != null, `${r.slug}: no purchase conversion for ${i.id} (${i.quantity.fr})`);

for (const r of RECIPES) expect(untranslatedCuisine(r.cuisine).length === 0, `${r.slug}: cuisine "${r.cuisine}" has no English label`);

for (const slug of Object.keys(DETAILED_STEPS)) expect(slugs.has(slug), `detailed steps for unknown recipe ${slug}`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${RECIPES.length} recipes OK`);
