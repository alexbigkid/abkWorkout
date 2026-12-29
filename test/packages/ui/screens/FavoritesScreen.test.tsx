import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Exercise, Guide, Timer } from "@abkworkout/core";
import { FavoritesScreen } from "@abkworkout/ui";

jest.mock("expo-keep-awake", () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

const timer: Timer = { id: "t1", name: "Circuit", origin: "builtin", phases: { work: 20 }, rounds: 1, cycles: 1 };
const exercise: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "custom",
  categories: ["arms"],
  demo: "pushup.gif",
  videoLink: "https://example.com/pushup",
};
const guide: Guide = { id: "g1", name: "Core blast", origin: "builtin", categories: ["abs"], exerciseIds: ["e1"] };

describe("FavoritesScreen", () => {
  const onToggleFavorite = jest.fn();

  beforeEach(async () => {
    onToggleFavorite.mockClear();
    await render(
      <FavoritesScreen
        favorites={["t1", "e1", "g1", "gone"]}
        timers={[timer]}
        exercises={[exercise]}
        guides={[guide]}
        onToggleFavorite={onToggleFavorite}
      />,
    );
  });

  it("lists every Favorite with its kind", () => {
    expect(screen.getByText("Circuit")).toBeTruthy();
    expect(screen.getByText("Timer")).toBeTruthy();
    expect(screen.getByText("Push-up")).toBeTruthy();
    expect(screen.getByText("Exercise")).toBeTruthy();
    expect(screen.getByText("Core blast")).toBeTruthy();
    expect(screen.getByText("Guide")).toBeTruthy();
  });

  it("opens a Timer, an Exercise and a Guide", async () => {
    await fireEvent.press(screen.getByText("Circuit"));
    expect(screen.getByText("Circuit")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();

    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    await fireEvent.press(screen.getByText("Push-up"));
    expect(screen.getByText("https://example.com/pushup")).toBeTruthy();

    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    await fireEvent.press(screen.getByText("Core blast"));
    expect(screen.getByText("1. Push-up")).toBeTruthy();
  });

  it("removes a Favorite with its heart", async () => {
    await fireEvent.press(screen.getByRole("button", { name: "Favorite Push-up" }));
    expect(onToggleFavorite).toHaveBeenCalledWith("e1");
  });
});
