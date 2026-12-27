import { type Timer, timerToSave } from "@abkworkout/core";

const builtin: Timer = {
  id: "t1",
  name: "Tabata",
  origin: "builtin",
  phases: { work: 20, rest: 10 },
  rounds: 8,
  cycles: 1,
};

describe("timerToSave", () => {
  it("makes a Custom copy with the new id of an edited Built-in Timer", () => {
    expect(timerToSave(builtin, "new-id")).toEqual({ ...builtin, id: "new-id", origin: "custom" });
  });

  it("keeps a Custom Timer as it is", () => {
    const custom: Timer = { ...builtin, origin: "custom" };
    expect(timerToSave(custom, "new-id")).toBe(custom);
  });
});
