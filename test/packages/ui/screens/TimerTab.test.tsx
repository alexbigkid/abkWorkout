import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Timer } from "@abkworkout/core";
import { TimerTab } from "@abkworkout/ui";

jest.mock("expo-keep-awake", () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

const circuit: Timer = {
  id: "t1",
  name: "Circuit",
  origin: "builtin",
  phases: { work: 20, rest: 10 },
  rounds: 2,
  cycles: 1,
};

function fakeRepository(initial: Timer[]) {
  let stored = initial;
  return {
    list: jest.fn(async () => stored),
    save: jest.fn(async (timer: Timer) => {
      stored = [...stored.filter((item) => item.id !== timer.id), timer];
    }),
  };
}

describe("TimerTab", () => {
  const newId = () => "new-id";

  it("lists a new Timer after it is created", async () => {
    const repository = fakeRepository([circuit]);
    await render(<TimerTab repository={repository} newId={newId} />);

    await fireEvent.press(await screen.findByText("New Timer"));
    await fireEvent.changeText(screen.getByLabelText("Name"), "Mine");
    await fireEvent.press(screen.getByText("Save"));

    expect(await screen.findByText("Mine")).toBeTruthy();
    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ id: "new-id", name: "Mine", origin: "custom" }));
  });

  it("saves an edited Built-in Timer as a Custom copy and lists both", async () => {
    const repository = fakeRepository([circuit]);
    await render(<TimerTab repository={repository} newId={newId} />);

    await fireEvent.press(await screen.findByLabelText("Edit Circuit"));
    await fireEvent.changeText(screen.getByLabelText("Rounds"), "5");
    await fireEvent.press(screen.getByText("Save"));

    expect(await screen.findAllByText("Circuit")).toHaveLength(2);
    expect(repository.save).toHaveBeenCalledWith({ ...circuit, id: "new-id", origin: "custom", rounds: 5 });
  });

  it("shows why a Timer cannot be deleted", async () => {
    const custom: Timer = { ...circuit, id: "c1", name: "Mine", origin: "custom" };
    const onDelete = jest.fn().mockRejectedValue(new Error("Used by 2 Exercises"));
    await render(<TimerTab repository={fakeRepository([custom])} newId={newId} onDelete={onDelete} />);

    await fireEvent.press(await screen.findByLabelText("Delete Mine"));

    expect(onDelete).toHaveBeenCalledWith("c1");
    expect(await screen.findByText("Used by 2 Exercises")).toBeTruthy();
  });

  it("offers Delete for a Custom Timer only", async () => {
    const custom: Timer = { ...circuit, id: "c1", name: "Mine", origin: "custom" };
    await render(<TimerTab repository={fakeRepository([circuit, custom])} newId={newId} onDelete={jest.fn()} />);

    expect(await screen.findByLabelText("Delete Mine")).toBeTruthy();
    expect(screen.queryByLabelText("Delete Circuit")).toBeNull();
  });

  it("returns to the list on cancel without saving", async () => {
    const repository = fakeRepository([circuit]);
    await render(<TimerTab repository={repository} newId={newId} />);

    await fireEvent.press(await screen.findByText("New Timer"));
    await fireEvent.press(screen.getByText("Cancel"));

    expect(await screen.findByText("New Timer")).toBeTruthy();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("shows an error and stays in the editor when saving fails", async () => {
    const repository = { ...fakeRepository([circuit]), save: jest.fn(async () => Promise.reject(new Error("disk full"))) };
    await render(<TimerTab repository={repository} newId={newId} />);

    await fireEvent.press(await screen.findByText("New Timer"));
    await fireEvent.changeText(screen.getByLabelText("Name"), "Mine");
    await fireEvent.press(screen.getByText("Save"));

    expect(await screen.findByText("The Timer could not be saved.")).toBeTruthy();
    expect(screen.getByLabelText("Name")).toBeTruthy();
  });

  it("shows an error when the Timers cannot be loaded", async () => {
    const repository = { ...fakeRepository([]), list: jest.fn(async () => Promise.reject(new Error("broken"))) };
    await render(<TimerTab repository={repository} newId={newId} />);

    expect(await screen.findByText("The Timers could not be loaded.")).toBeTruthy();
  });
});
