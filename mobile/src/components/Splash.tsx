import { useEffect, useRef } from "react";
import { Animated, Image, Platform, StyleSheet, View } from "react-native";
import { C, F } from "../theme";

/** Brand screen shown at launch, like Instagram/Facebook: leaf + name, then fades into the app. */
export function Splash({ onDone }: { onDone: () => void }) {
  const fade = useRef(new Animated.Value(1)).current;
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(rise, { toValue: 1, duration: 450, delay: 150, useNativeDriver: Platform.OS !== "web" }).start();
    const t = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: Platform.OS !== "web" }).start(() => onDone());
    }, 900);
    return () => clearTimeout(t);
  }, [fade, rise, onDone]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.root, { opacity: fade }]} pointerEvents="auto">
      {/* Same image and size as the native splash so the hand-off is seamless. */}
      <Image source={require("../../assets/android-icon-foreground.png")} style={s.leaf} />
      <View style={s.nameWrap}>
        <Animated.Text style={[s.name, { opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }]}>
          Nahandro
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { backgroundColor: C.forest, alignItems: "center", justifyContent: "center", zIndex: 100 },
  leaf: { width: 260, height: 260 },
  nameWrap: { position: "absolute", bottom: 64, left: 0, right: 0, alignItems: "center" },
  name: { fontFamily: F.display, fontSize: 22, color: C.sun, letterSpacing: 0.5, includeFontPadding: false },
});
