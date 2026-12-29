import { type CueSettings, createCueSettingsRepository } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { SettingsScreen } from "@abkworkout/ui";
import { useEffect, useState } from "react";

const ignoreLog = () => undefined;
const cueSettingsRepository = createCueSettingsRepository(nativeStorage, ignoreLog);

export default function SettingsTab() {
  const [settings, setSettings] = useState<CueSettings>({ sound: true, vibration: true });

  useEffect(() => {
    void cueSettingsRepository.load().then(setSettings);
  }, []);

  const change = (next: CueSettings) => {
    setSettings(next);
    void cueSettingsRepository.save(next);
  };

  return <SettingsScreen settings={settings} onChange={change} />;
}
