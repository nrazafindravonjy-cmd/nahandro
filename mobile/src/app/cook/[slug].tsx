import { router, useLocalSearchParams, usePreventRemove } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, Vibration, View, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RECIPE_MAP } from "../../data";
import { T, type Lang } from "../../i18n";
import { useStore } from "../../store";
import { C, F, R } from "../../theme";
import { BottomBar, NotFound, useBarHeight } from "../../components/ui";

export default function CookScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const recipe = RECIPE_MAP.get(String(slug));
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const barH = useBarHeight();
  const { lang } = useStore();
  const t = T[lang];
  const [step, setStep] = useState(0);
  const timers = useTimers();
  useKeepAwake();
  const anyRunning = Object.values(timers.timers).some((x) => x.endAt !== null);
  // Leaving the screen (close button or Android back) would silently lose a running timer: ask first.
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(anyRunning && !leaving && Platform.OS !== "web", ({ repeat }) => {
    Alert.alert(t.leaveTitle, t.leaveText, [
      { text: t.stay, style: "cancel" },
      { text: t.leave, style: "destructive", onPress: () => { setLeaving(true); repeat(); } },
    ]);
  });
  if (!recipe) return <NotFound />;
  const current = recipe.steps[step];
  const last = step === recipe.steps.length - 1;
  const close = () => (router.canGoBack() ? router.back() : router.replace("/"));

  return (
    <View style={[st.root, { paddingTop: insets.top + 12, paddingBottom: barH + 14 }]}>
      <View style={st.top}>
        <Text style={st.title} numberOfLines={2}>{recipe.title[lang]}</Text>
        <Pressable onPress={close} style={st.close} accessibilityLabel={t.close}><Text style={{ fontSize: 20, color: C.forest }}>×</Text></Pressable>
      </View>
      <View style={st.progress}>
        {recipe.steps.map((_, k) => <View key={k} style={[st.dot, k <= step && { backgroundColor: C.sun }]} />)}
      </View>

      <View style={st.card}>
        {/* Long steps shrink and scroll inside the card instead of overflowing it. */}
        <ScrollView key={step} contentContainerStyle={st.cardInner} showsVerticalScrollIndicator={false}>
          <Text style={st.stepLabel}>{t.step} {step + 1}/{recipe.steps.length}</Text>
          <Text style={[st.stepText, current[lang].length * (height < 700 ? 1.6 : 1) > 200 ? st.stepSmall : current[lang].length * (height < 700 ? 1.6 : 1) > 110 ? st.stepMid : null]}>{current[lang]}</Text>
          {current.timerMinutes ? <Timer k={step} minutes={current.timerMinutes} lang={lang} timers={timers} /> : null}
        </ScrollView>
      </View>

      <View style={st.nav}>
        <Pressable disabled={step === 0} onPress={() => setStep((n) => Math.max(0, n - 1))} style={[st.btn, st.btnGhost, step === 0 && { opacity: 0.35 }]}>
          <Text style={[st.btnText, { color: C.butter }]}>{t.prev}</Text>
        </Pressable>
        <Pressable onPress={() => (last ? close() : setStep((n) => Math.min(recipe.steps.length - 1, n + 1)))} style={[st.btn, { backgroundColor: C.sun }]}>
          <Text style={[st.btnText, { color: C.forest }]}>{last ? t.done : t.next}</Text>
        </Pressable>
      </View>
      <BottomBar />
    </View>
  );
}

type TimerState = { endAt: number | null; left: number; done: boolean };

// Timers are kept per step at screen level: changing step no longer resets a running timer, and the
// remaining time is computed from a deadline, so it stays correct after the phone sleeps or the app
// goes to the background.
function useTimers() {
  const [timers, setTimers] = useState<Record<number, TimerState>>({});
  const [, tick] = useState(0);
  const running = Object.values(timers).some((x) => x.endAt !== null);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const now = Date.now();
      setTimers((all) => {
        let changed = false;
        const next = { ...all };
        for (const k in next) {
          const x = next[k];
          if (x.endAt !== null && x.endAt <= now) { next[k] = { endAt: null, left: 0, done: true }; changed = true; }
        }
        if (changed) Vibration.vibrate([0, 600, 300, 600]);
        return changed ? next : all;
      });
      tick((n) => n + 1);
    }, 500);
    return () => clearInterval(id);
  }, [running]);
  const remaining = (k: number, minutes: number) => {
    const x = timers[k];
    if (!x) return minutes * 60;
    return x.endAt !== null ? Math.max(0, Math.ceil((x.endAt - Date.now()) / 1000)) : x.left;
  };
  const press = (k: number, minutes: number) => setTimers((all) => {
    const x = all[k];
    const now = Date.now();
    if (!x || x.done) return { ...all, [k]: { endAt: now + minutes * 60_000, left: minutes * 60, done: false } };
    if (x.endAt !== null) return { ...all, [k]: { endAt: null, left: Math.max(0, Math.ceil((x.endAt - now) / 1000)), done: false } };
    return { ...all, [k]: { endAt: now + x.left * 1000, left: x.left, done: false } };
  });
  return { timers, remaining, press };
}

function Timer({ k, minutes, lang, timers }: { k: number; minutes: number; lang: Lang; timers: ReturnType<typeof useTimers> }) {
  const t = T[lang];
  const x = timers.timers[k];
  const left = timers.remaining(k, minutes);
  const running = !!x && x.endAt !== null;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <View style={st.timer}>
      <Text style={st.time}>{x?.done ? t.timeUp : `${mm}:${ss}`}</Text>
      <Pressable onPress={() => timers.press(k, minutes)} style={st.timerBtn} accessibilityRole="button">
        <Text style={st.timerBtnText}>{x?.done ? t.reset : running ? t.pause : t.start}</Text>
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
