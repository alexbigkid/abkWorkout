import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Exercise, Timer } from "@abkworkout/core";
import ExerciseRoute from "../../../../../src/apps/expo/app/exercise/[id]";
import { attachmentRepository, listExercises } from "../../../../../src/apps/expo/exerciseRepository";
import { timerRepository } from "../../../../../src/apps/expo/timerRepository";

jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ id: "e1" }) }));
jest.mock("expo-keep-awake", () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));
jest.mock("../../../../../src/apps/expo/exerciseRepository", () => ({
  listExercises: jest.fn(),
  attachmentRepository: { attach: jest.fn(), detach: jest.fn() },
}));
jest.mock("../../../../../src/apps/expo/timerRepository", () => ({ timerRepository: { list: jest.fn() } }));

const pushup: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["arms"],
  demo: "Keep your body straight.",
  videoLink: "https://example.com/pushup",
};

const tabata: Timer = { id: "t1", name: "Tabata", origin: "builtin", phases: { work: 20 }, rounds: 2, cycles: 1 };
const list = listExercises as jest.Mock;
const listTimers = timerRepository.list as jest.Mock;
const attach = attachmentRepository.attach as jest.Mock;

describe("ExerciseRoute", () => {
  beforeEach(() => {
    listTimers.mockResolvedValue([tabata]);
    attach.mockResolvedValue(undefined);
  });

  it("attaches a Timer and shows it on the Exercise", async () => {
    list.mockResolvedValueOnce([pushup]).mockResolvedValue([{ ...pushup, timerId: "t1" }]);
    await render(<ExerciseRoute />);
    await fireEvent.press(await screen.findByText("Attach Tabata"));
    expect(attach).toHaveBeenCalledWith("e1", "t1");
    expect(await screen.findByText("Timer: Tabata")).toBeTruthy();
  });

  it("shows a loading state while the Exercise loads", async () => {
    list.mockReturnValue(new Promise(() => undefined));
    await render(<ExerciseRoute />);
    expect(screen.getByText("Loading...")).toBeTruthy();
  });

  it("shows the Exercise when it is found", async () => {
    list.mockResolvedValue([pushup]);
    await render(<ExerciseRoute />);
    expect(await screen.findByText("Push-up")).toBeTruthy();
  });

  it("says so when the Exercise cannot be found", async () => {
    list.mockResolvedValue([]);
    await render(<ExerciseRoute />);
    expect(await screen.findByText("This Exercise cannot be found.")).toBeTruthy();
  });
});
