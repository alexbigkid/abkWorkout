import { CATEGORIES, type Category, type Exercise, filterExercises } from "@abkworkout/core";
import { useState } from "react";
import { FavoriteButton } from "./FavoriteButton";
import { useWideLayout } from "./useWideLayout";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

interface LibraryScreenProps {
  exercises: Exercise[];
  /** The Favorite ids; with `onToggleFavorite` every Exercise gets a heart. */
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  /** Opens an Exercise on a narrow screen; a wide screen shows it in the detail pane. */
  onSelect?: (exercise: Exercise) => void;
}

/** Lists the Exercises of the Library with a name search and a Category filter. */
export function LibraryScreen({ exercises, favorites = [], onToggleFavorite, onSelect }: LibraryScreenProps) {
  const wide = useWideLayout();
  const [pickedId, setPickedId] = useState<string>();
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const toggle = (category: Category) =>
    setCategories((chosen) => (chosen.includes(category) ? chosen.filter((c) => c !== category) : [...chosen, category]));

  const shown = filterExercises(exercises, { query, categories });
  const picked = exercises.find((exercise) => exercise.id === pickedId);

  const info = (exercise: Exercise) => (
    <>
      <Text style={styles.itemText}>{exercise.name}</Text>
      <Text style={styles.itemCategories}>{exercise.categories.join(", ")}</Text>
    </>
  );

  const list = (
    <View style={wide ? styles.listPane : styles.screen}>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search Exercises" style={styles.search} />
      <View style={styles.categories}>
        {CATEGORIES.map((category) => (
          <Pressable
            key={category}
            accessibilityRole="button"
            accessibilityState={{ selected: categories.includes(category) }}
            onPress={() => toggle(category)}
            style={[styles.chip, categories.includes(category) && styles.chipOn]}
          >
            <Text style={categories.includes(category) ? styles.chipTextOn : undefined}>{category}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={shown}
        keyExtractor={(exercise) => exercise.id}
        ListEmptyComponent={<Text style={styles.empty}>No Exercises found</Text>}
        renderItem={({ item: exercise }) => (
          <View style={styles.item}>
            <Pressable
              accessibilityRole="button"
              onPress={() => (wide ? setPickedId(exercise.id) : onSelect?.(exercise))}
              style={styles.itemInfo}
            >
              {info(exercise)}
            </Pressable>
            {onToggleFavorite ? (
              <FavoriteButton
                name={exercise.name}
                isFavorite={favorites.includes(exercise.id)}
                onToggle={() => onToggleFavorite(exercise.id)}
              />
            ) : null}
          </View>
        )}
      />
    </View>
  );

  if (!wide) return list;

  return (
    <View style={styles.wide}>
      {list}
      <ScrollView style={styles.detailScroll} contentContainerStyle={styles.detailPane}>
        {picked ? (
          <>
            <Text style={styles.title}>{picked.name}</Text>
            <Text style={styles.itemCategories}>{picked.categories.join(", ")}</Text>
            <Text>{picked.demo}</Text>
            <Text>{picked.videoLink}</Text>
          </>
        ) : (
          <Text style={styles.empty}>Select an Exercise</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
  wide: { flex: 1, flexDirection: "row" },
  listPane: { flex: 1, padding: 16, gap: 12, borderRightWidth: 1, borderColor: "#ccc" },
  detailScroll: { flex: 1 },
  detailPane: { padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: "bold" },
  search: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  categories: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 16 },
  chipOn: { backgroundColor: "#222" },
  chipTextOn: { color: "#fff" },
  item: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderColor: "#ccc" },
  itemInfo: { flex: 1 },
  itemText: { fontSize: 18 },
  itemCategories: { color: "#666" },
  empty: { textAlign: "center", marginTop: 24 },
});
