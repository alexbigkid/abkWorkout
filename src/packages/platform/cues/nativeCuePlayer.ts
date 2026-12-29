import { Vibration } from "react-native";
import type { CuePlayer } from "./cuePlayer";

const VIBRATION_MS = 300;

/** CuePlayer on the device; it vibrates, the sound is added when an audio package is installed. */
export const nativeCuePlayer: CuePlayer = {
  playSound() {},
  vibrate() {
    Vibration.vibrate(VIBRATION_MS);
  },
};
