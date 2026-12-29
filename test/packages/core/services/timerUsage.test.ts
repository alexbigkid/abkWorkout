import { type Exercise, deleteTimer, timerUseCount } from "@abkworkout/core";

const base: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["arms"],
  demo: "",
  videoLink: "",
};
const exercises: Exercise[] = [
  { ...base, id: "e1", timerId: "t1" },
  { ...base, id: "e2", timerId: "t1" },
  { ...base, id: "e3", timerId: "t2" },
  { ...base, id: "e4" },
];

describe("timerUseCount", () => {
  it("counts the Exercises that refer to the Timer", () => {
    expect(timerUseCount("t1", exercises)).toBe(2);
    expect(timerUseCount("t2", exercises)).toBe(1);
  });

  it("is 0 for a Timer no Exercise uses", () => {
    expect(timerUseCount("t3", exercises)).toBe(0);
  });
});

describe("deleteTimer", () => {
  it("deletes a Timer no Exercise uses", async () => {
    const remove = jest.fn(async () => undefined);
    await deleteTimer({ remove }, exercises, "t3");
    expect(remove).toHaveBeenCalledWith("t3");
  });

  it("blocks the delete of a Timer used by Exercises", async () => {
    const remove = jest.fn(async () => undefined);
    await expect(deleteTimer({ remove }, exercises, "t1")).rejects.toThrow("Used by 2 Exercises");
    expect(remove).not.toHaveBeenCalled();
  });
});
