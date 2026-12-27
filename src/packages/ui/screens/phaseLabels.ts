import type { PhaseName } from "@abkworkout/core";

export const PHASE_LABELS: Record<PhaseName, string> = {
  prepare: "Prepare",
  work: "Work",
  rest: "Rest",
  restBetweenCycles: "Rest between cycles",
  cooldown: "Cooldown",
};
