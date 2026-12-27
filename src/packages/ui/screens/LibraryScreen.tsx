import { CATEGORIES, type Category, type Exercise, filterExercises } from "@abkworkout/core";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

interface LibraryScreenProps {
  exercises: Exercise[];
  onSelect: (exercise: Exercise) => void;
}

/** Lists the Exercises of the Library with a name search and a Category filter. */
export function LibraryScreen({ exercises, onSelect }: LibraryScreenProps) {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);

  const toggle = (category: Category) =>
    setCategories((chosen) => (chosen.includes(category) ? chosen.filter((c) => c !== category) : [...chosen, category]));

  const shown = filterExercises(exercises, { query, categories });

  return (
    <View style={styles.screen}>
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
          <Pressable accessibilityRole="button" onPress={() => onSelect(exercise)} style={styles.item}>
            <Text style={styles.itemText}>{exercise.name}</Text>
            <Text style={styles.itemCategories}>{exercise.categories.join(", ")}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12 },
  search: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  categories: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 16 },
  chipOn: { backgroundColor: "#222" },
  chipTextOn: { color: "#fff" },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderColor: "#ccc" },
  itemText: { fontSize: 18 },
  itemCategories: { color: "#666" },
  empty: { textAlign: "center", marginTop: 24 },
});
