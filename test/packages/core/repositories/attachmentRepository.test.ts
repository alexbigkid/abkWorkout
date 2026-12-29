import { type Exercise, applyAttachments, createAttachmentRepository } from "@abkworkout/core";
import { MemoryStorage } from "@abkworkout/platform/storage/memoryStorage";

const log = () => undefined;
const exercise: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["arms"],
  demo: "",
  videoLink: "",
  timerId: "t1",
};

describe("attachment repository", () => {
  it("attaches a Timer and loads the attachment", async () => {
    const repository = createAttachmentRepository(new MemoryStorage(), log);
    await repository.attach("e2", "t2");
    expect(await repository.load()).toEqual({ e2: "t2" });
  });

  it("removes the Timer from an Exercise", async () => {
    const repository = createAttachmentRepository(new MemoryStorage(), log);
    await repository.attach("e1", "t2");
    await repository.detach("e1");
    expect(await repository.load()).toEqual({ e1: null });
  });

  it("ignores stored data that is not an attachment map", async () => {
    const storage = new MemoryStorage();
    await storage.setItem("exercise.timers", "[1]");
    expect(await createAttachmentRepository(storage, log).load()).toEqual({});
  });
});

describe("applyAttachments", () => {
  it("attaches a Timer to an Exercise that has none", () => {
    expect(applyAttachments([{ ...exercise, timerId: undefined }], { e1: "t2" })[0]?.timerId).toBe("t2");
  });

  it("replaces the Timer of a Built-in Exercise", () => {
    expect(applyAttachments([exercise], { e1: "t2" })[0]?.timerId).toBe("t2");
  });

  it("removes the Timer when the attachment is null", () => {
    expect(applyAttachments([exercise], { e1: null })[0]?.timerId).toBeUndefined();
  });

  it("keeps an Exercise without an attachment", () => {
    expect(applyAttachments([exercise], {})).toEqual([exercise]);
  });
});
