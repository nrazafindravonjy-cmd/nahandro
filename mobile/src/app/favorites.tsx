import { FlatList, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, RecipeCard, Screen } from "../components/ui";
import { RECIPES } from "../data";
import { T } from "../i18n";
import { useStore } from "../store";
import { C, F } from "../theme";

export default function Favorites() {
  const insets = useSafeAreaInsets();
  const { lang, favorites } = useStore();
  const t = T[lang];
  const list = RECIPES.filter((r) => favorites.includes(r.slug));
  return (
    <Screen>
      <FlatList
        data={list}
        keyExtractor={(r) => r.slug}
        numColumns={2}
        ListHeaderComponent={<Text style={[st.title, { paddingTop: insets.top + 12 }]}>{t.favorites}</Text>}
        ListEmptyComponent={<Text style={st.empty}>♡{"\n\n"}{t.noFav}</Text>}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 20 }}
        contentContainerStyle={{ gap: 12, paddingBottom: 120 }}
        renderItem={({ item }) => <RecipeCard recipe={item} style={{ flex: 1, maxWidth: "50%" }} />}
      />
      <BottomBar active="favorites" />
    </Screen>
  );
}

const st = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: 32, color: C.forest, paddingHorizontal: 20, paddingBottom: 8 },
  empty: { fontFamily: F.regular, fontSize: 15, color: C.muted, textAlign: "center", marginTop: 80, paddingHorizontal: 40 },
});
