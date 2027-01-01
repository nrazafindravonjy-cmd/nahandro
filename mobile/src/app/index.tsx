import { useDeferredValue, useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, Chip, FeaturedCard, LangToggle, RecipeCard, Screen } from "../components/ui";
import { COURSES, COURSE_LABELS, cuisineLabel, INGREDIENT_MAP, indexText, RECIPES, searchScore, type Course } from "../data";
import { T } from "../i18n";
import { matchRecipe, useStore } from "../store";
import { C, F, R } from "../theme";

// Built once: title, cuisine and course in both languages, then the ingredients (worth less).
const TITLE_INDEX = new Map(RECIPES.map((r) => [r.slug, indexText(`${r.title.fr} ${r.title.en} ${r.cuisine} ${cuisineLabel(r.cuisine, "en")} ${COURSE_LABELS[r.course].fr} ${COURSE_LABELS[r.course].en}`)]));
const ING_INDEX = new Map(RECIPES.map((r) => [r.slug, indexText(r.ingredients.map((i) => { const g = INGREDIENT_MAP.get(i.id); return g ? `${g.fr} ${g.en} ${g.mg ?? ""}` : ""; }).join(" "))]));
const recipeSearch = (slug: string, q: string) => {
  const title = searchScore(q, TITLE_INDEX.get(slug)!);
  return title ? 1000 + title : searchScore(q, ING_INDEX.get(slug)!);
};

// A different set of featured recipes each day.
function featuredToday() {
  const day = Math.floor(Date.now() / 86_400_000);
  return Array.from({ length: 6 }, (_, k) => RECIPES[(day * 7 + k * 53) % RECIPES.length]);
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { lang, haveSet } = useStore();
  const t = T[lang];
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState<Course | "all">("all");
  const featured = useMemo(featuredToday, []);
  // Typing stays fluid on slow phones: the list is recomputed with the latest text once React is idle.
  const q = useDeferredValue(query);

  const list = useMemo(() => {
    const searching = q.trim().length > 0;
    return RECIPES.filter((r) => course === "all" || r.course === course)
      .map((r) => ({ r, s: searching ? recipeSearch(r.slug, q) : 0, m: matchRecipe(r, haveSet) }))
      // A search looks through every recipe; without one, the basket picks the recipes it can make.
      .filter((x) => (searching ? x.s > 0 : !haveSet.size || x.m.picked > 0))
      .sort((a, b) => (searching ? b.s - a.s : haveSet.size ? a.m.missing - b.m.missing || b.m.picked - a.m.picked : 0))
      .map(({ r, m }) => ({ r, score: m.owned }));
  }, [q, course, haveSet]);
  // Fixed card width so an odd last card does not stretch across both columns.
  const cardStyle = useMemo(() => ({ width: (Math.min(width, 700) - 52) / 2 }), [width]);

  const header = (
    <View>
      <View style={[st.top, { paddingTop: insets.top + 12 }]}>
        <View style={st.logoRow}>
          <Text style={st.logo}>Nahandro</Text>
          {/* Offset so the toggle's top lines up with the cap height of "N", "h" and "d". */}
          <View style={{ position: "absolute", right: 0, top: 10 }}><LangToggle /></View>
        </View>
        <Text style={st.hello}>{t.hello}</Text>
      </View>
      <View style={st.searchWrap}>
        <Text style={{ fontSize: 16 }}>🔎</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder={t.search} placeholderTextColor={C.muted} style={st.search} underlineColorAndroid="transparent" returnKeyType="search" />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={10} accessibilityRole="button" accessibilityLabel={t.reset2}>
            <Text style={{ fontSize: 16, color: C.muted }}>✕</Text>
          </Pressable>
        )}
      </View>
      {!query && course === "all" && (
        <>
          <Text style={st.section}>{t.featured}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={width - 24} decelerationRate="fast" contentContainerStyle={{ gap: 16, paddingHorizontal: 20 }}>
            {featured.map((r) => <FeaturedCard key={r.slug} recipe={r} width={width - 40} />)}
          </ScrollView>
        </>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
        <Chip label={t.all} active={course === "all"} onPress={() => setCourse("all")} />
        {COURSES.map((c) => <Chip key={c} label={COURSE_LABELS[c][lang]} active={course === c} onPress={() => setCourse(c)} />)}
      </ScrollView>
      <Text style={st.count}>{list.length} {list.length === 1 || (lang === "fr" && list.length === 0) ? t.countOne : t.count}</Text>
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={list}
        keyExtractor={(x) => x.r.slug}
        numColumns={2}
        ListHeaderComponent={header}
        ListEmptyComponent={<View style={{ alignItems: "center", marginTop: 40, gap: 14 }}><Text style={st.empty}>{t.none}</Text><Pressable onPress={() => { setQuery(""); setCourse("all"); }} style={st.reset}><Text style={st.resetText}>{t.reset2}</Text></Pressable></View>}
        columnWrapperStyle={st.row}
        contentContainerStyle={{ gap: 12, paddingBottom: 120 }}
        renderItem={({ item }) => <RecipeCard recipe={item.r} score={haveSet.size ? item.score : undefined} style={cardStyle} />}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
      />
      <BottomBar active="home" />
    </Screen>
  );
}

const st = StyleSheet.create({
  top: { paddingHorizontal: 20, paddingBottom: 16 },
  row: { gap: 12, paddingHorizontal: 20 },
  logoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  logo: { fontFamily: F.display, fontSize: 32, color: C.forest, includeFontPadding: false },
  hello: { fontFamily: F.regular, fontSize: 14, color: C.muted, marginTop: -2, paddingRight: 100 },
  searchWrap: { flexDirection: "row", alignItems: "center", gap: 10, marginHorizontal: 20, paddingHorizontal: 16, backgroundColor: C.white, borderRadius: R.pill, borderWidth: 1, borderColor: C.line },
  search: { flex: 1, paddingVertical: 12, fontFamily: F.regular, fontSize: 15, color: C.ink },
  section: { fontFamily: F.display, fontSize: 24, color: C.ink, marginTop: 24, marginLeft: 20 },
  chips: { gap: 8, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 4 },
  count: { fontFamily: F.medium, fontSize: 13, color: C.muted, marginLeft: 20, marginTop: 12, marginBottom: 4 },
  empty: { fontFamily: F.regular, color: C.muted, textAlign: "center" },
  reset: { backgroundColor: C.forest, borderRadius: R.pill, paddingHorizontal: 20, paddingVertical: 10, alignItems: "center", justifyContent: "center" },
  resetText: { fontFamily: F.semibold, color: C.white },
});
