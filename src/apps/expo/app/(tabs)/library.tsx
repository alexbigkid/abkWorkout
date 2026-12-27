import { type Exercise, builtinContent, createExerciseRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { LibraryScreen } from "@abkworkout/ui";
import { type Href, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));

export default function LibraryTab() {
  const router = useRouter();
  const [exercises, setExercises] = useState<Exercise[]>(builtinContent.exercises);

  // Reload on every visit so a new Custom Exercise shows up.
  useFocusEffect(
    useCallback(() => {
      // On a storage failure the Library keeps showing the list it already has.
      exerciseRepository
        .list()
        .then(setExercises)
        .catch(() => undefined);
    }, []),
  );

  return (
    <LibraryScreen
      exercises={exercises}
      onSelect={(exercise) => router.push(`/exercise/${exercise.id}` as Href)}
    />
  );
}
