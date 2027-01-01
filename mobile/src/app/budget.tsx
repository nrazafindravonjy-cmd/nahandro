import { Link } from "expo-router";
import { useDeferredValue, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, Chip, Plate, Screen, useBarHeight } from "../components/ui";
import { cuisineLabel, formatAr, INGREDIENT_MAP, minimumBudget, planBudget, RECIPES, type PriceUnit } from "../data";
import { T, type Lang } from "../i18n";
import { hasIng, useStore } from "../store";
import { C, F, R } from "../theme";
import { ingredientEmoji } from "../visuals";

const QUICK = [20000, 50000, 100000, 200000];

const num = (n: number, lang: Lang) => n.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 2 }).replace(/\u202f|\u00a0/g, " ");
function formatQty(q: number, per: PriceUnit, lang: Lang) {
  const t = T[lang];
  if (per === "kg") return q < 1 ? `${Math.round(q * 1000)} g` : `${num(q, lang)} kg`;
  if (per === "l") return q < 1 ? `${Math.round(q * 1000)} ml` : `${num(q, lang)} l`;
  if (per === "bunch") return `${q} ${q > 1 ? t.bunches : t.bunch}`;
  return `${q} ${q > 1 ? t.pieces : t.piece}`;
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <View style={st.stepper}>
      <Text style={st.stepLabel}>{label}</Text>
      <View style={st.stepCtl}>
        <Pressable style={[st.stepBtn, value <= min && st.off]} disabled={value <= min} onPress={() => onChange(value - 1)} hitSlop={6} accessibilityLabel={`${label} −`}>
          <Text style={st.stepBtnText}>−</Text>
        </Pressable>
        <Text style={st.stepVal}>{value}</Text>
        <Pressable style={[st.stepBtn, value >= max && st.off]} disabled={value >= max} onPress={() => onChange(value + 1)} hitSlop={6} accessibilityLabel={`${label} +`}>
          <Text style={st.stepBtnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function Budget() {
  const insets = useSafeAreaInsets();
  const barH = useBarHeight();
  const { lang, haveSet } = useStore();
  const t = T[lang];
  const [text, setText] = useState("80000");
  const [people, setPeople] = useState(4);
  const [meals, setMeals] = useState(7);
  const [rice, setRice] = useState(true);
  const [skipOwned, setSkipOwned] = useState(true);
  const [seed, setSeed] = useState(1);
  const budget = Number(text.replace(/\D/g, "")) || 0;
  const plannedBudget = useDeferredValue(budget);

  const have = useMemo(() => (skipOwned ? (id: string) => hasIng(haveSet, id) : () => false), [skipOwned, haveSet]);
  const plan = useMemo(() => (plannedBudget > 0 ? planBudget(RECIPES, { budget: plannedBudget, people, meals, rice, have, seed }) : null), [plannedBudget, people, meals, rice, have, seed]);
  const minimum = useMemo(() => (plan && !plan.fits ? minimumBudget(RECIPES, { people, meals, rice, have }) : 0), [plan, people, meals, rice, have]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: barH + 32 }} keyboardShouldPersistTaps="handled">
        <Text style={st.title}>{t.budgetTitle}</Text>
        <Text style={st.hint}>{t.budgetHint}</Text>

        <View style={st.card}>
          <Text style={st.label}>{t.budgetLabel}</Text>
          <View style={st.inputRow}>
            <TextInput
              value={budget ? num(budget, "fr") : ""}
              onChangeText={(v) => setText(v.replace(/\D/g, "").slice(0, 9))}
              keyboardType="number-pad"
              placeholder="50 000"
              placeholderTextColor={C.muted}
              style={st.input}
              underlineColorAndroid="transparent"
              accessibilityLabel={t.budgetLabel}
            />
            <Text style={st.ar}>Ar</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 12 }}>
            {QUICK.map((q) => <Chip key={q} label={`${num(q, "fr")} Ar`} active={budget === q} onPress={() => setText(String(q))} />)}
          </ScrollView>
          <View style={st.sep} />
          <Stepper label={t.people} value={people} min={1} max={12} onChange={setPeople} />
          <Stepper label={t.meals} value={meals} min={1} max={21} onChange={setMeals} />
          <View style={st.sep} />
          <View style={st.toggles}>
            <Chip label={t.withRice} active={rice} onPress={() => setRice((v) => !v)} />
            <Chip label={t.skipOwned} active={skipOwned} onPress={() => setSkipOwned((v) => !v)} />
          </View>
        </View>

        {plan && (
          <>
            <View style={[st.summary, !plan.fits && st.summaryOver]}>
              <Text style={st.sumLabel}>{plan.fits ? t.totalShopping : t.overBudget}</Text>
              <Text style={st.sumTotal}>{formatAr(plan.total)}</Text>
              <Text style={st.sumSub}>
                {plan.fits ? `${t.left} ${formatAr(plannedBudget - plan.total)} · ${formatAr(plan.total / Math.max(1, people * plan.menu.length))} ${t.perPlate}` : `${t.minBudget} ${formatAr(minimum)}`}
              </Text>
            </View>

            <View style={st.headRow}>
              <Text style={st.section}>{t.menu}</Text>
              <Pressable onPress={() => setSeed((s) => s + 1)} style={st.again} accessibilityRole="button">
                <Text style={st.againText}>{t.otherMenu}</Text>
              </Pressable>
            </View>
            {plan.menu.map(({ recipe, cost }, k) => (
              <Link key={recipe.slug} href={{ pathname: "/recipe/[slug]", params: { slug: recipe.slug } }} asChild>
                <Pressable style={st.meal}>
                  <Text style={st.mealNum}>{k + 1}</Text>
                  <Plate recipe={recipe} size={48} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.mealTitle} numberOfLines={2}>{recipe.title[lang]}</Text>
                    <Text style={st.mealSub} numberOfLines={1}>{cuisineLabel(recipe.cuisine, lang)}</Text>
                  </View>
                  <Text style={st.mealCost}>{formatAr(cost)}</Text>
                </Pressable>
              </Link>
            ))}

            <Text style={[st.section, st.pad, { marginTop: 24 }]}>{t.shoppingList}</Text>
            <View style={st.list}>
              {plan.items.map((i) => (
                <View key={i.id} style={st.item}>
                  <Text style={st.itemEmoji}>{ingredientEmoji(i.id)}</Text>
                  <Text style={st.itemName} numberOfLines={2}>{INGREDIENT_MAP.get(i.id)?.[lang] ?? i.id}</Text>
                  <Text style={st.itemQty} numberOfLines={1}>{formatQty(i.qty, i.per, lang)}</Text>
                  <Text style={st.itemCost}>{formatAr(i.cost)}</Text>
                </View>
              ))}
            </View>
            {plan.owned.length > 0 && (
              <Text style={st.note}>{t.alreadyHave} {plan.owned.map((id) => INGREDIENT_MAP.get(id)?.[lang] ?? id).join(", ")}.</Text>
            )}
            <Text style={st.note}>{t.costNote}</Text>
          </>
        )}
      </ScrollView>
      <BottomBar active="budget" />
    </Screen>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, color: C.forest, paddingHorizontal: 20 },
  hint: { fontFamily: F.regular, color: C.muted, fontSize: 14, lineHeight: 20, paddingHorizontal: 20, marginTop: 4 },
  card: { backgroundColor: C.white, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, marginHorizontal: 20, marginTop: 16, padding: 16 },
  label: { fontFamily: F.semibold, fontSize: 14, color: C.muted },
  inputRow: { flexDirection: "row", alignItems: "center", marginTop: 6, borderBottomWidth: 2, borderBottomColor: C.sun },
  input: { flex: 1, fontFamily: F.display, fontSize: 32, color: C.forest, paddingVertical: 6, includeFontPadding: false },
  ar: { fontFamily: F.bold, fontSize: 20, color: C.leaf, marginLeft: 8 },
  sep: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  stepper: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6 },
  stepLabel: { fontFamily: F.semibold, fontSize: 16, color: C.ink, flex: 1 },
  stepCtl: { flexDirection: "row", alignItems: "center", gap: 14 },
  stepBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.butter, alignItems: "center", justifyContent: "center" },
  off: { opacity: 0.35 },
  stepBtnText: { fontFamily: F.bold, fontSize: 22, color: C.forest, lineHeight: 26 },
  stepVal: { fontFamily: F.display, fontSize: 20, color: C.forest, minWidth: 28, textAlign: "center" },
  toggles: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  summary: { backgroundColor: C.forest, borderRadius: R.lg, marginHorizontal: 20, marginTop: 16, padding: 18, alignItems: "center" },
  summaryOver: { backgroundColor: "#8A3B2B" },
  sumLabel: { fontFamily: F.semibold, fontSize: 14, color: C.butter, textAlign: "center" },
  sumTotal: { fontFamily: F.display, fontSize: 34, color: C.white, marginTop: 4, includeFontPadding: false },
  sumSub: { fontFamily: F.medium, fontSize: 14, color: C.butter, marginTop: 6, textAlign: "center" },
  headRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, marginTop: 24, marginBottom: 8 },
  section: { fontFamily: F.display, fontSize: 22, color: C.forest },
  pad: { paddingHorizontal: 20, marginBottom: 8 },
  again: { backgroundColor: C.butter, borderRadius: 999, height: 40, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  againText: { fontFamily: F.bold, fontSize: 14, color: C.forest, textAlign: "center" },
  meal: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  mealNum: { fontFamily: F.bold, fontSize: 14, color: C.muted, width: 18, textAlign: "center" },
  mealTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 20 },
  mealSub: { fontFamily: F.regular, fontSize: 13, color: C.muted, marginTop: 2 },
  mealCost: { flexShrink: 0, fontFamily: F.bold, fontSize: 14, color: C.forest, textAlign: "right" },
  list: { backgroundColor: C.white, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, marginHorizontal: 20, paddingHorizontal: 14 },
  item: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 11, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  itemEmoji: { fontSize: 20, width: 26, textAlign: "center" },
  itemName: { flex: 1, minWidth: 70, fontFamily: F.semibold, fontSize: 15, color: C.ink },
  itemQty: { flexShrink: 0, fontFamily: F.regular, fontSize: 14, color: C.muted, textAlign: "right" },
  itemCost: { flexShrink: 0, fontFamily: F.bold, fontSize: 14, color: C.forest, minWidth: 70, textAlign: "right" },
  note: { fontFamily: F.regular, fontSize: 12, color: C.muted, lineHeight: 17, paddingHorizontal: 20, marginTop: 10 },
});
