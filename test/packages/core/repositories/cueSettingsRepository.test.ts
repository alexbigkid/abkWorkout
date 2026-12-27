import { createCueSettingsRepository } from "@abkworkout/core";
import { MemoryStorage } from "@abkworkout/platform/storage/memoryStorage";

describe("createCueSettingsRepository", () => {
  const log = jest.fn();

  it("turns sound and vibration on by default", async () => {
    const repository = createCueSettingsRepository(new MemoryStorage(), log);
    expect(await repository.load()).toEqual({ sound: true, vibration: true });
  });

  it("remembers the choice", async () => {
    const storage = new MemoryStorage();
    await createCueSettingsRepository(storage, log).save({ sound: false, vibration: true });
    expect(await createCueSettingsRepository(storage, log).load()).toEqual({
      sound: false,
      vibration: true,
    });
  });

  it("falls back to the defaults and logs when the stored data is broken", async () => {
    const storage = new MemoryStorage();
    await storage.setItem("cue.settings", "{nope");
    expect(await createCueSettingsRepository(storage, log).load()).toEqual({
      sound: true,
      vibration: true,
    });
    expect(log).toHaveBeenCalled();
  });
});
