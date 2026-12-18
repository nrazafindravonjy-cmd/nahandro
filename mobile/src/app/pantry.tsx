import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, Chip, RecipeCard, Screen } from "../components/ui";
import { CATEGORY_LABELS, INGREDIENTS, RECIPES, type Category } from "../data";
import { T } from "../i18n";
import { hasIng, useStore } from "../store";
import { C, F, R } from "../theme";
import { ingredientEmoji } from "../visuals";

const normalize = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function Pantry() {
  const insets = useSafeAreaInsets();
  const { lang, have, toggleHave, clearHave } = useStore();
  const t = T[lang];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const query = normalize(q);

  const groups = (Object.keys(CATEGORY_LABELS) as Category[]).filter((c) => cat === "all" || c === cat).map((c) => ({
    c, items: INGREDIENTS.filter((i) => i.category === c && (!query || normalize(`${i.fr} ${i.en} ${i.mg ?? ""}`).includes(query))),
  })).filter((g) => g.items.length);

  const best = useMemo(() => RECIPES
    .map((r) => ({ r, score: r.ingredients.filter((i) => hasIng(have, i.id)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => (a.r.ingredients.length - a.score) - (b.r.ingredients.length - b.score) || b.score - a.score)
    .slice(0, 10), [have]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 130 }} keyboardShouldPersistTaps="handled">
        <View style={st.head}>
          <Text style={st.title}>{t.pantry}</Text>
          {have.length > 0 && <Pressable onPress={clearHave}><Text style={st.clear}>{t.clear} ({have.length})</Text></Pressable>}
        </View>
        <Text style={st.hint}>{t.pantryHint}</Text>
        <TextInput value={q} onChangeText={setQ} placeholder={t.pantrySearch} placeholderTextColor={C.muted} style={st.search} />

        {have.length === 0 && <Text style={st.empty}>{t.noMatch}</Text>}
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
                const on = have.includes(i.id);
                return (
                  <Pressable key={i.id} onPress={() => toggleHave(i.id)} style={[st.tile, on && st.tileOn]} accessibilityState={{ selected: on }}>
                    <Text style={{ fontSize: 24 }}>{ingredientEmoji(i.id)}</Text>
                    <Text style={[st.tileText, on && { color: C.white }]} numberOfLines={2}>{i[lang]}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        {have.length > 0 && (
          <Pressable onPress={() => router.replace("/")} style={st.cta}><Text style={st.ctaText}>{t.seeRecipes} →</Text></Pressable>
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
  search: { marginHorizontal: 20, marginTop: 16, paddingHorizontal: 18, paddingVertical: 12, borderRadius: R.pill, backgroundColor: C.glass, borderWidth: 1, borderColor: C.glassLine, fontFamily: F.regular, fontSize: 15, color: C.ink },
  section: { fontFamily: F.display, fontSize: 22, color: C.ink, marginTop: 24, marginBottom: 10, marginLeft: 20 },
  group: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: C.leaf, marginLeft: 20, marginBottom: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 20 },
  tile: { width: "23%", aspectRatio: 0.9, borderRadius: R.md, backgroundColor: C.glass, borderWidth: 1, borderColor: C.glassLine, alignItems: "center", justifyContent: "center", padding: 6, gap: 4 },
  tileOn: { backgroundColor: C.forest, borderColor: C.forest },
  tileText: { fontFamily: F.medium, fontSize: 11, color: C.ink, textAlign: "center" },
  empty: { fontFamily: F.regular, color: C.leaf, fontSize: 14, marginHorizontal: 20, marginTop: 16, padding: 14, borderRadius: R.md, backgroundColor: C.glassStrong },
  cta: { margin: 20, backgroundColor: C.sun, borderRadius: R.pill, paddingVertical: 16, alignItems: "center" },
  ctaText: { fontFamily: F.bold, color: C.forest, fontSize: 16 },
});
