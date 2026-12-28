import type { FavoritesRepository } from "@abkworkout/core";
import { useCallback, useState } from "react";

/** Holds the Favorite ids; `reload` reads them again, `toggle` marks or unmarks one. A storage failure keeps the list as it is. */
export function useFavorites(repository: FavoritesRepository) {
  const [favorites, setFavorites] = useState<string[]>([]);

  const reload = useCallback(() => {
    repository.list().then(setFavorites, () => undefined);
  }, [repository]);

  const toggle = useCallback(
    (id: string) => {
      // Decide from the stored ids, not the rendered ones, so quick taps do not repeat the same change.
      repository
        .list()
        .then((ids) => (ids.includes(id) ? repository.remove(id) : repository.add(id)))
        .then(reload, () => undefined);
    },
    [repository, reload],
  );

  return { favorites, reload, toggle };
}
