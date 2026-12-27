import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Exercise } from "@abkworkout/core";
import { LibraryScreen } from "@abkworkout/ui";

const pushup: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["upper body", "arms"],
  demo: "pushup.gif",
  videoLink: "https://example.com",
};
const squat: Exercise = { ...pushup, id: "e2", name: "Squat", categories: ["lower body", "legs"] };
const plank: Exercise = { ...pushup, id: "e3", name: "Plank", origin: "custom", categories: ["abs"] };

describe("LibraryScreen", () => {
  beforeEach(async () => {
    await render(<LibraryScreen exercises={[pushup, squat, plank]} />);
  });

  it("lists Built-in and Custom Exercises", () => {
    expect(screen.getByText("Push-up")).toBeTruthy();
    expect(screen.getByText("Squat")).toBeTruthy();
    expect(screen.getByText("Plank")).toBeTruthy();
  });

  it("searches by name", async () => {
    await fireEvent.changeText(screen.getByPlaceholderText("Search Exercises"), "squ");
    expect(screen.getByText("Squat")).toBeTruthy();
    expect(screen.queryByText("Push-up")).toBeNull();
  });

  it("filters by one or more Categories and clears the filter", async () => {
    await fireEvent.press(screen.getByRole("button", { name: "abs" }));
    expect(screen.getByText("Plank")).toBeTruthy();
    expect(screen.queryByText("Squat")).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "legs" }));
    expect(screen.getByText("Plank")).toBeTruthy();
    expect(screen.getByText("Squat")).toBeTruthy();
    expect(screen.queryByText("Push-up")).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "abs" }));
    await fireEvent.press(screen.getByRole("button", { name: "legs" }));
    expect(screen.getByText("Push-up")).toBeTruthy();
  });

  it("shows an Exercise under each of its Categories", async () => {
    await fireEvent.press(screen.getByRole("button", { name: "arms" }));
    expect(screen.getByText("Push-up")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "arms" }));
    await fireEvent.press(screen.getByRole("button", { name: "upper body" }));
    expect(screen.getByText("Push-up")).toBeTruthy();
  });

  it("says so when nothing matches", async () => {
    await fireEvent.changeText(screen.getByPlaceholderText("Search Exercises"), "zzz");
    expect(screen.getByText("No Exercises found")).toBeTruthy();
  });
});

describe("LibraryScreen Favorites", () => {
  it("shows a heart on every Exercise and toggles it", async () => {
    const onToggleFavorite = jest.fn();
    await render(<LibraryScreen exercises={[pushup, plank]} favorites={["e3"]} onToggleFavorite={onToggleFavorite} />);
    expect(screen.getByRole("button", { name: "Favorite Plank" }).props.accessibilityState).toEqual({ selected: true });
    await fireEvent.press(screen.getByRole("button", { name: "Favorite Push-up" }));
    expect(onToggleFavorite).toHaveBeenCalledWith("e1");
  });
});
