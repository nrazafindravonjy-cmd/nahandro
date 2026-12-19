import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold, HankenGrotesk_800ExtraBold } from "@expo-google-fonts/hanken-grotesk";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Splash } from "../components/Splash";
import { StoreProvider } from "../store";
import { C } from "../theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [splash, setSplash] = useState(true);
  const done = useCallback(() => setSplash(false), []);
  const [loaded, fontError] = useFonts({ HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold, HankenGrotesk_800ExtraBold });
  // If a font fails to load, fall back to the system font instead of staying on a blank screen.
  if (!loaded && !fontError) return <View style={{ flex: 1, backgroundColor: C.forest }} />;
  return (
    <SafeAreaProvider onLayout={() => SplashScreen.hideAsync().catch(() => {})}>
      <StoreProvider>
        <StatusBar style={splash ? "light" : "dark"} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.cream }, animation: "slide_from_right" }}>
          <Stack.Screen name="index" options={{ animation: "none" }} />
          <Stack.Screen name="pantry" options={{ animation: "none" }} />
          <Stack.Screen name="budget" options={{ animation: "none" }} />
          <Stack.Screen name="favorites" options={{ animation: "none" }} />
          <Stack.Screen name="cook/[slug]" options={{ animation: "slide_from_bottom" }} />
        </Stack>
        {splash && <Splash onDone={done} />}
      </StoreProvider>
    </SafeAreaProvider>
  );
}
