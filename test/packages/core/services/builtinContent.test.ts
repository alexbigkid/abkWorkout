import { builtinContent, loadBuiltinContent } from "@abkworkout/core";
import rawContent from "@abkworkout/core/data/builtinContent.json";

function copy(): any {
  return JSON.parse(JSON.stringify(rawContent));
}

describe("shipped Built-in content", () => {
  it("holds Timers, Exercises and Guides, all flagged Built-in", () => {
    expect(builtinContent.timers.length).toBeGreaterThan(0);
    expect(builtinContent.exercises.length).toBeGreaterThan(0);
    expect(builtinContent.guides.length).toBeGreaterThan(0);
    for (const item of [
      ...builtinContent.timers,
      ...builtinContent.exercises,
      ...builtinContent.guides,
    ]) {
      expect(item.origin).toBe("builtin");
    }
  });

  it("includes a Tabata Timer", () => {
    expect(builtinContent.timers.some((t) => t.name === "Tabata")).toBe(true);
  });
});

describe("loadBuiltinContent", () => {
  it("accepts the shipped file", () => {
    expect(() => loadBuiltinContent(copy())).not.toThrow();
  });

  it("flags items Built-in even when the file says nothing", () => {
    const data = copy();
    delete data.timers[0].origin;
    expect(loadBuiltinContent(data).timers[0]?.origin).toBe("builtin");
  });

  it("rejects an invalid Timer", () => {
    const data = copy();
    data.timers[0].rounds = 0;
    expect(() => loadBuiltinContent(data)).toThrow(/Rounds/);
  });

  it("rejects an invalid Exercise", () => {
    const data = copy();
    data.exercises[0].categories = [];
    expect(() => loadBuiltinContent(data)).toThrow(/Category/);
  });

  it("rejects an invalid Guide", () => {
    const data = copy();
    data.guides[0].exerciseIds = [];
    expect(() => loadBuiltinContent(data)).toThrow(/Exercise/);
  });

  it("rejects an Exercise that refers to a missing Timer", () => {
    const data = copy();
    data.exercises[0].timerId = "missing";
    expect(() => loadBuiltinContent(data)).toThrow(/missing Timer/);
  });

  it("rejects a Guide that refers to a missing Exercise", () => {
    const data = copy();
    data.guides[0].exerciseIds.push("missing");
    expect(() => loadBuiltinContent(data)).toThrow(/missing Exercise/);
  });

  it("rejects duplicate ids", () => {
    const data = copy();
    data.timers.push(data.timers[0]);
    expect(() => loadBuiltinContent(data)).toThrow(/duplicate/);
  });

  it("reports why an item of the wrong shape was rejected", () => {
    const data = copy();
    data.timers.push(null as never);
    expect(() => loadBuiltinContent(data)).toThrow(/wrong shape \(Cannot read properties of undefined/);
  });

  it("rejects a file of the wrong shape", () => {
    expect(() => loadBuiltinContent(null)).toThrow();
    expect(() => loadBuiltinContent({ timers: [], exercises: [] })).toThrow();
  });
});
