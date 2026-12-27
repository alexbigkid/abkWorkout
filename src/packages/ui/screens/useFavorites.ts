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
      const change = favorites.includes(id) ? repository.remove(id) : repository.add(id);
      change.then(reload, () => undefined);
    },
    [favorites, repository, reload],
  );

  return { favorites, reload, toggle };
}
