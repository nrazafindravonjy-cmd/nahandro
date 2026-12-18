import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import type { ReactNode } from "react";
import { ImageBackground, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COURSE_LABELS, type Recipe } from "../data";
import { useStore } from "../store";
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
  const items: { key: Tab; href: "/" | "/pantry" | "/favorites"; icon: "home" | "basket" | "heart"; label: string; badge?: number }[] = [
    { key: "home", href: "/", icon: "home", label: t.recipes },
    { key: "pantry", href: "/pantry", icon: "basket", label: t.pantry, badge: have.length },
    { key: "favorites", href: "/favorites", icon: "heart", label: t.favorites, badge: favorites.length },
  ];
  return (
    <View style={[s.barWrap, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {items.map((it) => {
        const on = active === it.key;
        return (
          <Link key={it.key} href={it.href} replace asChild>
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

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ImageBackground source={require("../../assets/bg.jpg")} resizeMode="cover" style={{ flex: 1, backgroundColor: C.sun }}>
      {children}
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: insets.top, backgroundColor: C.glassStrong }} />
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  plateOuter: { backgroundColor: C.glassStrong, alignItems: "center", justifyContent: "center", shadowColor: C.forest, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  side: { position: "absolute", backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#F7F3DC", elevation: 3, shadowColor: "#24452F", shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  plateInner: { alignItems: "center", justifyContent: "center" },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: R.pill, backgroundColor: C.glass, borderWidth: 1, borderColor: C.glassLine },
  chipActive: { backgroundColor: C.forest, borderColor: C.forest },
  chipText: { fontFamily: F.medium, color: C.forest, fontSize: 14 },
  lang: { flexDirection: "row", backgroundColor: C.glass, borderWidth: 1, borderColor: C.glassLine, borderRadius: R.pill, padding: 3 },
  langBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: R.pill },
  langText: { fontFamily: F.bold, fontSize: 12, color: C.forest },
  meta: { fontFamily: F.medium, fontSize: 12 },
  card: { backgroundColor: C.glass, borderRadius: R.md, padding: 14, gap: 6, borderWidth: 1, borderColor: C.glassLine },
  cardCourse: { fontFamily: F.medium, fontSize: 11, color: C.leaf, marginTop: 6 },
  cardTitle: { fontFamily: F.display, fontSize: 17, color: C.ink, lineHeight: 21 },
  score: { fontFamily: F.bold, fontSize: 12, color: C.leaf },
  featured: { width: 230, marginTop: 70, backgroundColor: C.glass, borderRadius: R.lg, paddingTop: 92, paddingHorizontal: 18, paddingBottom: 18, borderWidth: 1, borderColor: C.glassLine },
  featuredPlate: { position: "absolute", top: -70, alignSelf: "center" },
  featuredBody: { gap: 6, minHeight: 112 },
  featuredTitle: { fontFamily: F.display, fontSize: 22, color: C.ink, lineHeight: 26 },
  featuredDesc: { fontFamily: F.regular, fontSize: 13, color: C.muted, lineHeight: 18 },
  arrow: { position: "absolute", right: 0, bottom: 0, width: 64, height: 50, backgroundColor: C.forest, borderTopLeftRadius: R.md, borderBottomRightRadius: R.lg, alignItems: "center", justifyContent: "center" },
  barWrap: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", justifyContent: "space-around", backgroundColor: C.glassSolid, borderTopWidth: 1, borderTopColor: C.glassLine, paddingTop: 10 },
  barItem: { width: 64, height: 40, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: 0, right: 10, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.sun, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: C.white },
  badgeText: { fontFamily: F.bold, fontSize: 10, color: C.forest },
});
