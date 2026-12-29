import { act, render, screen } from "@testing-library/react-native";
import type { Exercise } from "@abkworkout/core";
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
});
