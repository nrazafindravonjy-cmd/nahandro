import { router } from "expo-router";
import { memo, useCallback, useDeferredValue, useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, Chip, RecipeCard, Screen } from "../components/ui";
import { CATEGORY_LABELS, indexText, INGREDIENTS, RECIPES, searchScore, type Category } from "../data";
import { T } from "../i18n";
import { hasIng, matchRecipe, useStore } from "../store";
import { C, F, R } from "../theme";
import { ingredientEmoji } from "../visuals";

const ING_INDEX = new Map(INGREDIENTS.map((i) => [i.id, indexText(`${i.fr} ${i.en} ${i.mg ?? ""}`)]));

// Memoised: ticking one ingredient re-renders that tile only, not the ~200 others.
const Tile = memo(function Tile({ id, label, on, w, onToggle }: { id: string; label: string; on: boolean; w: number; onToggle: (id: string) => void }) {
  return (
    <Pressable onPress={() => onToggle(id)} style={[st.tile, { width: w, height: Math.round(w / 0.9) }, on && st.tileOn]} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label}>
      <Text style={{ fontSize: 24 }}>{ingredientEmoji(id)}</Text>
      <Text style={[st.tileText, on && { color: C.white }]} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
});

export default function Pantry() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // 3 columns on narrow phones so that ingredient names never break mid-word.
  const cols = width < 400 ? 3 : 4;
  const tileW = Math.floor((Math.min(width, 600) - 40 - 8 * (cols - 1)) / cols);
  const { lang, have, haveSet, toggleHave, clearHave } = useStore();
  const t = T[lang];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const dq = useDeferredValue(q);
  // Ticking an ingredient clears the search so the next one can be typed straight away.
  const onToggle = useCallback((id: string) => { toggleHave(id); setQ(""); }, [toggleHave]);
  // Clearing the whole pantry is destructive, so it asks first.
  const confirmClear = () =>
    Platform.OS === "web"
      ? clearHave()
      : Alert.alert(t.clearTitle, undefined, [{ text: t.cancel, style: "cancel" }, { text: t.clear, style: "destructive", onPress: clearHave }]);

  const groups = useMemo(() => (Object.keys(CATEGORY_LABELS) as Category[]).filter((c) => cat === "all" || c === cat).map((c) => ({
    c, items: dq.trim()
      ? INGREDIENTS.map((i) => ({ i, s: i.category === c ? searchScore(dq, ING_INDEX.get(i.id)!) : 0 })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.i)
      : INGREDIENTS.filter((i) => i.category === c),
  })).filter((g) => g.items.length), [cat, dq]);

  const best = useMemo(() => RECIPES
    .map((r) => ({ r, m: matchRecipe(r, haveSet) }))
    .filter((x) => x.m.picked > 0)
    .sort((a, b) => a.m.missing - b.m.missing || b.m.picked - a.m.picked)
    .map(({ r, m }) => ({ r, score: m.owned }))
    .slice(0, 10), [haveSet]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 130 }} keyboardShouldPersistTaps="handled">
        <View style={st.head}>
          <Text style={st.title}>{t.pantry}</Text>
          {have.length > 0 && <Pressable onPress={confirmClear} hitSlop={10} accessibilityRole="button"><Text style={st.clear}>{t.clear} ({have.length})</Text></Pressable>}
        </View>
        <Text style={st.hint}>{t.pantryHint}</Text>
        <TextInput value={q} onChangeText={setQ} placeholder={t.pantrySearch} placeholderTextColor={C.muted} style={st.search} underlineColorAndroid="transparent" />

        {have.length === 0 && <Text style={st.empty}>{t.noMatch}</Text>}
        {have.length > 0 && best.length === 0 && <Text style={st.empty}>{t.noneForBasket}</Text>}
        {best.length > 0 && (
          <>
            <Text style={st.section}>{t.seeRecipes}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>
              {best.map(({ r, score }) => <RecipeCard key={r.slug} recipe={r} score={score} style={{ width: 180 }} />)}
            </ScrollView>
          </>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingTop: 24 }}>
          <Chip label={t.all} active={cat === "all"} onPress={() => setCat("all")} />
          {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => <Chip key={c} label={CATEGORY_LABELS[c][lang]} active={cat === c} onPress={() => setCat(c)} />)}
        </ScrollView>
        {groups.map(({ c, items }) => (
          <View key={c} style={{ marginTop: 20 }}>
            <Text style={st.group}>{CATEGORY_LABELS[c][lang]}</Text>
            <View style={st.grid}>
              {items.map((i) => {
                return <Tile key={i.id} id={i.id} label={i[lang]} on={haveSet.has(i.id)} w={tileW} onToggle={onToggle} />;
              })}
            </View>
          </View>
        ))}
        {have.length > 0 && (
          <Pressable onPress={() => router.dismissTo("/")} style={st.cta}><Text style={st.ctaText}>{t.seeRecipes}</Text></Pressable>
        )}
      </ScrollView>
      <BottomBar active="pantry" />
    </Screen>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20 },
  title: { fontFamily: F.display, fontSize: 32, color: C.forest },
  clear: { fontFamily: F.semibold, color: "#B2462F", fontSize: 14 },
  hint: { fontFamily: F.regular, color: C.muted, fontSize: 14, paddingHorizontal: 20, marginTop: 4 },
  search: { marginHorizontal: 20, marginTop: 16, paddingHorizontal: 18, paddingVertical: 12, borderRadius: R.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, fontFamily: F.regular, fontSize: 15, color: C.ink },
  section: { fontFamily: F.display, fontSize: 22, color: C.ink, marginTop: 24, marginBottom: 10, marginLeft: 20 },
  group: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: C.leaf, marginLeft: 20, marginBottom: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 20 },
  tile: { borderRadius: R.md, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", padding: 6, gap: 4 },
  tileOn: { backgroundColor: C.forest, borderColor: C.forest },
  tileText: { fontFamily: F.medium, fontSize: 12, lineHeight: 15, color: C.ink, textAlign: "center" },
  empty: { fontFamily: F.regular, color: C.leaf, fontSize: 14, marginHorizontal: 20, marginTop: 16, padding: 14, borderRadius: R.md, backgroundColor: C.sage },
  cta: { margin: 20, backgroundColor: C.sun, borderRadius: R.pill, paddingVertical: 16, alignItems: "center" },
  ctaText: { fontFamily: F.bold, color: C.forest, fontSize: 16 },
});
