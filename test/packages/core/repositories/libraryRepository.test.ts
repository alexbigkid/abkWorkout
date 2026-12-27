import { type Timer, createTimerRepository, withBuiltin } from "@abkworkout/core";
import { MemoryStorage } from "@abkworkout/platform/storage/memoryStorage";

const builtin: Timer = {
  id: "b1",
  name: "Tabata",
  origin: "builtin",
  phases: { work: 20, rest: 10 },
  rounds: 8,
  cycles: 1,
};

const custom: Timer = { ...builtin, id: "c1", name: "Mine", origin: "custom" };

describe("withBuiltin", () => {
  const log = () => undefined;
  let repository: ReturnType<typeof withBuiltin<Timer>>;

  beforeEach(() => {
    repository = withBuiltin([builtin], createTimerRepository(new MemoryStorage(), log));
  });

  it("lists Built-in items next to Custom items", async () => {
    await repository.save(custom);
    expect(await repository.list()).toEqual([builtin, custom]);
  });

  it("gets a Built-in item by id", async () => {
    expect(await repository.get("b1")).toEqual(builtin);
  });

  it("refuses to update a Built-in item", async () => {
    await expect(repository.save({ ...builtin, name: "Changed" })).rejects.toThrow(/Built-in/);
    expect(await repository.get("b1")).toEqual(builtin);
  });

  it("refuses to delete a Built-in item", async () => {
    await expect(repository.remove("b1")).rejects.toThrow(/Built-in/);
    expect(await repository.get("b1")).toEqual(builtin);
  });

  it("still saves and removes Custom items", async () => {
    await repository.save(custom);
    await repository.remove("c1");
    expect(await repository.list()).toEqual([builtin]);
  });
});
