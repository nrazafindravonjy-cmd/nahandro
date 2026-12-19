import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, Chip, FeaturedCard, LangToggle, RecipeCard, Screen } from "../components/ui";
import { COURSES, COURSE_LABELS, cuisineLabel, RECIPES, type Course } from "../data";
import { T } from "../i18n";
import { matchRecipe, useStore } from "../store";
import { C, F, R } from "../theme";

const normalize = (v: string) => v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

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

  const list = useMemo(() => {
    const q = normalize(query);
    return RECIPES.filter((r) => (course === "all" || r.course === course) &&
      (!q || normalize(`${r.title.fr} ${r.title.en} ${r.cuisine} ${cuisineLabel(r.cuisine, "en")}`).includes(q)))
      .map((r) => ({ r, m: matchRecipe(r, haveSet) }))
      // With a basket, only recipes that use at least one ticked ingredient, the closest first.
      .filter((x) => !haveSet.size || x.m.picked > 0)
      .sort((a, b) => (haveSet.size ? a.m.missing - b.m.missing || b.m.picked - a.m.picked : 0))
      .map(({ r, m }) => ({ r, score: m.owned }));
  }, [query, course, haveSet]);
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
      <Text style={st.count}>{list.length} {list.length > 1 ? t.count : t.countOne}</Text>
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
