import {
  type Clock,
  type CueSettings,
  type PhaseName,
  type Timer,
  TimerEngine,
  createCueNotifier,
} from "@abkworkout/core";
import type { CuePlayer } from "@abkworkout/platform";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const TICK_MS = 200;
const ALL_CUES: CueSettings = { sound: true, vibration: true };

const PHASE_LABELS: Record<PhaseName, string> = {
  prepare: "Prepare",
  work: "Work",
  rest: "Rest",
  restBetweenCycles: "Rest between cycles",
  cooldown: "Cooldown",
};

/** Formats seconds as m:ss; a part of a second counts as a full one. */
function formatTime(seconds: number): string {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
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
}

/** Lists the Timers; the picked one runs with a countdown, Phase, Round and Cycle, and the screen stays awake. */
export function TimerScreen({ timers, clock = Date, cuePlayer, cueSettings = ALL_CUES }: TimerScreenProps) {
  const [picked, setPicked] = useState<{ timer: Timer; engine: TimerEngine }>();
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
          <Pressable key={item.id} accessibilityRole="button" onPress={() => setPicked({ timer: item, engine: new TimerEngine(item, clock) })} style={styles.item}>
            <Text style={styles.itemText}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
    );
  }

  const { timer } = picked;
  return (
    <View style={styles.screen}>
      <Text style={styles.name}>{timer.name}</Text>
      {state.status === "finished" ? <Text style={styles.phase}>Finished</Text> : null}
      {active && state.phase ? <Text style={styles.phase}>{PHASE_LABELS[state.phase]}</Text> : null}
      {active ? <Text style={styles.countdown}>{formatTime(state.timeLeft)}</Text> : null}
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
  item: { padding: 16, borderWidth: 1, borderRadius: 8, minWidth: 240, alignItems: "center" },
  itemText: { fontSize: 18 },
  name: { fontSize: 20, fontWeight: "600" },
  phase: { fontSize: 28 },
  countdown: { fontSize: 96, fontWeight: "700", fontVariant: ["tabular-nums"] },
  buttons: { flexDirection: "row", gap: 16, marginTop: 24 },
  button: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8, backgroundColor: "#222" },
  buttonText: { color: "#fff", fontSize: 18 },
});
