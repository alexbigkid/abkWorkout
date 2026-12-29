import { render, screen } from "@testing-library/react-native";
import type { Exercise } from "@abkworkout/core";
import ExerciseRoute from "../../../../../src/apps/expo/app/exercise/[id]";
import { exerciseRepository } from "../../../../../src/apps/expo/exerciseRepository";

jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ id: "e1" }) }));
jest.mock("../../../../../src/apps/expo/exerciseRepository", () => ({ exerciseRepository: { get: jest.fn() } }));

const pushup: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["arms"],
  demo: "Keep your body straight.",
  videoLink: "https://example.com/pushup",
};

const get = exerciseRepository.get as jest.Mock;

describe("ExerciseRoute", () => {
  it("shows a loading state while the Exercise loads", async () => {
    get.mockReturnValue(new Promise(() => undefined));
    await render(<ExerciseRoute />);
    expect(screen.getByText("Loading...")).toBeTruthy();
  });

  it("shows the Exercise when it is found", async () => {
    get.mockResolvedValue(pushup);
    await render(<ExerciseRoute />);
    expect(await screen.findByText("Push-up")).toBeTruthy();
  });

  it("says so when the Exercise cannot be found", async () => {
    get.mockResolvedValue(undefined);
    await render(<ExerciseRoute />);
    expect(await screen.findByText("This Exercise cannot be found.")).toBeTruthy();
  });
});
