import type { PhaseName, Timer } from "../models/domain";

/** Source of time in milliseconds; tests pass a fake one. */
export interface Clock {
  now(): number;
}

/** One timed stretch of a run; `round` and `cycle` are 0 for Prepare and Cooldown. */
export interface Segment {
  phase: PhaseName;
  duration: number;
  round: number;
  cycle: number;
}

export type EngineStatus = "idle" | "running" | "paused" | "finished";

export interface EngineState {
  status: EngineStatus;
  phase?: PhaseName;
  timeLeft: number;
  round: number;
  cycle: number;
}

/** Lists the Segments of a Timer in run order; a Phase that is left out is skipped. */
export function buildSequence(timer: Timer): Segment[] {
  const { phases, rounds, cycles } = timer;
  const sequence: Segment[] = [];
  const add = (phase: PhaseName, round: number, cycle: number): void => {
    const duration = phases[phase];
    if (duration !== undefined) sequence.push({ phase, duration, round, cycle });
  };

  add("prepare", 0, 0);
  for (let cycle = 1; cycle <= cycles; cycle++) {
    for (let round = 1; round <= rounds; round++) {
      add("work", round, cycle);
      add("rest", round, cycle);
    }
    if (cycle < cycles) add("restBetweenCycles", 0, cycle);
  }
  add("cooldown", 0, 0);
  return sequence;
}

/** Runs a Timer; the state is derived from the Clock, so no ticking is needed. */
export class TimerEngine {
  private readonly sequence: Segment[];
  private status: Exclude<EngineStatus, "finished"> = "idle";
  private elapsedMs = 0;
  private startedAt = 0;

  constructor(
    timer: Timer,
    private readonly clock: Clock,
  ) {
    this.sequence = buildSequence(timer);
  }

  start(): void {
    this.elapsedMs = 0;
    this.startedAt = this.clock.now();
    this.status = "running";
  }

  pause(): void {
    if (this.status !== "running") return;
    this.elapsedMs = this.currentElapsedMs();
    this.status = "paused";
  }

  resume(): void {
    if (this.status !== "paused") return;
    this.startedAt = this.clock.now();
    this.status = "running";
  }

  stop(): void {
    this.status = "idle";
    this.elapsedMs = 0;
  }

  getState(): EngineState {
    if (this.status === "idle") return { status: "idle", timeLeft: 0, round: 0, cycle: 0 };

    let remainingMs = this.currentElapsedMs();
    for (const segment of this.sequence) {
      const durationMs = segment.duration * 1000;
      if (remainingMs < durationMs) {
        return {
          status: this.status,
          phase: segment.phase,
          timeLeft: (durationMs - remainingMs) / 1000,
          round: segment.round,
          cycle: segment.cycle,
        };
      }
      remainingMs -= durationMs;
    }
    return { status: "finished", timeLeft: 0, round: 0, cycle: 0 };
  }

  private currentElapsedMs(): number {
    return this.status === "running"
      ? this.elapsedMs + this.clock.now() - this.startedAt
      : this.elapsedMs;
  }
}
