import { MemoryStorage } from "@abkworkout/platform/storage/memoryStorage";

describe("MemoryStorage", () => {
  it("returns null for a key that was never set", async () => {
    expect(await new MemoryStorage().getItem("a")).toBeNull();
  });

  it("returns what was set and forgets what was removed", async () => {
    const storage = new MemoryStorage();
    await storage.setItem("a", "1");
    expect(await storage.getItem("a")).toBe("1");
    await storage.removeItem("a");
    expect(await storage.getItem("a")).toBeNull();
  });
});
