import { type Timer, builtinContent, createTimerRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { TimerEditor, TimerScreen } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const timerRepository = withBuiltin(builtinContent.timers, createTimerRepository(nativeStorage, ignoreLog));
const newId = () => `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function TimerTab() {
  const [timers, setTimers] = useState<Timer[]>(builtinContent.timers);
  // `undefined`: the editor is closed; `null`: it creates a new Timer.
  const [editing, setEditing] = useState<Timer | null>();

  // On a storage failure the tab keeps showing the list it already has.
  const reload = useCallback(() => {
    timerRepository
      .list()
      .then(setTimers)
      .catch(() => undefined);
  }, []);

  useFocusEffect(reload);

  if (editing !== undefined) {
    return (
      <TimerEditor
        timer={editing ?? undefined}
        newId={newId}
        onSave={(timer) =>
          timerRepository.save(timer).then(
            () => {
              setEditing(undefined);
              reload();
            },
            () => undefined,
          )
        }
        onCancel={() => setEditing(undefined)}
      />
    );
  }

  return <TimerScreen timers={timers} onNew={() => setEditing(null)} onEdit={setEditing} />;
}
