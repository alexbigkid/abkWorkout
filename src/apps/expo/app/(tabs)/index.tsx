import {
  type CueSettings,
  builtinContent,
  createCueSettingsRepository,
  createFavoritesRepository,
  createTimerRepository,
  withBuiltin,
} from "@abkworkout/core";
import { nativeCuePlayer, nativeStorage } from "@abkworkout/platform";
import { TimerTab, useFavorites } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const timerRepository = withBuiltin(builtinContent.timers, createTimerRepository(nativeStorage, ignoreLog));
const favoritesRepository = createFavoritesRepository(nativeStorage, ignoreLog);
const cueSettingsRepository = createCueSettingsRepository(nativeStorage, ignoreLog);
const newId = () => `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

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
      favorites={favorites}
      onToggleFavorite={toggle}
      cuePlayer={nativeCuePlayer}
      cueSettings={cueSettings}
    />
  );
}
