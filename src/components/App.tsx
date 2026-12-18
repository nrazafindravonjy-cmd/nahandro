"use client";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_LABELS, INGREDIENTS, INGREDIENT_MAP, type Category } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { COURSES, COURSE_LABELS, type Recipe } from "@/lib/types";

type Lang = "fr" | "en";
type Course = (typeof COURSES)[number];

const T = {
  fr: { tagline: "Cuisinez le monde avec les produits de Madagascar", recipes: "Recettes", generate: "Créer avec l'IA", all: "Tout", myIngredients: "Mes ingrédients", search: "Rechercher un ingrédient…", clear: "Effacer", match: "ingrédients disponibles", noRecipe: "Aucune recette ne correspond.", min: "min", servings: "pers.", ingredients: "Ingrédients", steps: "Étapes", tips: "Astuce", cook: "Mode cuisine", close: "Fermer", prev: "Précédent", next: "Suivant", step: "Étape", timer: "Minuteur", start: "Démarrer", stop: "Arrêter", done: "Terminé !", ask: "Que voulez-vous cuisiner ?", askPh: "ex. un dessert à la mangue sans four, un curry thaï au poisson…", useMine: "Utiliser mes ingrédients sélectionnés", course: "Type", any: "Peu importe", go: "Générer la recette", loading: "Le chef réfléchit… (jusqu'à une minute)", error: "La génération a échoué. Réessayez.", saved: "Mes recettes IA", ai: "IA", difficulty: { easy: "Facile", medium: "Moyen", hard: "Difficile" } },
  en: { tagline: "Cook the world with Madagascar's ingredients", recipes: "Recipes", generate: "Create with AI", all: "All", myIngredients: "My ingredients", search: "Search an ingredient…", clear: "Clear", match: "ingredients on hand", noRecipe: "No recipe matches.", min: "min", servings: "servings", ingredients: "Ingredients", steps: "Steps", tips: "Tip", cook: "Cooking mode", close: "Close", prev: "Previous", next: "Next", step: "Step", timer: "Timer", start: "Start", stop: "Stop", done: "Done!", ask: "What would you like to cook?", askPh: "e.g. a no-oven mango dessert, a Thai fish curry…", useMine: "Use my selected ingredients", course: "Course", any: "Any", go: "Generate recipe", loading: "The chef is thinking… (up to a minute)", error: "Generation failed. Please try again.", saved: "My AI recipes", ai: "AI", difficulty: { easy: "Easy", medium: "Medium", hard: "Hard" } },
};

export default function App() {
  const [lang, setLang] = useState<Lang>("fr");
  const [tab, setTab] = useState<"recipes" | "generate">("recipes");
  const [course, setCourse] = useState<Course | "all">("all");
  const [have, setHave] = useState<string[]>([]);
  const [aiRecipes, setAiRecipes] = useState<Recipe[]>([]);
  const [open, setOpen] = useState<Recipe | null>(null);
  const t = T[lang];

  useEffect(() => {
    const saved = localStorage.getItem("nahandro.ai");
    if (saved) setAiRecipes(JSON.parse(saved));
    const l = localStorage.getItem("nahandro.lang");
    if (l === "fr" || l === "en") setLang(l);
  }, []);
  useEffect(() => localStorage.setItem("nahandro.lang", lang), [lang]);

  const saveAi = (r: Recipe) => {
    const next = [r, ...aiRecipes].slice(0, 30);
    setAiRecipes(next);
    localStorage.setItem("nahandro.ai", JSON.stringify(next));
  };

  const list = useMemo(() => {
    const all = [...aiRecipes, ...RECIPES].filter((r) => course === "all" || r.course === course);
    if (!have.length) return all.map((r) => ({ r, score: 0 }));
    return all
      .map((r) => ({ r, score: r.ingredients.filter((i) => have.includes(i.id)).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [aiRecipes, course, have]);

  return (
    <div className="min-h-screen bg-amber-50 text-stone-800">
      <header className="bg-gradient-to-r from-emerald-700 to-red-700 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Nahandro</h1>
            <p className="text-sm opacity-90">{t.tagline}</p>
          </div>
          <div className="flex rounded-full bg-white/20 p-1 text-sm">
            {(["fr", "en"] as Lang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`rounded-full px-3 py-1 uppercase ${lang === l ? "bg-white text-emerald-800" : ""}`}>{l}</button>
            ))}
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-2 px-4">
          {(["recipes", "generate"] as const).map((k) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-t-lg px-4 py-2 font-medium ${tab === k ? "bg-amber-50 text-emerald-800" : "text-white/90 hover:bg-white/10"}`}>{k === "recipes" ? t.recipes : `✨ ${t.generate}`}</button>
          ))}
        </nav>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[300px_1fr]">
        <IngredientPicker lang={lang} have={have} setHave={setHave} />
        {tab === "recipes" ? (
          <section>
            <div className="mb-4 flex flex-wrap gap-2">
              {(["all", ...COURSES] as const).map((c) => (
                <button key={c} onClick={() => setCourse(c)} className={`rounded-full border px-3 py-1 text-sm ${course === c ? "border-emerald-700 bg-emerald-700 text-white" : "border-stone-300 bg-white hover:border-emerald-600"}`}>
                  {c === "all" ? t.all : COURSE_LABELS[c][lang]}
                </button>
              ))}
            </div>
            {list.length === 0 ? <p className="text-stone-500">{t.noRecipe}</p> : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {list.map(({ r, score }) => (
                  <button key={r.slug} onClick={() => setOpen(r)} className="flex flex-col rounded-xl border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="mb-2 flex items-center gap-2 text-xs">
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">{COURSE_LABELS[r.course][lang]}</span>
                      <span className="text-stone-500">{r.cuisine}</span>
                      {r.source === "ai" && <span className="rounded bg-purple-100 px-2 py-0.5 text-purple-800">{t.ai}</span>}
                    </div>
                    <h3 className="text-lg font-semibold">{r.title[lang]}</h3>
                    <p className="mt-1 line-clamp-3 flex-1 text-sm text-stone-600">{r.description[lang]}</p>
                    <div className="mt-3 flex gap-3 text-xs text-stone-500">
                      <span>⏱ {r.prepMinutes + r.cookMinutes} {t.min}</span>
                      <span>👥 {r.servings}</span>
                      <span>{t.difficulty[r.difficulty]}</span>
                    </div>
                    {have.length > 0 && <div className="mt-2 text-xs font-medium text-emerald-700">{score}/{r.ingredients.length} {t.match}</div>}
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <Generator lang={lang} have={have} onDone={(r) => { saveAi(r); setOpen(r); }} saved={aiRecipes} onOpen={setOpen} />
        )}
      </main>
      {open && <RecipeView recipe={open} lang={lang} have={have} onClose={() => setOpen(null)} />}
    </div>
  );
}

function IngredientPicker({ lang, have, setHave }: { lang: Lang; have: string[]; setHave: (v: string[]) => void }) {
  const t = T[lang];
  const [q, setQ] = useState("");
  const query = q.toLowerCase();
  const toggle = (id: string) => setHave(have.includes(id) ? have.filter((x) => x !== id) : [...have, id]);
  const groups = (Object.keys(CATEGORY_LABELS) as Category[]).map((c) => ({
    c, items: INGREDIENTS.filter((i) => i.category === c && (!query || i.fr.toLowerCase().includes(query) || i.en.toLowerCase().includes(query) || i.mg?.toLowerCase().includes(query))),
  })).filter((g) => g.items.length);
  return (
    <aside className="h-fit rounded-xl border border-stone-200 bg-white p-4 lg:sticky lg:top-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold">🧺 {t.myIngredients} {have.length > 0 && `(${have.length})`}</h2>
        {have.length > 0 && <button onClick={() => setHave([])} className="text-xs text-red-700 hover:underline">{t.clear}</button>}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className="mb-3 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-emerald-600" />
      <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
        {groups.map(({ c, items }) => (
          <div key={c}>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-stone-500">{CATEGORY_LABELS[c][lang]}</h3>
            <div className="flex flex-wrap gap-1.5">
              {items.map((i) => (
                <button key={i.id} onClick={() => toggle(i.id)} title={i.mg} className={`rounded-full border px-2 py-0.5 text-xs ${have.includes(i.id) ? "border-emerald-700 bg-emerald-700 text-white" : "border-stone-300 hover:border-emerald-600"}`}>{i[lang]}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

function Generator({ lang, have, onDone, saved, onOpen }: { lang: Lang; have: string[]; onDone: (r: Recipe) => void; saved: Recipe[]; onOpen: (r: Recipe) => void }) {
  const t = T[lang];
  const [request, setRequest] = useState("");
  const [course, setCourse] = useState<Course | "">("");
  const [useMine, setUseMine] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const run = async () => {
    setLoading(true); setError(false);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request, course: course || undefined, have: useMine ? have : [] }) });
      const data = await res.json();
      if (!res.ok || !data.recipe) throw new Error(data.error);
      onDone(data.recipe);
    } catch { setError(true); } finally { setLoading(false); }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <label className="mb-2 block font-semibold">{t.ask}</label>
        <textarea value={request} onChange={(e) => setRequest(e.target.value)} placeholder={t.askPh} rows={3} maxLength={500} className="w-full rounded-lg border border-stone-300 p-3 text-sm outline-emerald-600" />
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">{t.course}
            <select value={course} onChange={(e) => setCourse(e.target.value as Course | "")} className="rounded border border-stone-300 px-2 py-1">
              <option value="">{t.any}</option>
              {COURSES.map((c) => <option key={c} value={c}>{COURSE_LABELS[c][lang]}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={useMine} onChange={(e) => setUseMine(e.target.checked)} disabled={!have.length} />{t.useMine} ({have.length})</label>
        </div>
        <button onClick={run} disabled={loading} className="mt-4 rounded-lg bg-emerald-700 px-5 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-60">{loading ? t.loading : `✨ ${t.go}`}</button>
        {error && <p className="mt-2 text-sm text-red-700">{t.error}</p>}
      </div>
      {saved.length > 0 && (
        <div>
          <h2 className="mb-2 font-semibold">{t.saved}</h2>
          <ul className="space-y-2">
            {saved.map((r) => <li key={r.slug}><button onClick={() => onOpen(r)} className="text-emerald-800 hover:underline">{r.title[lang]}</button> <span className="text-xs text-stone-500">· {COURSE_LABELS[r.course][lang]} · {r.cuisine}</span></li>)}
          </ul>
        </div>
      )}
    </section>
  );
}

function RecipeView({ recipe: r, lang, have, onClose }: { recipe: Recipe; lang: Lang; have: string[]; onClose: () => void }) {
  const t = T[lang];
  const [cooking, setCooking] = useState(false);
  const [step, setStep] = useState(0);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" onClick={onClose}>
      <article className="my-8 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-emerald-700">{COURSE_LABELS[r.course][lang]} · {r.cuisine}</p>
            <h2 className="text-2xl font-bold">{r.title[lang]}</h2>
          </div>
          <button onClick={onClose} aria-label={t.close} className="text-2xl text-stone-400 hover:text-stone-700">×</button>
        </div>
        <p className="mt-2 text-stone-600">{r.description[lang]}</p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-stone-500">
          <span>⏱ {r.prepMinutes} + {r.cookMinutes} {t.min}</span><span>👥 {r.servings} {t.servings}</span><span>{t.difficulty[r.difficulty]}</span>
        </div>

        {cooking ? (
          <div className="mt-6 rounded-xl bg-amber-50 p-6">
            <p className="text-sm font-medium text-emerald-700">{t.step} {step + 1}/{r.steps.length}</p>
            <p className="mt-2 text-xl leading-relaxed">{r.steps[step][lang]}</p>
            {r.steps[step].timerMinutes && <Timer key={step} minutes={r.steps[step].timerMinutes!} lang={lang} />}
            <div className="mt-6 flex justify-between">
              <button disabled={step === 0} onClick={() => setStep(step - 1)} className="rounded-lg border px-4 py-2 disabled:opacity-40">{t.prev}</button>
              {step < r.steps.length - 1
                ? <button onClick={() => setStep(step + 1)} className="rounded-lg bg-emerald-700 px-4 py-2 text-white">{t.next}</button>
                : <button onClick={() => setCooking(false)} className="rounded-lg bg-emerald-700 px-4 py-2 text-white">{t.done}</button>}
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1.5fr]">
            <div>
              <h3 className="mb-2 font-semibold">{t.ingredients}</h3>
              <ul className="space-y-1 text-sm">
                {r.ingredients.map((ing, k) => {
                  const info = INGREDIENT_MAP.get(ing.id);
                  return (
                    <li key={k} className={have.includes(ing.id) ? "text-emerald-700" : ""}>
                      {have.includes(ing.id) ? "✓ " : "• "}<strong>{ing.quantity[lang]}</strong> {info?.[lang] ?? ing.id}
                      {ing.note?.[lang] && <span className="text-stone-500"> ({ing.note[lang]})</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-semibold">{t.steps}</h3>
              <ol className="list-decimal space-y-2 pl-5 text-sm">
                {r.steps.map((st, k) => <li key={k}>{st[lang]}{st.timerMinutes ? <span className="text-stone-500"> ({st.timerMinutes} {t.min})</span> : null}</li>)}
              </ol>
              {r.tips?.[lang] && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm">💡 <strong>{t.tips} :</strong> {r.tips[lang]}</p>}
            </div>
          </div>
        )}
        {!cooking && <button onClick={() => { setStep(0); setCooking(true); }} className="mt-6 w-full rounded-lg bg-red-700 py-3 font-semibold text-white hover:bg-red-800">👩‍🍳 {t.cook}</button>}
      </article>
    </div>
  );
}

function Timer({ minutes, lang }: { minutes: number; lang: Lang }) {
  const t = T[lang];
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => {
      if (s <= 1) { setRunning(false); try { navigator.vibrate?.(500); } catch {} return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [running]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <div className="mt-4 flex items-center gap-3">
      <span className={`font-mono text-3xl ${left === 0 ? "text-red-700" : ""}`}>{left === 0 ? t.done : `${mm}:${ss}`}</span>
      <button onClick={() => setRunning(!running)} className="rounded border border-emerald-700 px-3 py-1 text-sm text-emerald-800">⏲ {running ? t.stop : t.start}</button>
    </div>
  );
}
