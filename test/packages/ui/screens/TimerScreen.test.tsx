import { Dimensions, StyleSheet } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import type { Clock, Timer } from "@abkworkout/core";
import { TimerScreen } from "@abkworkout/ui";

jest.mock("expo-keep-awake", () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

class FakeClock implements Clock {
  time = 0;
  now(): number {
    return this.time;
  }
}

const circuit: Timer = {
  id: "t1",
  name: "Circuit",
  origin: "builtin",
  phases: { prepare: 5, work: 20, rest: 10 },
  rounds: 2,
  cycles: 3,
};

const sprints: Timer = { ...circuit, id: "t2", name: "Sprints" };

async function advance(clock: FakeClock, seconds: number): Promise<void> {
  clock.time += seconds * 1000;
  await act(async () => {
    jest.advanceTimersByTime(seconds * 1000);
  });
}

describe("TimerScreen", () => {
  let clock: FakeClock;

  beforeEach(async () => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    clock = new FakeClock();
    await render(<TimerScreen timers={[circuit, sprints]} clock={clock} />);
    await fireEvent.press(screen.getByText("Circuit"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("runs the Timer through its Phases with countdown, Round and Cycle", async () => {
    await fireEvent.press(screen.getByText("Start"));
    expect(screen.getByText("Prepare")).toBeTruthy();
    expect(screen.getByText("0:05")).toBeTruthy();

    await advance(clock, 6);
    expect(screen.getByText("Work")).toBeTruthy();
    expect(screen.getByText("0:19")).toBeTruthy();
    expect(screen.getByText("Round 1 of 2")).toBeTruthy();
    expect(screen.getByText("Cycle 1 of 3")).toBeTruthy();

    await advance(clock, 20);
    expect(screen.getByText("Rest")).toBeTruthy();
  });

  it("pauses, resumes and stops", async () => {
    await fireEvent.press(screen.getByText("Start"));
    await advance(clock, 7);
    await fireEvent.press(screen.getByText("Pause"));
    await advance(clock, 30);
    expect(screen.getByText("0:18")).toBeTruthy();

    await fireEvent.press(screen.getByText("Resume"));
    await advance(clock, 1);
    expect(screen.getByText("0:17")).toBeTruthy();

    await fireEvent.press(screen.getByText("Stop"));
    expect(screen.getByText("Start")).toBeTruthy();
    expect(screen.queryByText("Work")).toBeNull();
  });

  it("keeps the screen awake only while the Timer runs", async () => {
    expect(activateKeepAwakeAsync).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Start"));
    expect(activateKeepAwakeAsync).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText("Stop"));
    expect(deactivateKeepAwake).toHaveBeenCalled();
  });

  it("keeps the screen awake while the Timer is paused", async () => {
    await fireEvent.press(screen.getByText("Start"));
    await fireEvent.press(screen.getByText("Pause"));
    expect(deactivateKeepAwake).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText("Stop"));
    expect(deactivateKeepAwake).toHaveBeenCalled();
  });

  it("goes back to the Timer list with Change Timer and picks another Timer", async () => {
    await fireEvent.press(screen.getByText("Change Timer"));
    await fireEvent.press(screen.getByText("Sprints"));
    expect(screen.getByText("Start")).toBeTruthy();
    expect(screen.getByText("Sprints")).toBeTruthy();
  });

  it("offers Change Timer only while idle or finished", async () => {
    await fireEvent.press(screen.getByText("Start"));
    expect(screen.queryByText("Change Timer")).toBeNull();
  });

  it("starts again after Finished", async () => {
    await fireEvent.press(screen.getByText("Start"));
    await advance(clock, 5 + 6 * 30);
    expect(screen.getByText("Finished")).toBeTruthy();
    expect(screen.getByText("Change Timer")).toBeTruthy();

    await fireEvent.press(screen.getByText("Start"));
    expect(screen.getByText("Prepare")).toBeTruthy();
  });

  it("offers New Timer and Edit only when the callbacks are given", async () => {
    await fireEvent.press(screen.getByText("Change Timer"));
    expect(screen.queryByText("New Timer")).toBeNull();
    expect(screen.queryByLabelText("Edit Circuit")).toBeNull();

    const onNew = jest.fn();
    const onEdit = jest.fn();
    await render(<TimerScreen timers={[circuit]} clock={clock} onNew={onNew} onEdit={onEdit} />);
    await fireEvent.press(screen.getByText("New Timer"));
    await fireEvent.press(screen.getByLabelText("Edit Circuit"));
    expect(onNew).toHaveBeenCalled();
    expect(onEdit).toHaveBeenCalledWith(circuit);
  });

  it("shows Finished when all Phases are done", async () => {
    await fireEvent.press(screen.getByText("Start"));
    await advance(clock, 5 + 6 * 30);
    expect(screen.getByText("Finished")).toBeTruthy();
  });
});

describe("TimerScreen cues", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("asks the CuePlayer for a cue at each Phase change while the Timer runs", async () => {
    jest.useFakeTimers();
    const clock = new FakeClock();
    const calls: string[] = [];
    const cuePlayer = {
      playSound: (cue: string) => calls.push(`sound:${cue}`),
      vibrate: () => calls.push("vibrate"),
    };
    await render(<TimerScreen timers={[circuit]} clock={clock} cuePlayer={cuePlayer} />);
    await fireEvent.press(screen.getByText("Circuit"));
    await fireEvent.press(screen.getByText("Start"));
    expect(calls).toEqual(["sound:phaseChange", "vibrate"]);

    calls.length = 0;
    await advance(clock, 5.5);
    expect(calls).toEqual(["sound:phaseChange", "vibrate"]);
  });
});

describe("TimerScreen on a tablet", () => {
  const countdownSize = () => StyleSheet.flatten(screen.getByText("0:05").props.style).fontSize;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    Dimensions.set({ window: { width: 750, height: 1334, scale: 2, fontScale: 1 } });
  });

  async function startCircuit() {
    await render(<TimerScreen timers={[circuit]} clock={new FakeClock()} />);
    await fireEvent.press(screen.getByText("Circuit"));
    await fireEvent.press(screen.getByText("Start"));
  }

  it("shows a larger countdown than on a phone", async () => {
    await startCircuit();
    const phoneSize = countdownSize();
    await screen.unmount();

    Dimensions.set({ window: { width: 1024, height: 768, scale: 2, fontScale: 1 } });
    await startCircuit();
    expect(countdownSize()).toBeGreaterThan(phoneSize);
  });
});
