import { builtinContent, createTimerRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";

const ignoreLog = () => undefined;

/** The Timer repository of the app: Built-in Timers plus the Custom ones in storage. */
export const timerRepository = withBuiltin(builtinContent.timers, createTimerRepository(nativeStorage, ignoreLog));
