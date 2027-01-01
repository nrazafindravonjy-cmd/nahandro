import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang } from "./i18n";
import { INGREDIENT_MAP, RECIPE_MAP } from "./data";

interface Store {
  lang: Lang; setLang: (l: Lang) => void;
  have: string[]; haveSet: Set<string>; toggleHave: (id: string) => void; clearHave: () => void;
  favorites: string[]; toggleFavorite: (slug: string) => void;
}
const Ctx = createContext<Store | null>(null);
// Language lives in its own context so that recipe cards only re-render when it changes.
const LangCtx = createContext<Lang>("fr");
const KEY = "nahandro.v1";

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr");
  const [have, setHave] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        // A corrupted save must never crash the app: ignore it and start fresh.
        const s = JSON.parse(raw);
        if (s?.lang === "fr" || s?.lang === "en") setLang(s.lang);
        // Drop ids that no longer exist (renamed or removed recipes), so badges and counts stay right.
        if (isStrings(s?.have)) setHave(s.have.filter((id: string) => INGREDIENT_MAP.has(id)));
        if (isStrings(s?.favorites)) setFavorites(s.favorites.filter((slug: string) => RECIPE_MAP.has(slug)));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ lang, have, favorites })).catch(() => {});
  }, [loaded, lang, have, favorites]);

  const toggleHave = useCallback((id: string) => setHave((h) => toggle(h, id)), []);
  const clearHave = useCallback(() => setHave([]), []);
  const toggleFavorite = useCallback((slug: string) => setFavorites((f) => toggle(f, slug)), []);
  const haveSet = useMemo(() => new Set(have), [have]);
  const value = useMemo(
    () => ({ lang, setLang, have, haveSet, toggleHave, clearHave, favorites, toggleFavorite }),
    [lang, have, haveSet, toggleHave, clearHave, favorites, toggleFavorite],
  );
  return (
    <LangCtx.Provider value={lang}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </LangCtx.Provider>
  );
}

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
export const useLang = () => useContext(LangCtx);

// Basics every kitchen has: always counted as available when matching recipes.
export const STAPLES = new Set(["water", "salt", "black_pepper", "vegetable_oil"]);
export const hasIng = (have: Set<string>, id: string) => STAPLES.has(id) || have.has(id);

/** How a recipe matches the basket. `picked` only counts ingredients the user ticked, so a recipe
 *  is never suggested just because it uses water, salt, pepper or oil. */
export function matchRecipe(r: { ingredients: { id: string }[] }, have: Set<string>) {
  let owned = 0, picked = 0;
  for (const i of r.ingredients) {
    if (have.has(i.id)) { owned++; picked++; } else if (STAPLES.has(i.id)) owned++;
  }
  return { owned, picked, missing: r.ingredients.length - owned };
}
