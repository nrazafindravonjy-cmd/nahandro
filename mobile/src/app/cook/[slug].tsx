import { router, useLocalSearchParams } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, Vibration, View, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RECIPES } from "../../data";
import { T, type Lang } from "../../i18n";
import { useStore } from "../../store";
import { C, F, R } from "../../theme";
import { BottomBar, useBarHeight } from "../../components/ui";

export default function CookScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = RECIPES.find((r) => r.slug === slug);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const barH = useBarHeight();
  const { lang } = useStore();
  const t = T[lang];
  const [step, setStep] = useState(0);
  useKeepAwake();
  if (!recipe) return null;
  const current = recipe.steps[step];
  const last = step === recipe.steps.length - 1;
  const close = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <View style={[st.root, { paddingTop: insets.top + 12, paddingBottom: barH + 14 }]}>
      <View style={st.top}>
        <Text style={st.title} numberOfLines={2}>{recipe.title[lang]}</Text>
        <Pressable onPress={close} style={st.close} accessibilityLabel="Close"><Text style={{ fontSize: 20, color: C.forest }}>×</Text></Pressable>
      </View>
      <View style={st.progress}>
        {recipe.steps.map((_, k) => <View key={k} style={[st.dot, k <= step && { backgroundColor: C.sun }]} />)}
      </View>

      <View style={st.card}>
        {/* Long steps shrink and scroll inside the card instead of overflowing it. */}
        <ScrollView key={step} contentContainerStyle={st.cardInner} showsVerticalScrollIndicator={false}>
          <Text style={st.stepLabel}>{t.step} {step + 1}/{recipe.steps.length}</Text>
          <Text style={[st.stepText, current[lang].length * (height < 700 ? 1.6 : 1) > 200 ? st.stepSmall : current[lang].length * (height < 700 ? 1.6 : 1) > 110 ? st.stepMid : null]}>{current[lang]}</Text>
          {current.timerMinutes ? <Timer key={step} minutes={current.timerMinutes} lang={lang} /> : null}
        </ScrollView>
      </View>

      <View style={st.nav}>
        <Pressable disabled={step === 0} onPress={() => setStep(step - 1)} style={[st.btn, st.btnGhost, step === 0 && { opacity: 0.35 }]}>
          <Text style={[st.btnText, { color: C.butter }]}>{t.prev}</Text>
        </Pressable>
        <Pressable onPress={() => (last ? close() : setStep(step + 1))} style={[st.btn, { backgroundColor: C.sun }]}>
          <Text style={[st.btnText, { color: C.forest }]}>{last ? t.done : t.next}</Text>
        </Pressable>
      </View>
      <BottomBar />
    </View>
  );
}

function Timer({ minutes, lang }: { minutes: number; lang: Lang }) {
  const t = T[lang];
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (left === 0 && running) { setRunning(false); Vibration.vibrate([0, 600, 300, 600]); }
  }, [left, running]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <View style={st.timer}>
      <Text style={st.time}>{left === 0 ? t.timeUp : `${mm}:${ss}`}</Text>
      <Pressable onPress={() => (left === 0 ? (setLeft(minutes * 60), setRunning(true)) : setRunning(!running))} style={st.timerBtn}>
        <Text style={st.timerBtnText}>{left === 0 ? t.reset : running ? t.pause : t.start}</Text>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.forest, paddingHorizontal: 20 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  title: { flex: 1, fontFamily: F.display, fontSize: 20, lineHeight: 24, color: C.butter },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.butter, alignItems: "center", justifyContent: "center" },
  progress: { flexDirection: "row", gap: 6, marginTop: 18 },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: "#3F6248" },
  card: { flex: 1, marginTop: 24, backgroundColor: C.cream, borderRadius: R.lg, overflow: "hidden" },
  cardInner: { flexGrow: 1, justifyContent: "center", padding: 26 },
  stepMid: { fontSize: 24, lineHeight: 32 },
  stepSmall: { fontSize: 20, lineHeight: 28 },
  stepLabel: { fontFamily: F.bold, color: C.leaf, fontSize: 14, letterSpacing: 1, textTransform: "uppercase" },
  stepText: { fontFamily: F.display, fontSize: 28, lineHeight: 38, color: C.ink, marginTop: 12 },
  timer: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 28 },
  time: { fontFamily: F.bold, fontSize: 40, color: C.forest, fontVariant: ["tabular-nums"] },
  timerBtn: { backgroundColor: C.forest, borderRadius: R.pill, paddingHorizontal: 18, paddingVertical: 10, alignItems: "center", justifyContent: "center" },
  timerBtnText: { fontFamily: F.bold, color: C.white, fontSize: 14 },
  nav: { flexDirection: "row", gap: 12, marginTop: 20 },
  btn: { flex: 1, borderRadius: R.pill, paddingVertical: 16, alignItems: "center", justifyContent: "center" },
  btnGhost: { borderWidth: 1.5, borderColor: C.butter },
  btnText: { fontFamily: F.bold, fontSize: 16 },
});
