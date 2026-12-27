import { builtinContent } from "@abkworkout/core";
import { TimerScreen } from "@abkworkout/ui";

export default function TimerTab() {
  return <TimerScreen timers={builtinContent.timers} />;
}
