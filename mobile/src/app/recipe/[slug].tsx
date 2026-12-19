import { Link, router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, Meta, NotFound, Plate, Screen, useBarHeight } from "../../components/ui";
import { useMemo } from "react";
import { COURSE_LABELS, cuisineLabel, formatAr, INGREDIENT_MAP, RECIPE_MAP, recipeCost } from "../../data";
import { T } from "../../i18n";
import { hasIng, useStore } from "../../store";
import { C, F, R } from "../../theme";
import { ingredientEmoji } from "../../visuals";

export default function RecipeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = RECIPE_MAP.get(String(slug));
  const insets = useSafeAreaInsets();
  const barH = useBarHeight();
  const { lang, have, haveSet, favorites, toggleFavorite } = useStore();
  const t = T[lang];
  const cost = useMemo(() => (recipe ? recipeCost(recipe) : null), [recipe]);
  if (!recipe || !cost) return <NotFound />;
  const fav = favorites.includes(recipe.slug);
  const owned = recipe.ingredients.filter((i) => hasIng(haveSet, i.id)).length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: barH + 90 }}>
        <View style={[st.hero, { paddingTop: insets.top + 8 }]}>
          <View style={st.topRow}>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={st.round} accessibilityLabel={t.back}>
              <Text style={st.roundText}>←</Text>
            </Pressable>
            <Pressable onPress={() => toggleFavorite(recipe.slug)} style={st.round} accessibilityLabel={t.favorites} accessibilityState={{ selected: fav }}>
              <Text style={[st.roundText, { color: fav ? "#C2412D" : C.forest }]}>{fav ? "♥" : "♡"}</Text>
            </Pressable>
          </View>
          <View style={{ alignItems: "center", marginTop: 8 }}><Plate recipe={recipe} size={230} /></View>
        </View>

        <View style={st.body}>
          <Text style={st.course}>{COURSE_LABELS[recipe.course][lang]} · {cuisineLabel(recipe.cuisine, lang)}</Text>
          <Text style={st.title}>{recipe.title[lang]}</Text>
          <Meta recipe={recipe} />
          <Text style={st.desc}>{recipe.description[lang]}</Text>

          <View style={st.cost}>
            <View style={st.costRow}>
              <Text style={st.costLabel}>{t.cost}</Text>
              <Text style={st.costTotal}>≈ {formatAr(cost.total)}</Text>
            </View>
            <Text style={st.costPer}>{formatAr(cost.perServing)} {t.perPerson}</Text>
            <Text style={st.costNote}>{t.costNote}</Text>
          </View>

          <View style={st.ingHead}>
            <Text style={st.section}>{t.ingredients}</Text>
            {have.length > 0 && <Text style={st.owned}>{t.youHave} {owned}/{recipe.ingredients.length}</Text>}
          </View>
          {recipe.ingredients.map((ing, k) => {
            const on = hasIng(haveSet, ing.id);
            return (
              <View key={k} style={st.ing}>
                <View style={[st.ingIcon, on && { backgroundColor: C.sage }]}><Text style={{ fontSize: 22 }}>{ingredientEmoji(ing.id)}</Text></View>
                <View style={{ flex: 1, minWidth: 96 }}>
                  <Text style={st.ingName}>{INGREDIENT_MAP.get(ing.id)?.[lang] ?? ing.id}</Text>
                  {ing.note?.[lang] ? <Text style={st.ingNote}>{ing.note[lang]}</Text> : null}
                </View>
                <Text style={st.ingQty}>{ing.quantity[lang]}</Text>
                {have.length > 0 && <Text style={{ color: on ? C.leaf : C.line, fontSize: 16, width: 18 }}>{on ? "✓" : "○"}</Text>}
              </View>
            );
          })}
        </View>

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

      <View style={[st.ctaWrap, { bottom: barH }]}>
        <Link href={{ pathname: "/cook/[slug]", params: { slug: recipe.slug } }} asChild>
          <Pressable style={st.cta}>
            <Text style={st.ctaText}>{t.cook}</Text>
          </Pressable>
        </Link>
      </View>
      <BottomBar />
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
  ingHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  owned: { fontFamily: F.semibold, fontSize: 13, color: C.leaf },
  ing: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  ingIcon: { width: 44, height: 44, borderRadius: R.md, backgroundColor: C.white, alignItems: "center", justifyContent: "center" },
  ingName: { fontFamily: F.semibold, fontSize: 15, color: C.ink },
  ingNote: { fontFamily: F.regular, fontSize: 12, color: C.muted },
  ingQty: { fontFamily: F.medium, fontSize: 14, color: C.forest, maxWidth: "34%", flexShrink: 1, textAlign: "right" },
  step: { flexDirection: "row", gap: 12, marginBottom: 12 },
  stepNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.forest, alignItems: "center", justifyContent: "center" },
  stepNumText: { fontFamily: F.bold, color: C.white, fontSize: 13 },
  stepText: { flex: 1, fontFamily: F.regular, fontSize: 15, color: C.ink, lineHeight: 22 },
  cost: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: R.md, padding: 14, marginTop: 16 },
  costRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 12 },
  costLabel: { fontFamily: F.semibold, fontSize: 14, color: C.muted },
  costTotal: { fontFamily: F.display, fontSize: 22, color: C.forest, includeFontPadding: false },
  costPer: { fontFamily: F.semibold, fontSize: 14, color: C.leaf, textAlign: "right", marginTop: 2 },
  costNote: { fontFamily: F.regular, fontSize: 12, color: C.muted, lineHeight: 17, marginTop: 8 },
  tip: { backgroundColor: C.butter, borderRadius: R.md, padding: 14, marginTop: 6 },
  tipText: { fontFamily: F.regular, fontSize: 14, color: C.ink, lineHeight: 20 },
  ctaWrap: { position: "absolute", left: 0, right: 0, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: C.cream },
  cta: { height: 56, alignItems: "center", justifyContent: "center", backgroundColor: C.forest, borderRadius: R.pill },
  ctaText: { fontFamily: F.bold, color: C.white, fontSize: 16, textAlign: "center" },
});
