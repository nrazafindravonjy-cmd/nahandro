import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, router } from "expo-router";
import { memo, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COURSE_LABELS, cuisineLabel, type Recipe } from "../data";
import { useLang, useStore } from "../store";
import { C, F, R } from "../theme";
import { T } from "../i18n";
import { formatMinutes, totalMinutes } from "../../../src/data/time";
import { recipeLook } from "../visuals";

export function Plate({ recipe, size }: { recipe: Recipe; size: number }) {
  const look = recipeLook(recipe);
  const d = size * 0.36;
  return (
    <View style={[s.plateOuter, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[s.plateInner, { width: size * 0.8, height: size * 0.8, borderRadius: size * 0.4, backgroundColor: look.bg }]}>
        <Text style={{ fontSize: size * 0.38 }}>{look.main}</Text>
      </View>
      {look.side && (
        <View style={[s.side, { width: d, height: d, borderRadius: d / 2, right: -size * 0.02, bottom: size * 0.02 }]}>
          <Text style={{ fontSize: d * 0.55 }}>{look.side}</Text>
        </View>
      )}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]} accessibilityRole="button" accessibilityState={{ selected: active }}>
      <Text style={[s.chipText, active && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

export function LangToggle() {
  const { lang, setLang } = useStore();
  return (
    <View style={s.lang}>
      {(["fr", "en"] as const).map((l) => (
        <Pressable key={l} onPress={() => setLang(l)} hitSlop={6} accessibilityRole="button" accessibilityState={{ selected: lang === l }} style={[s.langBtn, lang === l && { backgroundColor: C.forest }]}>
          <Text style={[s.langText, lang === l && { color: C.white }]}>{l.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Meta({ recipe, light }: { recipe: Recipe; light?: boolean }) {
  const lang = useLang();
  const t = T[lang];
  const color = light ? C.butter : C.muted;
  return (
    <View style={{ flexDirection: "row", columnGap: 10, rowGap: 2, flexWrap: "wrap" }}>
      <Text style={[s.meta, { color }]}>⏱ {formatMinutes(totalMinutes(recipe))}</Text>
      <Text style={[s.meta, { color }]}>👥 {recipe.servings}</Text>
      <Text style={[s.meta, { color }]}>{t.difficulty[recipe.difficulty]}</Text>
    </View>
  );
}

export const RecipeCard = memo(function RecipeCard({ recipe, score, style }: { recipe: Recipe; score?: number; style?: ViewStyle }) {
  const lang = useLang();
  return (
    <Link href={{ pathname: "/recipe/[slug]", params: { slug: recipe.slug } }} asChild>
      <Pressable style={StyleSheet.flatten([s.card, style])}>
        <Plate recipe={recipe} size={84} />
        <Text style={s.cardCourse} numberOfLines={1}>{COURSE_LABELS[recipe.course][lang]} · {cuisineLabel(recipe.cuisine, lang)}</Text>
        <Text style={s.cardTitle} numberOfLines={2}>{recipe.title[lang]}</Text>
        <View style={s.cardMeta}>
          <Text style={s.meta} numberOfLines={1}>⏱ {formatMinutes(totalMinutes(recipe))}</Text>
          <Text style={s.meta} numberOfLines={1}>{T[lang].difficulty[recipe.difficulty]}</Text>
        </View>
        {score !== undefined && score > 0 && (
          <Text style={[s.score, score < recipe.ingredients.length && { color: C.muted }]}>
            {score === recipe.ingredients.length ? T[lang].allHave : `${T[lang].missing} ${recipe.ingredients.length - score}`}
          </Text>
        )}
      </Pressable>
    </Link>
  );
});

export function FeaturedCard({ recipe, width }: { recipe: Recipe; width: number }) {
  const lang = useLang();
  return (
    <Link href={{ pathname: "/recipe/[slug]", params: { slug: recipe.slug } }} asChild>
      <Pressable style={StyleSheet.flatten([s.featured, { width }])}>
        <View style={s.featuredPlate}><Plate recipe={recipe} size={150} /></View>
        <View style={s.featuredBody}>
          <Text style={[s.featuredTitle, { textAlign: "center" }]} numberOfLines={2}>{recipe.title[lang]}</Text>
          <Text style={[s.featuredDesc, { textAlign: "center" }]} numberOfLines={2}>{recipe.description[lang]}</Text>
        </View>
        <View style={s.featuredBtn}><Text style={s.featuredBtnText}>{T[lang].see}</Text></View>
      </Pressable>
    </Link>
  );
}

type Tab = "home" | "pantry" | "budget" | "favorites";
export const useBarHeight = () => 50 + Math.max(useSafeAreaInsets().bottom, 8);

export function BottomBar({ active }: { active?: Tab }) {
  const insets = useSafeAreaInsets();
  const { lang, have, favorites } = useStore();
  const t = T[lang];
  const items: { key: Tab; href: "/" | "/pantry" | "/budget" | "/favorites"; icon: "home" | "basket" | "wallet" | "heart"; label: string; badge?: number }[] = [
    { key: "home", href: "/", icon: "home", label: t.recipes },
    { key: "pantry", href: "/pantry", icon: "basket", label: t.pantry, badge: have.length },
    { key: "budget", href: "/budget", icon: "wallet", label: t.budget },
    { key: "favorites", href: "/favorites", icon: "heart", label: t.favorites, badge: favorites.length },
  ];
  return (
    <View style={[s.barWrap, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {items.map((it) => {
        const on = active === it.key;
        return (
          // dismissTo returns to the tab if it is already in the stack instead of piling up copies of it.
          <Link key={it.key} href={it.href} dismissTo asChild disabled={on}>
            <Pressable accessibilityRole="tab" accessibilityLabel={it.label} accessibilityState={{ selected: on }} hitSlop={8} style={s.barItem}>
              <Ionicons name={on ? it.icon : (`${it.icon}-outline` as const)} size={27} color={C.forest} />
              {!!it.badge && !on && <View style={s.badge}><Text style={s.badgeText}>{it.badge > 99 ? "99+" : it.badge}</Text></View>}
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

export function NotFound() {
  const t = T[useLang()];
  return (
    <Screen>
      <View style={s.nf}>
        <Text style={s.nfText}>{t.notFound}</Text>
        <Pressable onPress={() => router.dismissTo("/")} style={s.nfBtn} accessibilityRole="button"><Text style={s.nfBtnText}>{t.recipes}</Text></Pressable>
      </View>
      <BottomBar />
    </Screen>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      {children}
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: insets.top, backgroundColor: C.cream }} />
    </View>
  );
}

const s = StyleSheet.create({
  nf: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 40 },
  nfText: { fontFamily: F.semibold, fontSize: 16, color: C.ink, textAlign: "center" },
  nfBtn: { height: 52, paddingHorizontal: 28, borderRadius: R.pill, backgroundColor: C.forest, alignItems: "center", justifyContent: "center" },
  nfBtnText: { fontFamily: F.bold, fontSize: 15, color: C.white },
  plateOuter: { backgroundColor: C.white, alignItems: "center", justifyContent: "center", shadowColor: C.forest, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  side: { position: "absolute", backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#F7F3DC", elevation: 3, shadowColor: "#24452F", shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  plateInner: { alignItems: "center", justifyContent: "center" },
  chip: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: R.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  chipActive: { backgroundColor: C.forest, borderColor: C.forest },
  chipText: { fontFamily: F.medium, color: C.forest, fontSize: 14 },
  lang: { flexDirection: "row", backgroundColor: C.butter, borderRadius: R.pill, padding: 3 },
  langBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: R.pill },
  langText: { fontFamily: F.bold, fontSize: 12, color: C.forest },
  meta: { fontFamily: F.medium, fontSize: 12, color: C.muted },
  card: { backgroundColor: C.white, borderRadius: R.md, padding: 14, gap: 6, borderWidth: 1, borderColor: C.line },
  cardCourse: { fontFamily: F.medium, fontSize: 11, color: C.leaf, marginTop: 6 },
  cardTitle: { fontFamily: F.display, fontSize: 17, color: C.ink, lineHeight: 21, height: 42 },
  cardMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  score: { fontFamily: F.bold, fontSize: 12, color: C.leaf, marginTop: "auto" },
  featured: { width: 230, marginTop: 70, backgroundColor: C.white, borderRadius: R.lg, paddingTop: 92, paddingHorizontal: 18, paddingBottom: 18, borderWidth: 1, borderColor: C.line },
  featuredPlate: { position: "absolute", top: -70, alignSelf: "center" },
  featuredBody: { gap: 6, minHeight: 94, alignItems: "center" },
  featuredBtn: { marginTop: 14, height: 48, borderRadius: R.pill, backgroundColor: C.forest, alignItems: "center", justifyContent: "center" },
  featuredBtnText: { fontFamily: F.bold, fontSize: 15, color: C.white },
  featuredTitle: { fontFamily: F.display, fontSize: 22, color: C.ink, lineHeight: 26 },
  featuredDesc: { fontFamily: F.regular, fontSize: 13, color: C.muted, lineHeight: 18 },
  barWrap: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", justifyContent: "space-around", backgroundColor: C.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, paddingTop: 10 },
  barItem: { width: 64, height: 40, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: 0, right: 10, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.sun, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: C.white },
  badgeText: { fontFamily: F.bold, fontSize: 10, color: C.forest },
});
