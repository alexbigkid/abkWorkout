import { type Exercise, builtinContent, createExerciseRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { ExerciseScreen } from "@abkworkout/ui";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text } from "react-native";

const ignoreLog = () => undefined;
const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));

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
  return failed ? <Text>This Exercise cannot be found.</Text> : null;
}
