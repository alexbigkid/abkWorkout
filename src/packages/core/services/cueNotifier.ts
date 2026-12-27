import type { CuePlayer } from "@abkworkout/platform";
import type { EngineState } from "./timerEngine";

export interface CueSettings {
  sound: boolean;
  vibration: boolean;
}

const COUNTDOWN_SECONDS = 3;

/** Returns a function to call with every new EngineState; it asks the player for a cue at each Phase change and a beep in the last seconds. */
export function createCueNotifier(player: CuePlayer): (state: EngineState, settings: CueSettings) => void {
  let phaseKey: string | undefined;
  let lastBeep: number | undefined;

  return (state, settings) => {
    if (state.status === "idle") {
      phaseKey = undefined;
      return;
    }
    if (state.status === "paused") return;

    const key = state.status === "finished" ? "finished" : `${state.phase}:${state.round}:${state.cycle}`;
    if (key !== phaseKey) {
      phaseKey = key;
      lastBeep = undefined;
      if (settings.sound) player.playSound("phaseChange");
      if (settings.vibration) player.vibrate();
      return;
    }

    const second = Math.ceil(state.timeLeft);
    if (second >= 1 && second <= COUNTDOWN_SECONDS && second !== lastBeep) {
      lastBeep = second;
      if (settings.sound) player.playSound("countdown");
    }
  };
}
