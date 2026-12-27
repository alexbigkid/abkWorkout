import { type Guide, groupGuidesByCategory } from "@abkworkout/core";

const base: Guide = { id: "g1", name: "Core blast", origin: "builtin", categories: ["abs"], exerciseIds: ["e1"] };

describe("groupGuidesByCategory", () => {
  it("groups Guides by Category in the fixed Category order and leaves out empty Categories", () => {
    const legs: Guide = { ...base, id: "g2", name: "Leg day", categories: ["legs"] };
    expect(groupGuidesByCategory([legs, base])).toEqual([
      { category: "abs", guides: [base] },
      { category: "legs", guides: [legs] },
    ]);
  });

  it("lists a Guide with two Categories in both groups", () => {
    const both: Guide = { ...base, categories: ["cardio", "abs"] };
    expect(groupGuidesByCategory([both]).map((group) => group.category)).toEqual(["abs", "cardio"]);
  });

  it("returns no groups without Guides", () => {
    expect(groupGuidesByCategory([])).toEqual([]);
  });
});
