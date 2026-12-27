import { type CueSettings, builtinContent, createCueSettingsRepository } from "@abkworkout/core";
import { nativeCuePlayer, nativeStorage } from "@abkworkout/platform";
import { TimerScreen } from "@abkworkout/ui";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

const ignoreLog = () => undefined;
const cueSettingsRepository = createCueSettingsRepository(nativeStorage, ignoreLog);

export default function TimerTab() {
  const [cueSettings, setCueSettings] = useState<CueSettings>();

  useFocusEffect(
    useCallback(() => {
      void cueSettingsRepository.load().then(setCueSettings);
    }, []),
  );

  return <TimerScreen timers={builtinContent.timers} cuePlayer={nativeCuePlayer} cueSettings={cueSettings} />;
}
