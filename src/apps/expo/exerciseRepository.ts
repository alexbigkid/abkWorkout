import { builtinContent, createExerciseRepository, withBuiltin } from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";

const ignoreLog = () => undefined;

/** The Exercise repository of the app: Built-in Exercises plus the Custom ones in storage. */
export const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));
