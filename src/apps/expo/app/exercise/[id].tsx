import type { Exercise, Timer } from "@abkworkout/core";
import { ExerciseScreen } from "@abkworkout/ui";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Text } from "react-native";
import { attachmentRepository, listExercises } from "../../exerciseRepository";
import { timerRepository } from "../../timerRepository";

export default function ExerciseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | undefined>();
  const [timers, setTimers] = useState<Timer[]>([]);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      Promise.all([listExercises(), timerRepository.list()])
        .then(([exercises, allTimers]) => {
          const found = exercises.find((item) => item.id === id);
          if (!found) return setFailed(true);
          setExercise(found);
          setTimers(allTimers);
        })
        .catch(() => setFailed(true)),
    [id],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const attach = (timerId: string | undefined) =>
    (timerId === undefined ? attachmentRepository.detach(id) : attachmentRepository.attach(id, timerId))
      .then(load)
      .catch(() => setFailed(true));

  if (exercise) return <ExerciseScreen exercise={exercise} timers={timers} onAttach={(timerId) => void attach(timerId)} />;
  return <Text>{failed ? "This Exercise cannot be found." : "Loading..."}</Text>;
}
