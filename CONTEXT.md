# abkWorkout

A mobile workout app (iOS, Android) with a workout timer, an exercise library with demos and videos, and guided workouts. Everything lives on the device; there is no backend.

## Language

**Timer**:
A named, configurable plan made of Phases, repeated in Rounds and Cycles, that the user runs on its own or attaches to an Exercise. Any Phase can be left out. An Exercise refers to its Timer rather than copying it, so editing a Timer changes every Exercise that uses it.
_Avoid_: Stopwatch, interval timer

**Phase**:
One timed part of a Timer: Prepare, Work, Rest, Rest between cycles or Cooldown. Every Phase is optional and has its own configurable duration.
_Avoid_: Section, step, segment

**Prepare**:
The countdown before the Timer starts. Runs once.

**Work**:
The Phase in which the user does the exercise.
_Avoid_: Active, exercise time

**Rest**:
The Phase between Rounds in which the user recovers.
_Avoid_: Break, pause

**Round**:
One Work Phase followed by one Rest Phase. A Cycle contains a configurable number of Rounds.
_Avoid_: Set, interval

**Cycle**:
A group of N Rounds run back to back. The Timer repeats the Cycle a configurable number of times, with Rest between cycles in between. Prepare and Cooldown run once, outside the Cycles.
_Avoid_: Set, block, circuit

**Rest between cycles**:
The Phase between two Cycles. Does not run after the last Cycle.

**Cooldown**:
The Phase at the end of the Timer. Runs once.

**Exercise**:
A single movement in the Library, with a demo and videos. It may have a Timer attached, but does not need one.
_Avoid_: Move, workout (a workout is a Guide)

**Library**:
The browsable collection of all Exercises.
_Avoid_: Catalog, gallery

**Guide**:
An ordered list of Exercises played one after another as one flow. Each Exercise runs with its own attached Timer while its demo and video are shown. An Exercise without a Timer waits until the user taps Next. Guides are grouped by the body area or goal they train, such as upper body, lower body, abs, legs, butt, arms, cardio or stamina.
_Avoid_: Guided session, routine, program

**Category**:
A body area or goal an Exercise or Guide trains: upper body, lower body, abs, legs, butt, arms, cardio, stamina and so on. An Exercise or Guide can have several. The list is fixed and not editable by the user.
_Avoid_: Tag, group, muscle group

**Built-in**:
A Timer, Exercise or Guide that ships with the app and cannot be edited or deleted by the user.
_Avoid_: Default, preset, system

**Custom**:
A Timer, Exercise or Guide the user created.
_Avoid_: User-created, personal

**Favorite**:
A Timer, Exercise or Guide the user has marked to find again quickly.
_Avoid_: Bookmark, pinned, starred
