import {
  type Exercise,
  applyAttachments,
  builtinContent,
  createAttachmentRepository,
  createExerciseRepository,
  withBuiltin,
} from "@abkworkout/core";
import { nativeStorage } from "@abkworkout/platform";

const ignoreLog = () => undefined;

/** The Exercise repository of the app: Built-in Exercises plus the Custom ones in storage. */
export const exerciseRepository = withBuiltin(builtinContent.exercises, createExerciseRepository(nativeStorage, ignoreLog));

/** The Timers attached to Exercises, Built-in and Custom. */
export const attachmentRepository = createAttachmentRepository(nativeStorage, ignoreLog);

/** Lists the Exercises with their attached Timers applied. */
export async function listExercises(): Promise<Exercise[]> {
  return applyAttachments(await exerciseRepository.list(), await attachmentRepository.load());
}
