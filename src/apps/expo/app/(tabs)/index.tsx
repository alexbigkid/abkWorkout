import { builtinContent, createFavoritesRepository, createTimerRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { TimerTab, useFavorites } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";

const ignoreLog = () => undefined;
const timerRepository = withBuiltin(builtinContent.timers, createTimerRepository(nativeStorage, ignoreLog));
const favoritesRepository = createFavoritesRepository(nativeStorage, ignoreLog);
const newId = () => `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function TimerTabRoute() {
  const { favorites, reload, toggle } = useFavorites(favoritesRepository);
  useFocusEffect(reload);

  return <TimerTab repository={timerRepository} newId={newId} favorites={favorites} onToggleFavorite={toggle} />;
}
