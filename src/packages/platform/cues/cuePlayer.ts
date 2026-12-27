export type SoundCue = "phaseChange" | "countdown";

/** Plays the sound and the vibration that tell the user a Phase changes. */
export interface CuePlayer {
  playSound(cue: SoundCue): void;
  vibrate(): void;
}
