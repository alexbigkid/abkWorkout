import { type Clock, type Timer, TimerEngine, buildSequence } from "@abkworkout/core";

const tabata: Timer = {
  id: "t1",
  name: "Tabata",
  origin: "custom",
  phases: { work: 20, rest: 10, restBetweenCycles: 60 },
  rounds: 8,
  cycles: 3,
};

class FakeClock implements Clock {
  time = 0;
  now(): number {
    return this.time;
  }
  advance(seconds: number): void {
    this.time += seconds * 1000;
  }
}

describe("buildSequence", () => {
  it("builds Prepare, Cycles of Rounds, Rest between cycles and Cooldown", () => {
    const timer: Timer = {
      ...tabata,
      phases: { prepare: 5, work: 20, rest: 10, restBetweenCycles: 60, cooldown: 30 },
    };
    const sequence = buildSequence(timer);
    const total = sequence.reduce((sum, segment) => sum + segment.duration, 0);

    expect(sequence[0]).toEqual({ phase: "prepare", duration: 5, round: 0, cycle: 0 });
    expect(sequence[1]).toEqual({ phase: "work", duration: 20, round: 1, cycle: 1 });
    expect(sequence[2]).toEqual({ phase: "rest", duration: 10, round: 1, cycle: 1 });
    expect(sequence.at(-1)).toEqual({ phase: "cooldown", duration: 30, round: 0, cycle: 0 });
    expect(sequence.find((s) => s.phase === "restBetweenCycles")).toEqual({
      phase: "restBetweenCycles",
      duration: 60,
      round: 0,
      cycle: 1,
    });
    expect(sequence.filter((s) => s.phase === "work")).toHaveLength(24);
    expect(sequence.filter((s) => s.phase === "restBetweenCycles")).toHaveLength(2);
    expect(total).toBe(5 + 3 * 8 * 30 + 2 * 60 + 30);
  });

  it("runs only the Phases that are present", () => {
    const sequence = buildSequence({
      ...tabata,
      phases: { prepare: 5, work: 20 },
      rounds: 1,
      cycles: 1,
    });

    expect(sequence.map((s) => s.phase)).toEqual(["prepare", "work"]);
  });
});

describe("TimerEngine", () => {
  const onlyPrepareAndWork: Timer = {
    ...tabata,
    phases: { prepare: 5, work: 20 },
    rounds: 1,
    cycles: 1,
  };

  it("is idle before start", () => {
    const engine = new TimerEngine(onlyPrepareAndWork, new FakeClock());

    expect(engine.getState().status).toBe("idle");
  });

  it("runs Prepare then Work and ends", () => {
    const clock = new FakeClock();
    const engine = new TimerEngine(onlyPrepareAndWork, clock);
    engine.start();

    expect(engine.getState()).toEqual({
      status: "running",
      phase: "prepare",
      timeLeft: 5,
      round: 0,
      cycle: 0,
    });

    clock.advance(7);
    expect(engine.getState()).toMatchObject({ phase: "work", timeLeft: 18, round: 1, cycle: 1 });

    clock.advance(18);
    expect(engine.getState().status).toBe("finished");
  });

  it("walks the Phases of the 3 Cycles of 8 Rounds example", () => {
    const clock = new FakeClock();
    const engine = new TimerEngine(tabata, clock);
    engine.start();

    clock.advance(8 * 30);
    expect(engine.getState()).toMatchObject({ phase: "restBetweenCycles", cycle: 1 });

    clock.advance(60);
    expect(engine.getState()).toMatchObject({ phase: "work", round: 1, cycle: 2 });

    clock.advance(2 * 8 * 30 + 60);
    expect(engine.getState().status).toBe("finished");
  });

  it("keeps the time left while paused and after resume", () => {
    const clock = new FakeClock();
    const engine = new TimerEngine(onlyPrepareAndWork, clock);
    engine.start();
    clock.advance(2);
    engine.pause();
    clock.advance(100);

    expect(engine.getState()).toMatchObject({ status: "paused", phase: "prepare", timeLeft: 3 });

    engine.resume();
    clock.advance(1);
    expect(engine.getState()).toMatchObject({ status: "running", phase: "prepare", timeLeft: 2 });
  });

  it("ignores pause and resume in the wrong state", () => {
    const clock = new FakeClock();
    const engine = new TimerEngine(onlyPrepareAndWork, clock);

    engine.pause();
    engine.resume();
    expect(engine.getState().status).toBe("idle");

    engine.start();
    clock.advance(1);
    engine.resume();
    expect(engine.getState()).toMatchObject({ status: "running", timeLeft: 4 });

    engine.pause();
    clock.advance(10);
    engine.pause();
    expect(engine.getState()).toMatchObject({ status: "paused", timeLeft: 4 });
  });

  it("restarts from the beginning when started again while running", () => {
    const clock = new FakeClock();
    const engine = new TimerEngine(onlyPrepareAndWork, clock);
    engine.start();
    clock.advance(3);
    engine.start();

    expect(engine.getState()).toMatchObject({ status: "running", phase: "prepare", timeLeft: 5 });
  });

  it("returns to idle on stop", () => {
    const clock = new FakeClock();
    const engine = new TimerEngine(onlyPrepareAndWork, clock);
    engine.start();
    clock.advance(2);
    engine.stop();

    expect(engine.getState().status).toBe("idle");
  });
});
