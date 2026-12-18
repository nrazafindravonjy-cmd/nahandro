import { Gloock_400Regular } from "@expo-google-fonts/gloock";
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StoreProvider } from "../store";
import { C } from "../theme";

export default function Layout() {
  const [loaded] = useFonts({ Gloock_400Regular, HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.cream }} />;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.cream }, animation: "slide_from_right" }}>
          <Stack.Screen name="index" options={{ animation: "none" }} />
          <Stack.Screen name="pantry" options={{ animation: "none" }} />
          <Stack.Screen name="favorites" options={{ animation: "none" }} />
          <Stack.Screen name="cook/[slug]" options={{ animation: "slide_from_bottom" }} />
        </Stack>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
