import { type CuePlayer } from "@abkworkout/platform";
import { type CueSettings, type EngineState, createCueNotifier } from "@abkworkout/core";

class FakeCuePlayer implements CuePlayer {
  calls: string[] = [];
  playSound(cue: "phaseChange" | "countdown"): void {
    this.calls.push(`sound:${cue}`);
  }
  vibrate(): void {
    this.calls.push("vibrate");
  }
}

const both: CueSettings = { sound: true, vibration: true };
const work = (timeLeft: number, round = 1): EngineState => ({
  status: "running",
  phase: "work",
  timeLeft,
  round,
  cycle: 1,
});
const rest: EngineState = { status: "running", phase: "rest", timeLeft: 10, round: 1, cycle: 1 };

describe("createCueNotifier", () => {
  let player: FakeCuePlayer;
  let notify: ReturnType<typeof createCueNotifier>;

  beforeEach(() => {
    player = new FakeCuePlayer();
    notify = createCueNotifier(player);
  });

  it("requests a cue at every Phase change, once per Phase", () => {
    notify(work(20), both);
    notify(work(19.5), both);
    expect(player.calls).toEqual(["sound:phaseChange", "vibrate"]);

    notify(rest, both);
    notify(rest, both);
    expect(player.calls).toHaveLength(4);
  });

  it("cues when the same Phase starts again in the next Round", () => {
    notify(work(20, 1), both);
    notify(work(20, 2), both);
    expect(player.calls).toHaveLength(4);
  });

  it("cues when the Timer finishes", () => {
    notify(work(20), both);
    notify({ status: "finished", timeLeft: 0, round: 0, cycle: 0 }, both);
    expect(player.calls).toHaveLength(4);
  });

  it("beeps once per second for the last three seconds", () => {
    notify(work(5), both);
    player.calls = [];
    notify(work(3), both);
    notify(work(2.6), both);
    notify(work(2), both);
    notify(work(1), both);
    expect(player.calls).toEqual(["sound:countdown", "sound:countdown", "sound:countdown"]);
  });

  it("stays silent when idle or paused and cues again after a stop", () => {
    notify(work(20), both);
    notify({ status: "idle", timeLeft: 0, round: 0, cycle: 0 }, both);
    notify({ ...work(2), status: "paused" }, both);
    expect(player.calls).toHaveLength(2);

    notify(work(20), both);
    expect(player.calls).toHaveLength(4);
  });

  it("skips the sound or the vibration that is turned off", () => {
    notify(work(20), { sound: false, vibration: true });
    notify(rest, { sound: true, vibration: false });
    expect(player.calls).toEqual(["vibrate", "sound:phaseChange"]);
  });
});
