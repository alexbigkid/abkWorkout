import type { CueSettings, CustomRepository, Timer } from "@abkworkout/core";
import type { CuePlayer } from "@abkworkout/platform";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { TimerEditor } from "./TimerEditor";
import { TimerScreen } from "./TimerScreen";

interface TimerTabProps {
  repository: Pick<CustomRepository<Timer>, "list" | "save">;
  newId: () => string;
  /** Deletes a Timer; a rejection shows its message (for example "Used by 2 Exercises"). Without it there is no Delete button. */
  onDelete?: (id: string) => Promise<void>;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  cuePlayer?: CuePlayer;
  cueSettings?: CueSettings;
}

/** Lists the Timers and opens the editor to create or edit one; storage failures are shown as text. */
export function TimerTab({ repository, newId, onDelete, favorites, onToggleFavorite, cuePlayer, cueSettings }: TimerTabProps) {
  const [timers, setTimers] = useState<Timer[]>([]);
  // `undefined`: the editor is closed; `null`: it creates a new Timer.
  const [editing, setEditing] = useState<Timer | null>();
  const [error, setError] = useState<string>();

  const reload = useCallback(
    () =>
      repository.list().then(
        (list) => setTimers(list),
        () => setError("The Timers could not be loaded."),
      ),
    [repository],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const save = (timer: Timer) =>
    repository.save(timer).then(
      () => {
        setError(undefined);
        setEditing(undefined);
        return reload();
      },
      () => setError("The Timer could not be saved."),
    );

  const remove = (timer: Timer) =>
    onDelete?.(timer.id).then(
      () => {
        setError(undefined);
        return reload();
      },
      (failure: unknown) => setError(failure instanceof Error ? failure.message : "The Timer could not be deleted."),
    );

  return (
    <View style={styles.tab}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {editing !== undefined ? (
        <TimerEditor timer={editing ?? undefined} newId={newId} onSave={save} onCancel={() => setEditing(undefined)} />
      ) : (
        <TimerScreen
          timers={timers}
          onNew={() => setEditing(null)}
          onEdit={setEditing}
          onDelete={onDelete ? remove : undefined}
          favorites={favorites}
          onToggleFavorite={onToggleFavorite}
          cuePlayer={cuePlayer}
          cueSettings={cueSettings}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1 },
  error: { color: "#b00020", padding: 16 },
});
