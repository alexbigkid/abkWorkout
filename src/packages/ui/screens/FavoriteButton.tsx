import { Pressable, StyleSheet, Text } from "react-native";

interface FavoriteButtonProps {
  name: string;
  isFavorite: boolean;
  onToggle: () => void;
}

/** The heart that marks an item as a Favorite or removes the mark. */
export function FavoriteButton({ name, isFavorite, onToggle }: FavoriteButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Favorite ${name}`}
      accessibilityState={{ selected: isFavorite }}
      onPress={onToggle}
      style={styles.heart}
    >
      <Text style={styles.text}>{isFavorite ? "♥" : "♡"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heart: { padding: 8 },
  text: { fontSize: 22 },
});
