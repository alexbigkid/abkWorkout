import { type Exercise, builtinContent, createExerciseRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { LibraryScreen } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));

export default function LibraryTab() {
  const [exercises, setExercises] = useState<Exercise[]>(builtinContent.exercises);

  // Reload on every visit so a new Custom Exercise shows up.
  useFocusEffect(
    useCallback(() => {
      void exerciseRepository.list().then(setExercises);
    }, []),
  );

  return <LibraryScreen exercises={exercises} />;
}
