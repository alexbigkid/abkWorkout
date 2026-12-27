import type { KeyValueStorage } from "@abkworkout/platform";
import type { CueSettings } from "../services/cueNotifier";

const KEY = "cue.settings";
const DEFAULTS: CueSettings = { sound: true, vibration: true };

export interface CueSettingsRepository {
  load(): Promise<CueSettings>;
  save(settings: CueSettings): Promise<void>;
}

/** Remembers whether sound and vibration are on; both are on until the user turns them off. */
export function createCueSettingsRepository(
  storage: KeyValueStorage,
  log: (message: string) => void,
): CueSettingsRepository {
  return {
    async load() {
      const text = await storage.getItem(KEY);
      if (text === null) return DEFAULTS;
      try {
        const stored = JSON.parse(text) as Partial<CueSettings>;
        return {
          sound: typeof stored.sound === "boolean" ? stored.sound : DEFAULTS.sound,
          vibration: typeof stored.vibration === "boolean" ? stored.vibration : DEFAULTS.vibration,
        };
      } catch {
        log(`${KEY}: stored data is not valid JSON, defaults used`);
        return DEFAULTS;
      }
    },
    save(settings) {
      return storage.setItem(KEY, JSON.stringify(settings));
    },
  };
}
