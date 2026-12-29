import { type Exercise, builtinContent, createFavoritesRepository } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { LibraryScreen, useFavorites } from "@abkworkout/ui";
import { type Href, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { exerciseRepository } from "../../exerciseRepository";

const ignoreLog = () => undefined;
const favoritesRepository = createFavoritesRepository(nativeStorage, ignoreLog);

export default function LibraryTab() {
  const router = useRouter();
  const [exercises, setExercises] = useState<Exercise[]>(builtinContent.exercises);
  const { favorites, reload: reloadFavorites, toggle } = useFavorites(favoritesRepository);

  // Reload on every visit so a new Custom Exercise shows up.
  useFocusEffect(
    useCallback(() => {
      reloadFavorites();
      // On a storage failure the Library keeps showing the list it already has.
      exerciseRepository
        .list()
        .then(setExercises)
        .catch(() => undefined);
    }, [reloadFavorites]),
  );

  return (
    <LibraryScreen
      exercises={exercises}
      favorites={favorites}
      onToggleFavorite={toggle}
      onSelect={(exercise) => router.push(`/exercise/${exercise.id}` as Href)}
    />
  );
}
