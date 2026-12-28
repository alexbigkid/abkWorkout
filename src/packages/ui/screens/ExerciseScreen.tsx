import type { Exercise } from "@abkworkout/core";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";

interface ExerciseScreenProps {
  exercise: Exercise;
}

const isHttps = (link: string) => link.startsWith("https://");

/** Shows an Exercise: name, Categories, demo and the video played from its link. */
export function ExerciseScreen({ exercise }: ExerciseScreenProps) {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.name}>{exercise.name}</Text>
      <Text style={styles.categories}>{exercise.categories.join(", ")}</Text>
      <Text style={styles.demo}>{exercise.demo}</Text>
      {videoFailed ? (
        <Text style={styles.message}>The video cannot be loaded. Check your internet connection.</Text>
      ) : isHttps(exercise.videoLink) ? (
        <View style={styles.video}>
          <WebView
            source={{ uri: exercise.videoLink }}
            onError={() => setVideoFailed(true)}
            onHttpError={() => setVideoFailed(true)}
          />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  name: { fontSize: 24, fontWeight: "600" },
  categories: { color: "#666" },
  demo: { fontSize: 16 },
  video: { aspectRatio: 16 / 9 },
  message: { color: "#a00" },
});
