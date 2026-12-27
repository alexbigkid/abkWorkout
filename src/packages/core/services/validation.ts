import {
  CATEGORIES,
  PHASE_NAMES,
  type Exercise,
  type Guide,
  type Timer,
} from "../models/domain";

type Errors = string[];

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value > 0;
}

function checkName(name: string, errors: Errors): void {
  if (name.trim() === "") errors.push("name must not be empty");
}

function checkCategories(categories: readonly string[], errors: Errors): void {
  if (categories.length === 0) errors.push("at least one Category is required");
  for (const category of categories) {
    if (!(CATEGORIES as readonly string[]).includes(category)) {
      errors.push(`unknown Category: ${category}`);
    }
  }
}

/** Returns the validation errors of a Timer; an empty list means it is valid. */
export function validateTimer(timer: Timer): Errors {
  const errors: Errors = [];
  checkName(timer.name, errors);
  for (const phase of PHASE_NAMES) {
    const duration = timer.phases[phase];
    if (duration !== undefined && !(Number.isFinite(duration) && duration >= 0)) {
      errors.push(`${phase} duration must be a number of at least 0`);
    }
  }
  if (!isPositiveInteger(timer.rounds)) errors.push("Rounds must be a whole number of at least 1");
  if (!isPositiveInteger(timer.cycles)) errors.push("Cycles must be a whole number of at least 1");
  return errors;
}

/** Returns the validation errors of an Exercise; an empty list means it is valid. */
export function validateExercise(exercise: Exercise): Errors {
  const errors: Errors = [];
  checkName(exercise.name, errors);
  checkCategories(exercise.categories, errors);
  if (exercise.demo.trim() === "") errors.push("demo must not be empty");
  if (exercise.videoLink.trim() === "") errors.push("videoLink must not be empty");
  if (exercise.timerId === "") errors.push("Timer id must not be empty");
  return errors;
}

/** Returns the validation errors of a Guide; an empty list means it is valid. */
export function validateGuide(guide: Guide): Errors {
  const errors: Errors = [];
  checkName(guide.name, errors);
  checkCategories(guide.categories, errors);
  if (guide.exerciseIds.length === 0) errors.push("at least one Exercise is required");
  return errors;
}
