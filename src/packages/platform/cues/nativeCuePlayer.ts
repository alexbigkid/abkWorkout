import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import { Vibration } from "react-native";
import type { CuePlayer, SoundCue } from "./cuePlayer";

const VIBRATION_MS = 300;

const SOURCES: Record<SoundCue, number> = {
  phaseChange: require("./sounds/phaseChange.wav"),
  countdown: require("./sounds/countdown.wav"),
};

const players: Partial<Record<SoundCue, AudioPlayer>> = {};

/** Returns the audio player of the cue, created on first use. */
function playerFor(cue: SoundCue): AudioPlayer {
  return (players[cue] ??= createAudioPlayer(SOURCES[cue]));
}

/** CuePlayer on the device; it plays the cue sounds and vibrates. */
export const nativeCuePlayer: CuePlayer = {
  playSound(cue) {
    const player = playerFor(cue);
    player.seekTo(0);
    player.play();
  },
  vibrate() {
    Vibration.vibrate(VIBRATION_MS);
  },
};
