import { Dimensions } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Exercise, Guide } from "@abkworkout/core";
import { GuidesScreen } from "@abkworkout/ui";

const pushup: Exercise = {
  id: "e1",
  name: "Push-up",
  origin: "builtin",
  categories: ["upper body"],
  demo: "pushup.gif",
  videoLink: "https://example.com",
};
const squat: Exercise = { ...pushup, id: "e2", name: "Squat", categories: ["legs"] };
const plank: Exercise = { ...pushup, id: "e3", name: "Plank", categories: ["abs"] };
const exercises = [pushup, squat, plank];

const fullBody: Guide = {
  id: "g1",
  name: "Full body",
  origin: "builtin",
  categories: ["upper body", "legs"],
  exerciseIds: ["e2", "e1"],
};
const core: Guide = { id: "g2", name: "Core", origin: "custom", categories: ["abs"], exerciseIds: ["e3"] };

function firstText(text: string) {
  const [first] = screen.getAllByText(text);
  if (!first) throw new Error(`"${text}" not found`);
  return first;
}

describe("GuidesScreen", () => {
  const onSave = jest.fn();
  const onDelete = jest.fn();

  beforeEach(async () => {
    onSave.mockClear();
    onDelete.mockClear();
    await render(<GuidesScreen guides={[fullBody, core]} exercises={exercises} onSave={onSave} onDelete={onDelete} />);
  });

  it("groups Guides by Category and shows a Guide with two Categories in both groups", () => {
    expect(screen.getByText("upper body")).toBeTruthy();
    expect(screen.getByText("legs")).toBeTruthy();
    expect(screen.getByText("abs")).toBeTruthy();
    expect(screen.queryByText("cardio")).toBeNull();
    expect(screen.getAllByText("Full body")).toHaveLength(2);
    expect(screen.getAllByText("Core")).toHaveLength(1);
  });

  it("opens a Guide with its Categories and ordered Exercises", async () => {
    await fireEvent.press(firstText("Full body"));
    expect(screen.getByText("upper body, legs")).toBeTruthy();
    expect(screen.getByText("1. Squat")).toBeTruthy();
    expect(screen.getByText("2. Push-up")).toBeTruthy();
  });

  it("offers no edit or delete for a Built-in Guide", async () => {
    await fireEvent.press(firstText("Full body"));
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });

  it("deletes a Custom Guide", async () => {
    await fireEvent.press(screen.getByText("Core"));
    await fireEvent.press(screen.getByRole("button", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledWith("g2");
    expect(screen.getAllByText("Full body")).toHaveLength(2);
  });

  it("creates a Custom Guide with name, Categories and ordered Exercises", async () => {
    await fireEvent.press(screen.getByRole("button", { name: "New Guide" }));
    await fireEvent.changeText(screen.getByPlaceholderText("Guide name"), "Morning");
    await fireEvent.press(screen.getByRole("button", { name: "cardio" }));
    await fireEvent.press(screen.getByRole("button", { name: "Add Plank" }));
    await fireEvent.press(screen.getByRole("button", { name: "Add Squat" }));
    await fireEvent.press(screen.getByRole("button", { name: "Move Squat up" }));
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0][0]).toMatchObject({
      name: "Morning",
      origin: "custom",
      categories: ["cardio"],
      exerciseIds: ["e2", "e3"],
    });
  });

  it("does not save an invalid Guide and shows why", async () => {
    await fireEvent.press(screen.getByRole("button", { name: "New Guide" }));
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText("at least one Exercise is required")).toBeTruthy();
  });

  it("edits a Custom Guide and removes an Exercise from it", async () => {
    await fireEvent.press(screen.getByText("Core"));
    await fireEvent.press(screen.getByRole("button", { name: "Edit" }));
    await fireEvent.changeText(screen.getByPlaceholderText("Guide name"), "Core 2");
    await fireEvent.press(screen.getByRole("button", { name: "Add Squat" }));
    await fireEvent.press(screen.getByRole("button", { name: "Remove Plank" }));
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledWith({ ...core, name: "Core 2", exerciseIds: ["e2"] });
  });
});

describe("GuidesScreen on a tablet", () => {
  const onDelete = jest.fn();
  const onSave = jest.fn();

  beforeEach(async () => {
    Dimensions.set({ window: { width: 1024, height: 768, scale: 2, fontScale: 1 } });
    await render(<GuidesScreen guides={[fullBody, core]} exercises={exercises} onSave={onSave} onDelete={onDelete} />);
  });

  afterEach(() => {
    Dimensions.set({ window: { width: 750, height: 1334, scale: 2, fontScale: 1 } });
  });

  it("shows the list next to the detail of the picked Guide", async () => {
    expect(screen.getByText("Select a Guide")).toBeTruthy();
    await fireEvent.press(screen.getByText("Core"));
    expect(screen.getAllByText("Core")).toHaveLength(2);
    expect(screen.getByText("1. Plank")).toBeTruthy();
    expect(screen.getAllByText("Full body")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  });

  it("keeps the list while a Custom Guide is deleted", async () => {
    await fireEvent.press(screen.getByText("Core"));
    await fireEvent.press(screen.getByRole("button", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledWith("g2");
    expect(screen.getByText("Select a Guide")).toBeTruthy();
    expect(screen.getAllByText("Full body")).toHaveLength(2);
  });

  it("returns to the empty detail after a new Guide is cancelled or saved", async () => {
    await fireEvent.press(screen.getByRole("button", { name: "New Guide" }));
    expect(screen.getByPlaceholderText("Guide name")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Select a Guide")).toBeTruthy();

    await fireEvent.press(screen.getByRole("button", { name: "New Guide" }));
    await fireEvent.changeText(screen.getByPlaceholderText("Guide name"), "Morning");
    await fireEvent.press(screen.getByRole("button", { name: "cardio" }));
    await fireEvent.press(screen.getByRole("button", { name: "Add Plank" }));
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Select a Guide")).toBeTruthy();
  });
});

describe("GuidesScreen new Guide id", () => {
  it("takes the id of a new Custom Guide from the injected factory", async () => {
    const onSave = jest.fn();
    await render(
      <GuidesScreen guides={[]} exercises={exercises} onSave={onSave} onDelete={jest.fn()} newId={() => "custom-guide-test"} />,
    );
    await fireEvent.press(screen.getByRole("button", { name: "New Guide" }));
    await fireEvent.changeText(screen.getByPlaceholderText("Guide name"), "Morning");
    await fireEvent.press(screen.getByRole("button", { name: "cardio" }));
    await fireEvent.press(screen.getByRole("button", { name: "Add Plank" }));
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));

    expect(onSave.mock.calls[0][0]).toMatchObject({ id: "custom-guide-test" });
  });
});
