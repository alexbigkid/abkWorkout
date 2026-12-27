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
    expect(timerToSave(builtin, () => "new-id")).toEqual({ ...builtin, id: "new-id", origin: "custom" });
  });

  it("keeps a Custom Timer as it is and asks for no id", () => {
    const custom: Timer = { ...builtin, origin: "custom" };
    const newId = jest.fn(() => "new-id");
    expect(timerToSave(custom, newId)).toBe(custom);
    expect(newId).not.toHaveBeenCalled();
  });

  it("gives a new Timer an id", () => {
    const created: Timer = { ...builtin, id: "", origin: "custom" };
    expect(timerToSave(created, () => "new-id")).toEqual({ ...created, id: "new-id" });
  });
});
