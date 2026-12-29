import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import { Vibration } from "react-native";
import type { CuePlayer, SoundCue } from "./cuePlayer";

const VIBRATION_MS = 300;

const SOURCES: Record<SoundCue, number> = {
  phaseChange: require("./sounds/phaseChange.wav"),
  countdown: require("./sounds/countdown.wav"),
};

const players: Partial<Record<SoundCue, AudioPlayer>> = {};

let audioModeSet = false;

/** Sets the audio mode once: the cues play in silent mode (the Sound setting silences them) and other audio is ducked. */
function ensureAudioMode(): void {
  if (audioModeSet) return;
  audioModeSet = true;
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch(() => {
    // The cue still plays with the default audio mode.
  });
}

/** Returns the audio player of the cue, created on first use. */
function playerFor(cue: SoundCue): AudioPlayer {
  return (players[cue] ??= createAudioPlayer(SOURCES[cue]));
}

/** CuePlayer on the device; it plays the cue sounds and vibrates. */
export const nativeCuePlayer: CuePlayer = {
  playSound(cue) {
    ensureAudioMode();
    const player = playerFor(cue);
    player.seekTo(0);
    player.play();
  },
  vibrate() {
    Vibration.vibrate(VIBRATION_MS);
  },
};
