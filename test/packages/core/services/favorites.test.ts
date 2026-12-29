import { type Exercise, type Guide, type Timer, listFavorites } from "@abkworkout/core";

const timer: Timer = { id: "t1", name: "Circuit", origin: "builtin", phases: { work: 20 }, rounds: 1, cycles: 1 };
const exercise: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "custom",
  categories: ["arms"],
  demo: "pushup.gif",
  videoLink: "https://example.com",
};
const guide: Guide = { id: "g1", name: "Core blast", origin: "builtin", categories: ["abs"], exerciseIds: ["e1"] };
const content = { timers: [timer], exercises: [exercise], guides: [guide] };

describe("listFavorites", () => {
  it("lists Favorites in the order they were marked, with the kind of each", () => {
    expect(listFavorites(["g1", "t1", "e1"], content)).toEqual([
      { kind: "guide", item: guide },
      { kind: "timer", item: timer },
      { kind: "exercise", item: exercise },
    ]);
  });

  it("leaves out an id whose item no longer exists", () => {
    expect(listFavorites(["gone", "t1"], content)).toEqual([{ kind: "timer", item: timer }]);
  });

  it("returns nothing without Favorites", () => {
    expect(listFavorites([], content)).toEqual([]);
  });
});
