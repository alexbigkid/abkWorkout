import {
  type Exercise,
  type Guide,
  type Timer,
  createExerciseRepository,
  createFavoritesRepository,
  createGuideRepository,
  createTimerRepository,
} from "@abkworkout/core";
import { MemoryStorage } from "@abkworkout/platform/storage/memoryStorage";

const timer: Timer = {
  id: "t1",
  name: "Tabata",
  origin: "custom",
  phases: { work: 20, rest: 10 },
  rounds: 8,
  cycles: 1,
};

const exercise: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "custom",
  categories: ["arms"],
  demo: "pushup.gif",
  videoLink: "https://example.com/pushup",
  timerId: "t1",
};

const guide: Guide = {
  id: "g1",
  name: "Upper body",
  origin: "custom",
  categories: ["upper body"],
  exerciseIds: ["e1"],
};

describe("Custom repositories", () => {
  let storage: MemoryStorage;
  let logged: string[];
  const log = (message: string): void => {
    logged.push(message);
  };

  beforeEach(() => {
    storage = new MemoryStorage();
    logged = [];
  });

  it("creates, reads, updates and deletes a Custom Timer", async () => {
    const repo = createTimerRepository(storage, log);
    expect(await repo.list()).toEqual([]);

    await repo.save(timer);
    expect(await repo.get("t1")).toEqual(timer);

    await repo.save({ ...timer, name: "Tabata 2" });
    expect(await repo.list()).toEqual([{ ...timer, name: "Tabata 2" }]);

    await repo.remove("t1");
    expect(await repo.list()).toEqual([]);
    expect(await repo.get("t1")).toBeUndefined();
  });

  it("creates, reads, updates and deletes a Custom Exercise", async () => {
    const repo = createExerciseRepository(storage, log);
    await repo.save(exercise);
    await repo.save({ ...exercise, name: "Wide push-up" });
    expect(await repo.list()).toEqual([{ ...exercise, name: "Wide push-up" }]);
    await repo.remove("e1");
    expect(await repo.list()).toEqual([]);
  });

  it("creates, reads, updates and deletes a Custom Guide", async () => {
    const repo = createGuideRepository(storage, log);
    await repo.save(guide);
    await repo.save({ ...guide, name: "Arms" });
    expect(await repo.list()).toEqual([{ ...guide, name: "Arms" }]);
    await repo.remove("g1");
    expect(await repo.list()).toEqual([]);
  });

  it("keeps the data in the storage, so a new repository sees it after a restart", async () => {
    await createTimerRepository(storage, log).save(timer);
    expect(await createTimerRepository(storage, log).list()).toEqual([timer]);
  });

  it("refuses to save an invalid item or a Built-in one", async () => {
    const repo = createTimerRepository(storage, log);
    await expect(repo.save({ ...timer, name: "" })).rejects.toThrow("name must not be empty");
    await expect(repo.save({ ...timer, origin: "builtin" })).rejects.toThrow("Custom");
    expect(await repo.list()).toEqual([]);
  });

  it("skips and logs a stored item that fails validation", async () => {
    await storage.setItem(
      "custom.timers",
      JSON.stringify([timer, { ...timer, id: "t2", rounds: 0 }, { id: "t3" }, null]),
    );
    const repo = createTimerRepository(storage, log);
    expect(await repo.list()).toEqual([timer]);
    expect(logged).toHaveLength(3);
  });

  it("returns an empty list and logs when the stored text is not valid JSON", async () => {
    await storage.setItem("custom.guides", "{broken");
    expect(await createGuideRepository(storage, log).list()).toEqual([]);
    expect(logged).toHaveLength(1);
  });

  it("keeps a skipped item in the storage when another item is saved", async () => {
    const broken = { ...timer, id: "t2", rounds: 0 };
    await storage.setItem("custom.timers", JSON.stringify([broken]));
    await createTimerRepository(storage, log).save(timer);
    expect(JSON.parse((await storage.getItem("custom.timers")) ?? "[]")).toEqual([broken, timer]);
  });
});

describe("Favorites repository", () => {
  it("adds, lists and removes Favorites and survives a restart", async () => {
    const storage = new MemoryStorage();
    const repo = createFavoritesRepository(storage, () => undefined);
    await repo.add("t1");
    await repo.add("t1");
    await repo.add("e1");
    expect(await createFavoritesRepository(storage, () => undefined).list()).toEqual(["t1", "e1"]);
    await repo.remove("t1");
    expect(await repo.list()).toEqual(["e1"]);
  });
});
