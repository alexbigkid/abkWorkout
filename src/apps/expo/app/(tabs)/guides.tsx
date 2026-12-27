import {
  type Exercise,
  type Guide,
  builtinContent,
  createExerciseRepository,
  createFavoritesRepository,
  createGuideRepository,
  withBuiltin,
} from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { GuidesScreen, useFavorites } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const guideRepository = withBuiltin(builtinContent.guides, createGuideRepository(nativeStorage, ignoreLog));
const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));
const favoritesRepository = createFavoritesRepository(nativeStorage, ignoreLog);

export default function GuidesTab() {
  const { favorites, reload: reloadFavorites, toggle } = useFavorites(favoritesRepository);
  const [guides, setGuides] = useState<Guide[]>(builtinContent.guides);
  const [exercises, setExercises] = useState<Exercise[]>(builtinContent.exercises);

  // On a storage failure the tab keeps showing the lists it already has.
  const reload = useCallback(() => {
    reloadFavorites();
    guideRepository
      .list()
      .then(setGuides)
      .catch(() => undefined);
    exerciseRepository
      .list()
      .then(setExercises)
      .catch(() => undefined);
  }, [reloadFavorites]);

  useFocusEffect(reload);

  return (
    <GuidesScreen
      guides={guides}
      exercises={exercises}
      onSave={(guide) => guideRepository.save(guide).then(reload, () => undefined)}
      favorites={favorites}
      onToggleFavorite={toggle}
      // A deleted Custom Guide leaves the Favorites too.
      onDelete={(id) =>
        guideRepository
          .remove(id)
          .then(() => favoritesRepository.remove(id))
          .catch(() => undefined)
          .then(reload)
      }
    />
  );
}
