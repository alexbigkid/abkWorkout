import type { CustomRepository } from "./customRepository";

/** Lists Built-in items next to the Custom ones; a Built-in item cannot be updated or deleted. */
export function withBuiltin<T extends { id: string }>(
  builtin: readonly T[],
  custom: CustomRepository<T>,
): CustomRepository<T> {
  const isBuiltin = (id: string) => builtin.some((item) => item.id === id);

  return {
    async list() {
      return [...builtin, ...(await custom.list())];
    },
    async get(id) {
      return builtin.find((item) => item.id === id) ?? custom.get(id);
    },
    async save(item) {
      if (isBuiltin(item.id)) throw new Error(`Built-in item "${item.id}" cannot be updated`);
      await custom.save(item);
    },
    async remove(id) {
      if (isBuiltin(id)) throw new Error(`Built-in item "${id}" cannot be deleted`);
      await custom.remove(id);
    },
  };
}
