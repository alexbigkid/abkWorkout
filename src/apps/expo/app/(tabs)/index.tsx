import {
  type CueSettings,
  createCueSettingsRepository,
  createFavoritesRepository,
  deleteTimer,
} from "@abkworkout/core";
import { nativeCuePlayer, nativeStorage } from "@abkworkout/platform";
import { TimerTab, useFavorites } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { listExercises } from "../../exerciseRepository";
import { timerRepository } from "../../timerRepository";

const ignoreLog = () => undefined;
const favoritesRepository = createFavoritesRepository(nativeStorage, ignoreLog);
const cueSettingsRepository = createCueSettingsRepository(nativeStorage, ignoreLog);
const newId = () => `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Deletes the Timer unless an Exercise still uses it. */
const onDelete = async (id: string) => deleteTimer(timerRepository, await listExercises(), id);

export default function TimerTabRoute() {
  const { favorites, reload: reloadFavorites, toggle } = useFavorites(favoritesRepository);
  const [cueSettings, setCueSettings] = useState<CueSettings>();

  useFocusEffect(
    useCallback(() => {
      reloadFavorites();
      void cueSettingsRepository.load().then(setCueSettings);
    }, [reloadFavorites]),
  );

  return (
    <TimerTab
      repository={timerRepository}
      newId={newId}
      onDelete={onDelete}
      favorites={favorites}
      onToggleFavorite={toggle}
      cuePlayer={nativeCuePlayer}
      cueSettings={cueSettings}
    />
  );
}
