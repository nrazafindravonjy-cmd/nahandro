import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "./i18n";

interface Store {
  lang: Lang; setLang: (l: Lang) => void;
  have: string[]; toggleHave: (id: string) => void; clearHave: () => void;
  favorites: string[]; toggleFavorite: (slug: string) => void;
}
const Ctx = createContext<Store | null>(null);
const KEY = "nahandro.v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr");
  const [have, setHave] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (raw) {
        const s = JSON.parse(raw);
        if (s.lang === "fr" || s.lang === "en") setLang(s.lang);
        if (Array.isArray(s.have)) setHave(s.have);
        if (Array.isArray(s.favorites)) setFavorites(s.favorites);
      }
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ lang, have, favorites }));
  }, [loaded, lang, have, favorites]);

  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  return (
    <Ctx.Provider value={{
      lang, setLang,
      have, toggleHave: (id) => setHave((h) => toggle(h, id)), clearHave: () => setHave([]),
      favorites, toggleFavorite: (slug) => setFavorites((f) => toggle(f, slug)),
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

// Basics every kitchen has: always counted as available when matching recipes.
export const STAPLES = new Set(["water", "salt", "black_pepper", "vegetable_oil"]);
export const hasIng = (have: string[], id: string) => STAPLES.has(id) || have.includes(id);
