export const CATEGORIES = [
  "upper body",
  "lower body",
  "abs",
  "legs",
  "butt",
  "arms",
  "cardio",
  "stamina",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const PHASE_NAMES = [
  "prepare",
  "work",
  "rest",
  "restBetweenCycles",
  "cooldown",
] as const;

/** The name of a Phase of a Timer; `Phases` holds the duration of each Phase. */
export type PhaseName = (typeof PHASE_NAMES)[number];

/** Built-in ("builtin") ships with the app; Custom ("custom") was created by the user. */
export type Origin = "builtin" | "custom";

/** Phase durations in seconds; a Phase that is left out is not in the object. */
export type Phases = Partial<Record<PhaseName, number>>;

export interface Timer {
  id: string;
  name: string;
  origin: Origin;
  phases: Phases;
  rounds: number;
  cycles: number;
}

export interface Exercise {
  id: string;
  name: string;
  origin: Origin;
  categories: Category[];
  demo: string;
  videoLink: string;
  timerId?: string;
}

export interface Guide {
  id: string;
  name: string;
  origin: Origin;
  categories: Category[];
  exerciseIds: string[];
}
