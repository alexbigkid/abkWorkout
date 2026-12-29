import type { CueSettings, Exercise, Timer } from "@abkworkout/core";
import type { CuePlayer } from "@abkworkout/platform";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { TimerScreen } from "./TimerScreen";

interface ExerciseScreenProps {
  exercise: Exercise;
  /** The Timers that can be attached; with `onAttach` the screen offers attaching and removing. */
  timers?: Timer[];
  /** Called with the Timer id to attach, or `undefined` to remove the attached Timer. */
  onAttach?: (timerId: string | undefined) => void;
  cuePlayer?: CuePlayer;
  cueSettings?: CueSettings;
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const isHttps = (link: string) => link.startsWith("https://");

/** Shows an Exercise: name, Categories, demo and the video played from its link. */
export function ExerciseScreen({ exercise, timers = [], onAttach, cuePlayer, cueSettings }: ExerciseScreenProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [starting, setStarting] = useState(false);
  const attached = timers.find((timer) => timer.id === exercise.timerId);

  if (starting && attached) {
    return <TimerScreen timers={[attached]} initial={attached} cuePlayer={cuePlayer} cueSettings={cueSettings} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.name}>{exercise.name}</Text>
      <Text style={styles.categories}>{exercise.categories.join(", ")}</Text>
      <Text style={styles.demo}>{exercise.demo}</Text>
      {attached ? (
        <View style={styles.timer}>
          <Text>{`Timer: ${attached.name}`}</Text>
          <Button label="Start Timer" onPress={() => setStarting(true)} />
          {onAttach ? <Button label="Remove Timer" onPress={() => onAttach(undefined)} /> : null}
        </View>
      ) : null}
      {onAttach
        ? timers
            .filter((timer) => timer.id !== attached?.id)
            .map((timer) => <Button key={timer.id} label={`Attach ${timer.name}`} onPress={() => onAttach(timer.id)} />)
        : null}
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
  timer: { gap: 8 },
  button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: "#222", alignSelf: "flex-start" },
  buttonText: { color: "#fff", fontSize: 16 },
});
