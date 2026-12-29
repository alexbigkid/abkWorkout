import { type FavoriteItem, type Guide, type Exercise, type Timer, listFavorites } from "@abkworkout/core";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { FavoriteButton } from "./FavoriteButton";
import { TimerScreen } from "./TimerScreen";

interface FavoritesScreenProps {
  favorites: string[];
  timers: Timer[];
  exercises: Exercise[];
  guides: Guide[];
  onToggleFavorite: (id: string) => void;
}

const KIND_LABELS: Record<FavoriteItem["kind"], string> = { timer: "Timer", exercise: "Exercise", guide: "Guide" };

/** Lists all Favorites with the kind of each; an item opens to run the Timer or to show the Exercise or Guide. */
export function FavoritesScreen({ favorites, timers, exercises, guides, onToggleFavorite }: FavoritesScreenProps) {
  const [opened, setOpened] = useState<FavoriteItem>();
  const nameOf = (id: string) => exercises.find((exercise) => exercise.id === id)?.name ?? id;
  const close = <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => setOpened(undefined)}><Text>Back</Text></Pressable>;

  if (opened?.kind === "timer") {
    return (
      <View style={styles.fill}>
        {close}
        <TimerScreen timers={[opened.item]} />
      </View>
    );
  }

  if (opened?.kind === "exercise") {
    const { item } = opened;
    return (
      <ScrollView contentContainerStyle={styles.screen}>
        {close}
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.muted}>{item.categories.join(", ")}</Text>
        <Text>{item.videoLink}</Text>
      </ScrollView>
    );
  }

  if (opened?.kind === "guide") {
    const { item } = opened;
    return (
      <ScrollView contentContainerStyle={styles.screen}>
        {close}
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.muted}>{item.categories.join(", ")}</Text>
        {item.exerciseIds.map((id, index) => (
          <Text key={`${id}-${index}`} style={styles.itemText}>{`${index + 1}. ${nameOf(id)}`}</Text>
        ))}
      </ScrollView>
    );
  }

  const shown = listFavorites(favorites, { timers, exercises, guides });
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      {shown.length === 0 ? <Text style={styles.empty}>No Favorites yet</Text> : null}
      {shown.map((favorite) => (
        <View key={favorite.item.id} style={styles.row}>
          <Pressable accessibilityRole="button" onPress={() => setOpened(favorite)} style={styles.item}>
            <Text style={styles.itemText}>{favorite.item.name}</Text>
            <Text style={styles.muted}>{KIND_LABELS[favorite.kind]}</Text>
          </Pressable>
          <FavoriteButton name={favorite.item.name} isFavorite onToggle={() => onToggleFavorite(favorite.item.id)} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { padding: 16, gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  item: { flex: 1, paddingVertical: 12, borderBottomWidth: 1, borderColor: "#ccc" },
  itemText: { fontSize: 18 },
  title: { fontSize: 24, fontWeight: "bold" },
  muted: { color: "#666" },
  empty: { textAlign: "center", marginTop: 24 },
});
