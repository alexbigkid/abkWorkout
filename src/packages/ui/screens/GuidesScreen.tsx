import {
  CATEGORIES,
  type Category,
  type Exercise,
  type Guide,
  groupGuidesByCategory,
  validateGuide,
} from "@abkworkout/core";
import { useState } from "react";
import { FavoriteButton } from "./FavoriteButton";
import { useWideLayout } from "./useWideLayout";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

interface GuidesScreenProps {
  guides: Guide[];
  exercises: Exercise[];
  onSave: (guide: Guide) => void;
  onDelete: (id: string) => void;
  /** The Favorite ids; with `onToggleFavorite` every Guide gets a heart. */
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  /** Creates the id of a new Custom Guide; defaults to a time based id. */
  newId?: () => string;
}

type Mode = { kind: "list" } | { kind: "detail"; guide: Guide } | { kind: "edit"; guide: Guide };

const defaultNewId = () => `custom-guide-${Date.now()}`;

const newGuide = (id: string): Guide => ({
  id,
  name: "",
  origin: "custom",
  categories: [],
  exerciseIds: [],
});

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.button}>
      <Text>{label}</Text>
    </Pressable>
  );
}

/** Lists Guides grouped by Category, shows a Guide and lets the user create, edit and delete Custom Guides. */
export function GuidesScreen({
  guides,
  exercises,
  onSave,
  onDelete,
  favorites = [],
  onToggleFavorite,
  newId = defaultNewId,
}: GuidesScreenProps) {
  const wide = useWideLayout();
  const [view, setView] = useState<Mode>({ kind: "list" });
  const nameOf = (id: string) => exercises.find((exercise) => exercise.id === id)?.name ?? id;
  const toList = () => setView({ kind: "list" });
  const heart = (guide: Guide) =>
    onToggleFavorite ? (
      <FavoriteButton
        name={guide.name}
        isFavorite={favorites.includes(guide.id)}
        onToggle={() => onToggleFavorite(guide.id)}
      />
    ) : null;

  const detailOf = (guide: Guide) => (
      <ScrollView contentContainerStyle={styles.screen}>
        {wide ? null : <Button label="Back" onPress={toList} />}
        <Text style={styles.title}>{guide.name}</Text>
        {heart(guide)}
        <Text style={styles.muted}>{guide.categories.join(", ")}</Text>
        {guide.exerciseIds.map((id, index) => (
          <Text key={`${id}-${index}`} style={styles.itemText}>{`${index + 1}. ${nameOf(id)}`}</Text>
        ))}
        {guide.origin === "custom" && (
          <View style={styles.row}>
            <Button label="Edit" onPress={() => setView({ kind: "edit", guide })} />
            <Button
              label="Delete"
              onPress={() => {
                onDelete(guide.id);
                toList();
              }}
            />
          </View>
        )}
      </ScrollView>
  );

  const list = (
    <ScrollView style={wide ? styles.listPane : undefined} contentContainerStyle={styles.screen}>
      <Button label="New Guide" onPress={() => setView({ kind: "edit", guide: newGuide(newId()) })} />
      {groupGuidesByCategory(guides).map(({ category, guides: inCategory }) => (
        <View key={category}>
          <Text style={styles.heading}>{category}</Text>
          {inCategory.map((guide) => (
            <View key={guide.id} style={styles.listRow}>
              <Pressable onPress={() => setView({ kind: "detail", guide })} style={styles.item}>
                <Text style={styles.itemText}>{guide.name}</Text>
              </Pressable>
              {heart(guide)}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );

  const pane =
    view.kind === "detail" ? (
      detailOf(view.guide)
    ) : view.kind === "edit" ? (
      <GuideEditor
        key={view.guide.id}
        guide={view.guide}
        exercises={exercises}
        nameOf={nameOf}
        onCancel={toList}
        onSave={(guide) => {
          onSave(guide);
          toList();
        }}
      />
    ) : null;

  if (!wide) return pane ?? list;

  return (
    <View style={styles.wide}>
      {list}
      <View style={styles.detailPane}>{pane ?? <Text style={styles.muted}>Select a Guide</Text>}</View>
    </View>
  );
}

interface GuideEditorProps {
  guide: Guide;
  exercises: Exercise[];
  nameOf: (id: string) => string;
  onSave: (guide: Guide) => void;
  onCancel: () => void;
}

function GuideEditor({ guide, exercises, nameOf, onSave, onCancel }: GuideEditorProps) {
  const [draft, setDraft] = useState(guide);
  const [errors, setErrors] = useState<string[]>([]);

  const toggle = (category: Category) =>
    setDraft({
      ...draft,
      categories: draft.categories.includes(category)
        ? draft.categories.filter((c) => c !== category)
        : [...draft.categories, category],
    });

  const move = (index: number, by: number) => {
    const ids = [...draft.exerciseIds];
    ids.splice(index + by, 0, ...ids.splice(index, 1));
    setDraft({ ...draft, exerciseIds: ids });
  };

  const save = () => {
    const found = validateGuide(draft);
    setErrors(found);
    if (found.length === 0) onSave(draft);
  };

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <TextInput
        value={draft.name}
        onChangeText={(name) => setDraft({ ...draft, name })}
        placeholder="Guide name"
        style={styles.input}
      />
      <View style={styles.row}>
        {CATEGORIES.map((category) => (
          <Pressable
            key={category}
            accessibilityRole="button"
            accessibilityState={{ selected: draft.categories.includes(category) }}
            onPress={() => toggle(category)}
            style={[styles.chip, draft.categories.includes(category) && styles.chipOn]}
          >
            <Text style={draft.categories.includes(category) ? styles.chipTextOn : undefined}>{category}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.heading}>Exercises</Text>
      {draft.exerciseIds.map((id, index) => (
        <View key={`${id}-${index}`} style={styles.row}>
          <Text style={styles.itemText}>{`${index + 1}. ${nameOf(id)}`}</Text>
          {index > 0 && <Button label={`Move ${nameOf(id)} up`} onPress={() => move(index, -1)} />}
          {index < draft.exerciseIds.length - 1 && (
            <Button label={`Move ${nameOf(id)} down`} onPress={() => move(index, 1)} />
          )}
          <Button
            label={`Remove ${nameOf(id)}`}
            onPress={() => setDraft({ ...draft, exerciseIds: draft.exerciseIds.filter((_, i) => i !== index) })}
          />
        </View>
      ))}
      <Text style={styles.heading}>Add an Exercise</Text>
      <View style={styles.row}>
        {exercises.map((exercise) => (
          <Button
            key={exercise.id}
            label={`Add ${exercise.name}`}
            onPress={() => setDraft({ ...draft, exerciseIds: [...draft.exerciseIds, exercise.id] })}
          />
        ))}
      </View>
      {errors.map((error) => (
        <Text key={error} style={styles.error}>
          {error}
        </Text>
      ))}
      <View style={styles.row}>
        <Button label="Save" onPress={save} />
        <Button label="Cancel" onPress={onCancel} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  wide: { flex: 1, flexDirection: "row" },
  listPane: { flex: 1, borderRightWidth: 1, borderColor: "#ccc" },
  detailPane: { flex: 1 },
  title: { fontSize: 24, fontWeight: "bold" },
  muted: { color: "#666" },
  heading: { fontSize: 16, fontWeight: "bold", textTransform: "capitalize", marginTop: 8 },
  listRow: { flexDirection: "row", alignItems: "center" },
  item: { flex: 1, paddingVertical: 12, borderBottomWidth: 1, borderColor: "#ccc" },
  itemText: { fontSize: 18 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  button: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 8 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 16 },
  chipOn: { backgroundColor: "#222" },
  chipTextOn: { color: "#fff" },
  error: { color: "#b00020" },
});
