import { Link, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Meta, Plate, Screen } from "../../components/ui";
import { COURSE_LABELS, INGREDIENT_MAP, RECIPES } from "../../data";
import { T } from "../../i18n";
import { useStore } from "../../store";
import { C, F, R } from "../../theme";
import { ingredientEmoji } from "../../visuals";

export default function RecipeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = RECIPES.find((r) => r.slug === slug);
  const insets = useSafeAreaInsets();
  const { lang, have, favorites, toggleFavorite } = useStore();
  const t = T[lang];
  if (!recipe) return <Screen><Text style={{ margin: 40 }}>404</Text></Screen>;
  const fav = favorites.includes(recipe.slug);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }}>
        <View style={[st.hero, { paddingTop: insets.top + 8 }]}>
          <View style={st.topRow}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={st.round} accessibilityLabel="Back">
              <Text style={st.roundText}>←</Text>
            </Pressable>
            <Pressable onPress={() => toggleFavorite(recipe.slug)} style={st.round} accessibilityLabel="Favorite">
              <Text style={[st.roundText, { color: fav ? "#C2412D" : C.forest }]}>{fav ? "♥" : "♡"}</Text>
            </Pressable>
          </View>
          <View style={{ alignItems: "center", marginTop: 8 }}><Plate recipe={recipe} size={230} /></View>
        </View>

        <View style={st.body}>
          <Text style={st.course}>{COURSE_LABELS[recipe.course][lang]} · {recipe.cuisine}</Text>
          <Text style={st.title}>{recipe.title[lang]}</Text>
          <Meta recipe={recipe} />
          <Text style={st.desc}>{recipe.description[lang]}</Text>

          <Text style={st.section}>{t.ingredients}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}>
          {recipe.ingredients.map((ing, k) => {
            const owned = have.includes(ing.id);
            return (
              <View key={k} style={[st.tile, owned && { borderColor: C.leaf, backgroundColor: C.sage }]}>
                <Text style={{ fontSize: 28 }}>{ingredientEmoji(ing.id)}</Text>
                <Text style={st.tileName} numberOfLines={2}>{INGREDIENT_MAP.get(ing.id)?.[lang] ?? ing.id}</Text>
                <Text style={st.tileQty} numberOfLines={2}>{ing.quantity[lang]}</Text>
                {ing.note?.[lang] ? <Text style={st.tileNote} numberOfLines={2}>{ing.note[lang]}</Text> : null}
              </View>
            );
          })}
        </ScrollView>

        <View style={st.body}>
          <Text style={st.section}>{t.steps}</Text>
          {recipe.steps.map((step, k) => (
            <View key={k} style={st.step}>
              <View style={st.stepNum}><Text style={st.stepNumText}>{k + 1}</Text></View>
              <Text style={st.stepText}>
                {step[lang]}
                {step.timerMinutes ? <Text style={{ color: C.leaf }}>  ⏱ {step.timerMinutes} {t.min}</Text> : null}
              </Text>
            </View>
          ))}
          {recipe.tips?.[lang] ? (
            <View style={st.tip}><Text style={st.tipText}>💡 <Text style={{ fontFamily: F.bold }}>{t.tip} — </Text>{recipe.tips[lang]}</Text></View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[st.ctaWrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Link href={{ pathname: "/cook/[slug]", params: { slug: recipe.slug } }} asChild>
          <Pressable style={st.cta}>
            <Text style={st.ctaText}>👩‍🍳  {t.cook}</Text>
            <View style={st.ctaArrow}><Text style={{ color: C.forest, fontSize: 18 }}>→</Text></View>
          </Pressable>
        </Link>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.butter, paddingBottom: 28, borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  topRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.white, alignItems: "center", justifyContent: "center" },
  roundText: { fontSize: 20, color: C.forest },
  body: { paddingHorizontal: 20, gap: 8 },
  course: { fontFamily: F.medium, color: C.leaf, fontSize: 13, marginTop: 22 },
  title: { fontFamily: F.display, fontSize: 32, color: C.ink, lineHeight: 38 },
  desc: { fontFamily: F.regular, fontSize: 15, color: C.muted, lineHeight: 22, marginTop: 4 },
  section: { fontFamily: F.display, fontSize: 22, color: C.ink, marginTop: 22, marginBottom: 6 },
  tile: { width: 96, padding: 10, borderRadius: R.md, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, alignItems: "center", gap: 4 },
  tileName: { fontFamily: F.semibold, fontSize: 12, color: C.ink, textAlign: "center" },
  tileQty: { fontFamily: F.regular, fontSize: 11, color: C.muted, textAlign: "center" },
  tileNote: { fontFamily: F.regular, fontSize: 10, color: C.leaf, textAlign: "center" },
  step: { flexDirection: "row", gap: 12, marginBottom: 12 },
  stepNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.forest, alignItems: "center", justifyContent: "center" },
  stepNumText: { fontFamily: F.bold, color: C.white, fontSize: 13 },
  stepText: { flex: 1, fontFamily: F.regular, fontSize: 15, color: C.ink, lineHeight: 22 },
  tip: { backgroundColor: C.butter, borderRadius: R.md, padding: 14, marginTop: 6 },
  tipText: { fontFamily: F.regular, fontSize: 14, color: C.ink, lineHeight: 20 },
  ctaWrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.cream },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.forest, borderRadius: R.pill, paddingLeft: 24, padding: 6 },
  ctaText: { fontFamily: F.bold, color: C.white, fontSize: 16 },
  ctaArrow: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.sun, alignItems: "center", justifyContent: "center" },
});
