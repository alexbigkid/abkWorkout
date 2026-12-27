import { type Exercise, filterExercises } from "@abkworkout/core";

const base: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["upper body", "arms"],
  demo: "pushup.gif",
  videoLink: "https://example.com",
};
const squat: Exercise = { ...base, id: "e2", name: "Squat", categories: ["lower body", "legs"] };
const plank: Exercise = { ...base, id: "e3", name: "Plank", origin: "custom", categories: ["abs"] };
const all = [base, squat, plank];

describe("filterExercises", () => {
  it("returns every Exercise without a query and Categories", () => {
    expect(filterExercises(all, { query: "", categories: [] })).toEqual(all);
  });

  it("searches by name, ignoring case and surrounding spaces", () => {
    expect(filterExercises(all, { query: "  SQU ", categories: [] })).toEqual([squat]);
  });

  it("keeps the Exercises that have any of the chosen Categories", () => {
    expect(filterExercises(all, { query: "", categories: ["arms", "abs"] })).toEqual([base, plank]);
  });

  it("lists an Exercise under each of its Categories", () => {
    expect(filterExercises(all, { query: "", categories: ["upper body"] })).toEqual([base]);
    expect(filterExercises(all, { query: "", categories: ["arms"] })).toEqual([base]);
  });

  it("combines the search and the Category filter", () => {
    expect(filterExercises(all, { query: "plank", categories: ["arms"] })).toEqual([]);
  });
});
