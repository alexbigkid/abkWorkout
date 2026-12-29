import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { Exercise, Timer } from "@abkworkout/core";
import { ExerciseScreen } from "@abkworkout/ui";

const pushup: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["upper body", "arms"],
  demo: "Keep your body straight.",
  videoLink: "https://example.com/pushup",
};

describe("ExerciseScreen", () => {
  it("shows name, Categories, demo and the video from its link", async () => {
    await render(<ExerciseScreen exercise={pushup} />);
    expect(screen.getByText("Push-up")).toBeTruthy();
    expect(screen.getByText("upper body, arms")).toBeTruthy();
    expect(screen.getByText("Keep your body straight.")).toBeTruthy();
    expect(screen.getByTestId("video").props.source).toEqual({ uri: "https://example.com/pushup" });
  });

  it("shows no video when the Exercise has no link", async () => {
    await render(<ExerciseScreen exercise={{ ...pushup, videoLink: "" }} />);
    expect(screen.getByText("Push-up")).toBeTruthy();
    expect(screen.queryByTestId("video")).toBeNull();
  });

  it("shows no video for a link that is not https", async () => {
    await render(<ExerciseScreen exercise={{ ...pushup, videoLink: "http://example.com/pushup" }} />);
    expect(screen.queryByTestId("video")).toBeNull();
  });

  it("shows the message when the video answers with an HTTP error", async () => {
    await render(<ExerciseScreen exercise={pushup} />);
    await act(async () => screen.getByTestId("video").props.onHttpError());
    expect(screen.getByText("The video cannot be loaded. Check your internet connection.")).toBeTruthy();
  });

  it("shows a message instead of the video when it cannot load", async () => {
    await render(<ExerciseScreen exercise={pushup} />);
    await act(async () => screen.getByTestId("video").props.onError());
    expect(screen.getByText("The video cannot be loaded. Check your internet connection.")).toBeTruthy();
    expect(screen.queryByTestId("video")).toBeNull();
    expect(screen.getByText("Keep your body straight.")).toBeTruthy();
  });

  describe("attached Timer", () => {
    const tabata: Timer = { id: "t1", name: "Tabata", origin: "builtin", phases: { work: 20 }, rounds: 2, cycles: 1 };
    const emom: Timer = { ...tabata, id: "t2", name: "EMOM" };

    it("attaches a Timer from the list", async () => {
      const onAttach = jest.fn();
      await render(<ExerciseScreen exercise={pushup} timers={[tabata, emom]} onAttach={onAttach} />);
      await fireEvent.press(screen.getByText("Attach EMOM"));
      expect(onAttach).toHaveBeenCalledWith("t2");
    });

    it("shows the attached Timer and removes it", async () => {
      const onAttach = jest.fn();
      await render(<ExerciseScreen exercise={{ ...pushup, timerId: "t1" }} timers={[tabata, emom]} onAttach={onAttach} />);
      expect(screen.getByText("Timer: Tabata")).toBeTruthy();
      await fireEvent.press(screen.getByText("Remove Timer"));
      expect(onAttach).toHaveBeenCalledWith(undefined);
    });

    it("starts the attached Timer from the Exercise screen", async () => {
      await render(<ExerciseScreen exercise={{ ...pushup, timerId: "t1" }} timers={[tabata]} />);
      await fireEvent.press(screen.getByText("Start Timer"));
      expect(screen.getByText("Tabata")).toBeTruthy();
      expect(screen.getByText("Start")).toBeTruthy();
    });

    it("offers no Timer without attached Timer or onAttach", async () => {
      await render(<ExerciseScreen exercise={pushup} timers={[tabata]} />);
      expect(screen.queryByText("Attach Tabata")).toBeNull();
      expect(screen.queryByText("Start Timer")).toBeNull();
    });
  });
});
