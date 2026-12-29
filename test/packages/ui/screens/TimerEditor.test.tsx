import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Timer } from "@abkworkout/core";
import { TimerEditor } from "@abkworkout/ui";

const builtin: Timer = {
  id: "t1",
  name: "Circuit",
  origin: "builtin",
  phases: { work: 20, rest: 10 },
  rounds: 4,
  cycles: 2,
};

describe("TimerEditor", () => {
  const onSave = jest.fn();
  const onCancel = jest.fn();
  const newId = () => "new-id";

  const open = (timer?: Timer) =>
    render(<TimerEditor timer={timer} newId={newId} onSave={onSave} onCancel={onCancel} />);

  beforeEach(() => jest.clearAllMocks());

  it("creates a Custom Timer with only the chosen parts", async () => {
    await open();
    await fireEvent.changeText(screen.getByLabelText("Name"), "Mine");
    await fireEvent.press(screen.getByText("Add Work"));
    await fireEvent.changeText(screen.getByLabelText("Work"), "45");
    await fireEvent.changeText(screen.getByLabelText("Rounds"), "3");
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith({
      id: "new-id",
      name: "Mine",
      origin: "custom",
      phases: { work: 45 },
      rounds: 3,
      cycles: 1,
    });
  });

  it("edits an existing Custom Timer and keeps its id", async () => {
    await open({ ...builtin, origin: "custom" });
    await fireEvent.changeText(screen.getByLabelText("Rest"), "15");
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith({ ...builtin, origin: "custom", phases: { work: 20, rest: 15 } });
  });

  it("saves an edited Built-in Timer as a Custom copy", async () => {
    await open(builtin);
    await fireEvent.changeText(screen.getByLabelText("Rounds"), "5");
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith({ ...builtin, id: "new-id", origin: "custom", rounds: 5 });
  });

  it("removes a part that is left out again", async () => {
    await open(builtin);
    await fireEvent.press(screen.getByLabelText("Remove Rest"));
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ phases: { work: 20 } }));
  });

  it("does not save zero Rounds", async () => {
    await open(builtin);
    await fireEvent.changeText(screen.getByLabelText("Rounds"), "0");
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText("Rounds must be a whole number of at least 1")).toBeTruthy();
  });

  it("does not save a negative duration", async () => {
    await open(builtin);
    await fireEvent.changeText(screen.getByLabelText("Work"), "-5");
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText("work duration must be a number of at least 0")).toBeTruthy();
  });

  it("does not save an empty name or an empty duration", async () => {
    await open(builtin);
    await fireEvent.changeText(screen.getByLabelText("Name"), " ");
    await fireEvent.changeText(screen.getByLabelText("Work"), "");
    await fireEvent.press(screen.getByText("Save"));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText("name must not be empty")).toBeTruthy();
  });

  it("cancels without saving", async () => {
    await open(builtin);
    await fireEvent.press(screen.getByText("Cancel"));

    expect(onCancel).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });
});
