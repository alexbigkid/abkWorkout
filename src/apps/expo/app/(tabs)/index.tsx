import { builtinContent, createTimerRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";
import { TimerTab } from "@abkworkout/ui";

const ignoreLog = () => undefined;
const timerRepository = withBuiltin(builtinContent.timers, createTimerRepository(nativeStorage, ignoreLog));
const newId = () => `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function TimerTabRoute() {
  return <TimerTab repository={timerRepository} newId={newId} />;
}
