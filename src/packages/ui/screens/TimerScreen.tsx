import {
  type Clock,
  type CueSettings,
  type Timer,
  TimerEngine,
  createCueNotifier,
} from "@abkworkout/core";
import type { CuePlayer } from "@abkworkout/platform";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FavoriteButton } from "./FavoriteButton";
import { PHASE_LABELS } from "./phaseLabels";
import { useWideLayout } from "./useWideLayout";

const TICK_MS = 200;
const ALL_CUES: CueSettings = { sound: true, vibration: true };

/** Formats seconds as m:ss; a part of a second counts as a full one. */
function formatTime(seconds: number): string {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function Button({ label, accessibilityLabel, onPress }: { label: string; accessibilityLabel?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

interface TimerScreenProps {
  timers: Timer[];
  clock?: Clock;
  /** Plays the cues at each Phase change; without it the Timer runs silently. */
  cuePlayer?: CuePlayer;
  cueSettings?: CueSettings;
  /** Shows a New Timer button when given. */
  onNew?: () => void;
  /** Shows an Edit button on every Timer when given. */
  onEdit?: (timer: Timer) => void;
  /** Shows a Delete button on every Custom Timer when given. */
  onDelete?: (timer: Timer) => void;
  /** Opens this Timer ready to start instead of the list. */
  initial?: Timer;
  /** The Favorite ids; with `onToggleFavorite` every Timer gets a heart. */
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
}

/** Lists the Timers; the picked one runs with a countdown, Phase, Round and Cycle, and the screen stays awake. */
export function TimerScreen({
  timers,
  clock = Date,
  cuePlayer,
  cueSettings = ALL_CUES,
  onNew,
  onEdit,
  onDelete,
  initial,
  favorites = [],
  onToggleFavorite,
}: TimerScreenProps) {
  const wide = useWideLayout();
  const [picked, setPicked] = useState<{ timer: Timer; engine: TimerEngine } | undefined>(
    initial ? { timer: initial, engine: new TimerEngine(initial, clock) } : undefined,
  );
  const [, setTick] = useState(0);
  const redraw = () => setTick((tick) => tick + 1);

  const state = picked?.engine.getState();
  const running = state?.status === "running";

  const active = state?.status === "running" || state?.status === "paused";

  const notify = useMemo(() => (cuePlayer ? createCueNotifier(cuePlayer) : undefined), [cuePlayer]);
  useEffect(() => {
    if (state) notify?.(state, cueSettings);
  });

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(redraw, TICK_MS);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!active) return;
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, [active]);

  const run = (action: "start" | "pause" | "resume" | "stop") => {
    picked?.engine[action]();
    redraw();
  };

  if (!picked || !state) {
    return (
      <View style={styles.screen}>
        {timers.map((item) => (
          <View key={item.id} style={styles.listRow}>
            <Pressable accessibilityRole="button" onPress={() => setPicked({ timer: item, engine: new TimerEngine(item, clock) })} style={styles.item}>
              <Text style={styles.itemText}>{item.name}</Text>
            </Pressable>
            {onToggleFavorite ? (
              <FavoriteButton
                name={item.name}
                isFavorite={favorites.includes(item.id)}
                onToggle={() => onToggleFavorite(item.id)}
              />
            ) : null}
            {onEdit ? <Button label="Edit" accessibilityLabel={`Edit ${item.name}`} onPress={() => onEdit(item)} /> : null}
            {onDelete && item.origin === "custom" ? (
              <Button label="Delete" accessibilityLabel={`Delete ${item.name}`} onPress={() => onDelete(item)} />
            ) : null}
          </View>
        ))}
        {onNew ? <Button label="New Timer" onPress={onNew} /> : null}
      </View>
    );
  }

  const { timer } = picked;
  return (
    <View style={styles.screen}>
      <Text style={styles.name}>{timer.name}</Text>
      {state.status === "finished" ? <Text style={styles.phase}>Finished</Text> : null}
      {active && state.phase ? <Text style={[styles.phase, wide && styles.phaseWide]}>{PHASE_LABELS[state.phase]}</Text> : null}
      {active ? <Text style={[styles.countdown, wide && styles.countdownWide]}>{formatTime(state.timeLeft)}</Text> : null}
      {active && state.round > 0 ? <Text>{`Round ${state.round} of ${timer.rounds}`}</Text> : null}
      {active && state.cycle > 0 ? <Text>{`Cycle ${state.cycle} of ${timer.cycles}`}</Text> : null}
      <View style={styles.buttons}>
        {state.status === "running" ? <Button label="Pause" onPress={() => run("pause")} /> : null}
        {state.status === "paused" ? <Button label="Resume" onPress={() => run("resume")} /> : null}
        {active ? (
          <Button label="Stop" onPress={() => run("stop")} />
        ) : (
          <>
            <Button label="Start" onPress={() => run("start")} />
            <Button label="Change Timer" onPress={() => setPicked(undefined)} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, gap: 8 },
  listRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  item: { padding: 16, borderWidth: 1, borderRadius: 8, minWidth: 240, alignItems: "center" },
  itemText: { fontSize: 18 },
  name: { fontSize: 20, fontWeight: "600" },
  phase: { fontSize: 28 },
  phaseWide: { fontSize: 44 },
  countdownWide: { fontSize: 180 },
  countdown: { fontSize: 96, fontWeight: "700", fontVariant: ["tabular-nums"] },
  buttons: { flexDirection: "row", gap: 16, marginTop: 24 },
  button: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8, backgroundColor: "#222" },
  buttonText: { color: "#fff", fontSize: 18 },
});
