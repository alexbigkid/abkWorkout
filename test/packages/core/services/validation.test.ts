import {
  type Exercise,
  type Guide,
  type Timer,
  validateExercise,
  validateGuide,
  validateTimer,
} from "@abkworkout/core";

const validTimer: Timer = {
  id: "t1",
  name: "Tabata",
  origin: "custom",
  phases: { prepare: 10, work: 20, rest: 10, restBetweenCycles: 60, cooldown: 30 },
  rounds: 8,
  cycles: 2,
};

const validExercise: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["upper body", "arms"],
  demo: "pushup.gif",
  videoLink: "https://example.com/pushup",
  timerId: "t1",
};

const validGuide: Guide = {
  id: "g1",
  name: "Morning arms",
  origin: "custom",
  categories: ["arms"],
  exerciseIds: ["e1", "e2"],
};

describe("validateTimer", () => {
  it("accepts a Timer with all Phases", () => {
    expect(validateTimer(validTimer)).toEqual([]);
  });

  it("accepts a Timer with every Phase left out", () => {
    expect(validateTimer({ ...validTimer, phases: {} })).toEqual([]);
  });

  it("accepts a Timer with only one Phase", () => {
    expect(validateTimer({ ...validTimer, phases: { work: 30 } })).toEqual([]);
  });

  it("accepts a Phase duration of exactly 0", () => {
    expect(validateTimer({ ...validTimer, phases: { work: 0 } })).toEqual([]);
  });

  it("reports which rules a Timer breaks", () => {
    expect(validateTimer({ ...validTimer, phases: { work: -1 }, cycles: 1.5 })).toEqual([
      "work duration must be a number of at least 0",
      "Cycles must be a whole number of at least 1",
    ]);
  });

  it.each([
    ["negative duration", { ...validTimer, phases: { work: -1 } }],
    ["non-finite duration", { ...validTimer, phases: { rest: Number.NaN } }],
    ["zero Rounds", { ...validTimer, rounds: 0 }],
    ["zero Cycles", { ...validTimer, cycles: 0 }],
    ["fractional Rounds", { ...validTimer, rounds: 1.5 }],
    ["fractional Cycles", { ...validTimer, cycles: 2.5 }],
    ["empty name", { ...validTimer, name: " " }],
  ])("rejects a Timer with %s", (_label, timer) => {
    expect(validateTimer(timer)).not.toEqual([]);
  });
});

describe("validateExercise", () => {
  it("accepts a valid Exercise", () => {
    expect(validateExercise(validExercise)).toEqual([]);
  });

  it("accepts an Exercise without a Timer", () => {
    expect(validateExercise({ ...validExercise, timerId: undefined })).toEqual([]);
  });

  it.each([
    ["empty name", { ...validExercise, name: "" }],
    ["unknown Category", { ...validExercise, categories: ["flying"] }],
    ["no Category", { ...validExercise, categories: [] }],
    ["empty demo", { ...validExercise, demo: "" }],
    ["empty videoLink", { ...validExercise, videoLink: " " }],
    ["empty Timer id", { ...validExercise, timerId: "" }],
  ])("rejects an Exercise with %s", (_label, exercise) => {
    expect(validateExercise(exercise as Exercise)).not.toEqual([]);
  });
});

describe("validateGuide", () => {
  it("accepts a valid Guide", () => {
    expect(validateGuide(validGuide)).toEqual([]);
  });

  it.each([
    ["empty name", { ...validGuide, name: "" }],
    ["unknown Category", { ...validGuide, categories: ["flying"] }],
    ["no Exercises", { ...validGuide, exerciseIds: [] }],
  ])("rejects a Guide with %s", (_label, guide) => {
    expect(validateGuide(guide as Guide)).not.toEqual([]);
  });
});
