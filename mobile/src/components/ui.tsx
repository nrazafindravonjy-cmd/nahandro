import { Link } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COURSE_LABELS, type Recipe } from "../data";
import { useStore } from "../store";
import { C, F, R } from "../theme";
import { T } from "../i18n";
import { formatMinutes, totalMinutes } from "../../../src/data/time";
import { dishEmoji, plateColor } from "../visuals";

export function Plate({ recipe, size }: { recipe: Recipe; size: number }) {
  return (
    <View style={[s.plateOuter, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[s.plateInner, { width: size * 0.8, height: size * 0.8, borderRadius: size * 0.4, backgroundColor: plateColor(recipe.slug) }]}>
        <Text style={{ fontSize: size * 0.38 }}>{dishEmoji(recipe)}</Text>
      </View>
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
        <Pressable key={l} onPress={() => setLang(l)} style={[s.langBtn, lang === l && { backgroundColor: C.forest }]}>
          <Text style={[s.langText, lang === l && { color: C.white }]}>{l.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Meta({ recipe, light }: { recipe: Recipe; light?: boolean }) {
  const { lang } = useStore();
  const t = T[lang];
  const color = light ? C.butter : C.muted;
  return (
    <View style={{ flexDirection: "row", gap: 12, flexWrap: "wrap" }}>
      <Text style={[s.meta, { color }]}>⏱ {formatMinutes(totalMinutes(recipe))}</Text>
      <Text style={[s.meta, { color }]}>👥 {recipe.servings}</Text>
      <Text style={[s.meta, { color }]}>{t.difficulty[recipe.difficulty]}</Text>
    </View>
  );
}

export function RecipeCard({ recipe, score, style }: { recipe: Recipe; score?: number; style?: ViewStyle }) {
  const { lang } = useStore();
  return (
    <Link href={{ pathname: "/recipe/[slug]", params: { slug: recipe.slug } }} asChild>
      <Pressable style={StyleSheet.flatten([s.card, style])}>
        <Plate recipe={recipe} size={84} />
        <Text style={s.cardCourse}>{COURSE_LABELS[recipe.course][lang]} · {recipe.cuisine}</Text>
        <Text style={s.cardTitle} numberOfLines={2}>{recipe.title[lang]}</Text>
        <Meta recipe={recipe} />
        {score !== undefined && score > 0 && (
          <Text style={[s.score, score < recipe.ingredients.length && { color: C.muted }]}>
            {score === recipe.ingredients.length ? T[lang].allHave : `${T[lang].missing} ${recipe.ingredients.length - score}`}
          </Text>
        )}
      </Pressable>
    </Link>
  );
}

export function FeaturedCard({ recipe }: { recipe: Recipe }) {
  const { lang } = useStore();
  return (
    <Link href={{ pathname: "/recipe/[slug]", params: { slug: recipe.slug } }} asChild>
      <Pressable style={s.featured}>
        <View style={s.featuredPlate}><Plate recipe={recipe} size={150} /></View>
        <View style={s.featuredBody}>
          <Text style={s.featuredTitle} numberOfLines={2}>{recipe.title[lang]}</Text>
          <Text style={s.featuredDesc} numberOfLines={3}>{recipe.description[lang]}</Text>
        </View>
        <View style={s.arrow}><Text style={{ color: C.white, fontSize: 20 }}>→</Text></View>
      </Pressable>
    </Link>
  );
}

type Tab = "home" | "pantry" | "favorites";
export function BottomBar({ active }: { active: Tab }) {
  const insets = useSafeAreaInsets();
  const { lang, have, favorites } = useStore();
  const t = T[lang];
  const items: { key: Tab; href: "/" | "/pantry" | "/favorites"; icon: string; label: string; badge?: number }[] = [
    { key: "home", href: "/", icon: "🍽", label: t.recipes },
    { key: "pantry", href: "/pantry", icon: "🧺", label: t.pantry, badge: have.length },
    { key: "favorites", href: "/favorites", icon: "♥", label: t.favorites, badge: favorites.length },
  ];
  return (
    <View style={[s.barWrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={s.bar}>
        {items.map((it) => (
          <Link key={it.key} href={it.href} replace asChild>
            <Pressable accessibilityRole="tab" accessibilityLabel={it.label} accessibilityState={{ selected: active === it.key }} style={StyleSheet.flatten([s.barItem, active === it.key ? s.barItemActive : null])}>
              <Text style={{ fontSize: 16, color: active === it.key ? C.forest : C.butter }}>{it.icon}</Text>
              {active === it.key && <Text style={s.barLabel}>{it.label}</Text>}
              {!!it.badge && active !== it.key && <View style={s.badge}><Text style={s.badgeText}>{it.badge}</Text></View>}
            </Pressable>
          </Link>
        ))}
      </View>
    </View>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: C.cream }}>{children}</View>;
}

const s = StyleSheet.create({
  plateOuter: { backgroundColor: C.white, alignItems: "center", justifyContent: "center", shadowColor: C.forest, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  plateInner: { alignItems: "center", justifyContent: "center" },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: R.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  chipActive: { backgroundColor: C.forest, borderColor: C.forest },
  chipText: { fontFamily: F.medium, color: C.forest, fontSize: 14 },
  lang: { flexDirection: "row", backgroundColor: C.butter, borderRadius: R.pill, padding: 3 },
  langBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: R.pill },
  langText: { fontFamily: F.bold, fontSize: 12, color: C.forest },
  meta: { fontFamily: F.medium, fontSize: 12 },
  card: { backgroundColor: C.white, borderRadius: R.md, padding: 14, gap: 6, borderWidth: 1, borderColor: C.line },
  cardCourse: { fontFamily: F.medium, fontSize: 11, color: C.leaf, marginTop: 6 },
  cardTitle: { fontFamily: F.display, fontSize: 17, color: C.ink, lineHeight: 21 },
  score: { fontFamily: F.bold, fontSize: 12, color: C.leaf },
  featured: { width: 230, marginTop: 70, backgroundColor: C.white, borderRadius: R.lg, paddingTop: 92, paddingHorizontal: 18, paddingBottom: 18, borderWidth: 1, borderColor: C.line },
  featuredPlate: { position: "absolute", top: -70, alignSelf: "center" },
  featuredBody: { gap: 6, minHeight: 112 },
  featuredTitle: { fontFamily: F.display, fontSize: 22, color: C.ink, lineHeight: 26 },
  featuredDesc: { fontFamily: F.regular, fontSize: 13, color: C.muted, lineHeight: 18 },
  arrow: { position: "absolute", right: 0, bottom: 0, width: 64, height: 50, backgroundColor: C.forest, borderTopLeftRadius: R.md, borderBottomRightRadius: R.lg, alignItems: "center", justifyContent: "center" },
  barWrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 8 },
  bar: { flexDirection: "row", justifyContent: "space-between", backgroundColor: C.forest, borderRadius: R.pill, padding: 6 },
  barItem: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 18, paddingVertical: 12, borderRadius: R.pill },
  barItemActive: { backgroundColor: C.sun },
  barLabel: { fontFamily: F.bold, color: C.forest, fontSize: 14 },
  badge: { position: "absolute", top: 4, right: 6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.sun, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeText: { fontFamily: F.bold, fontSize: 10, color: C.forest },
});
