import { PHASE_NAMES, type PhaseName, type Timer, timerToSave, validateTimer } from "@abkworkout/core";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { PHASE_LABELS } from "./phaseLabels";

const DEFAULT_SECONDS = "30";

const PHASE_HELP: Record<PhaseName, string> = {
  prepare: "Countdown before the Timer starts, once.",
  work: "The time you do the exercise.",
  rest: "Recovery after each Work.",
  restBetweenCycles: "Recovery between two Cycles.",
  cooldown: "Wind-down at the end, once.",
};

const NEW_TIMER: Timer = { id: "", name: "", origin: "custom", phases: {}, rounds: 1, cycles: 1 };

/** Empty or non-numeric text is NaN, so validation rejects it. */
const toNumber = (text: string) => (text.trim() === "" ? Number.NaN : Number(text));

interface TimerEditorProps {
  /** The Timer to edit; a new Custom Timer when left out. */
  timer?: Timer;
  newId: () => string;
  onSave: (timer: Timer) => void;
  onCancel: () => void;
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

function Field({ label, help, value, onChange, onRemove }: {
  label: string;
  help?: string;
  value: string;
  onChange: (text: string) => void;
  onRemove?: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.label}>{label}</Text>
        {help ? <Text>{help}</Text> : null}
      </View>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} keyboardType="numeric" style={styles.input} />
      {onRemove ? (
        <Pressable accessibilityLabel={`Remove ${label}`} accessibilityRole="button" onPress={onRemove}>
          <Text style={styles.remove}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Creates or edits a Custom Timer as a list of its parts; a Built-in Timer is saved as a Custom copy. */
export function TimerEditor({ timer = NEW_TIMER, newId, onSave, onCancel }: TimerEditorProps) {
  const [name, setName] = useState(timer.name);
  const [phases, setPhases] = useState<Partial<Record<PhaseName, string>>>(
    Object.fromEntries(Object.entries(timer.phases).map(([phase, seconds]) => [phase, String(seconds)])),
  );
  const [rounds, setRounds] = useState(String(timer.rounds));
  const [cycles, setCycles] = useState(String(timer.cycles));
  const [errors, setErrors] = useState<string[]>([]);

  const used = PHASE_NAMES.filter((phase) => phases[phase] !== undefined);
  const left = PHASE_NAMES.filter((phase) => phases[phase] === undefined);

  const setPhase = (phase: PhaseName, text: string | undefined) =>
    setPhases((current) => {
      const next = { ...current };
      if (text === undefined) delete next[phase];
      else next[phase] = text;
      return next;
    });

  const save = () => {
    const edited: Timer = {
      ...timer,
      name,
      phases: Object.fromEntries(used.map((phase) => [phase, toNumber(phases[phase] ?? "")])),
      rounds: toNumber(rounds),
      cycles: toNumber(cycles),
    };
    const found = validateTimer(edited);
    setErrors(found);
    if (found.length > 0) return;
    const id = newId();
    onSave(timerToSave(timer.id === "" ? { ...edited, id } : edited, id));
  };

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <TextInput accessibilityLabel="Name" value={name} onChangeText={setName} placeholder="Timer name" style={styles.name} />
      {used.map((phase) => (
        <Field
          key={phase}
          label={PHASE_LABELS[phase]}
          help={PHASE_HELP[phase]}
          value={phases[phase] ?? ""}
          onChange={(text) => setPhase(phase, text)}
          onRemove={() => setPhase(phase, undefined)}
        />
      ))}
      <Field label="Rounds" help="Work and Rest repeated in one Cycle." value={rounds} onChange={setRounds} />
      <Field label="Cycles" help="How often the Rounds are repeated." value={cycles} onChange={setCycles} />
      <View style={styles.adds}>
        {left.map((phase) => (
          <Button key={phase} label={`Add ${PHASE_LABELS[phase]}`} onPress={() => setPhase(phase, DEFAULT_SECONDS)} />
        ))}
      </View>
      {errors.map((error) => (
        <Text key={error} style={styles.error}>
          {error}
        </Text>
      ))}
      <View style={styles.adds}>
        <Button label="Save" onPress={save} />
        <Button label="Cancel" onPress={onCancel} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  name: { fontSize: 20, fontWeight: "600", borderBottomWidth: 1, paddingVertical: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  rowText: { flex: 1 },
  label: { fontSize: 16, fontWeight: "600" },
  input: { borderWidth: 1, borderRadius: 6, minWidth: 64, padding: 8, textAlign: "right" },
  remove: { fontSize: 18, padding: 4 },
  adds: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  button: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: "#222" },
  buttonText: { color: "#fff", fontSize: 16 },
  error: { color: "#b00020" },
});
