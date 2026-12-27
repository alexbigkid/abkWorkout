import {
  type Exercise,
  type Guide,
  type Timer,
  builtinContent,
  createExerciseRepository,
  createFavoritesRepository,
  createGuideRepository,
  createTimerRepository,
  withBuiltin,
} from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { FavoritesScreen, useFavorites } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const favoritesRepository = createFavoritesRepository(nativeStorage, ignoreLog);
const timerRepository = withBuiltin(builtinContent.timers, createTimerRepository(nativeStorage, ignoreLog));
const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));
const guideRepository = withBuiltin(builtinContent.guides, createGuideRepository(nativeStorage, ignoreLog));

export default function FavoritesTab() {
  const { favorites, reload: reloadFavorites, toggle } = useFavorites(favoritesRepository);
  const [timers, setTimers] = useState<Timer[]>(builtinContent.timers);
  const [exercises, setExercises] = useState<Exercise[]>(builtinContent.exercises);
  const [guides, setGuides] = useState<Guide[]>(builtinContent.guides);

  // On a storage failure the tab keeps showing the lists it already has.
  const reload = useCallback(() => {
    reloadFavorites();
    timerRepository.list().then(setTimers, () => undefined);
    exerciseRepository.list().then(setExercises, () => undefined);
    guideRepository.list().then(setGuides, () => undefined);
  }, [reloadFavorites]);

  useFocusEffect(reload);

  return (
    <FavoritesScreen
      favorites={favorites}
      timers={timers}
      exercises={exercises}
      guides={guides}
      onToggleFavorite={toggle}
    />
  );
}
