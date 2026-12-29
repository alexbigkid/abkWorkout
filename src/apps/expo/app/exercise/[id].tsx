import type { Exercise } from "@abkworkout/core";
import { ExerciseScreen } from "@abkworkout/ui";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text } from "react-native";
import { exerciseRepository } from "../../exerciseRepository";

export default function ExerciseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise, setExercise] = useState<Exercise | undefined>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    exerciseRepository
      .get(id)
      .then((found) => (found ? setExercise(found) : setFailed(true)))
      .catch(() => setFailed(true));
  }, [id]);

  if (exercise) return <ExerciseScreen exercise={exercise} />;
  return <Text>{failed ? "This Exercise cannot be found." : "Loading..."}</Text>;
}
