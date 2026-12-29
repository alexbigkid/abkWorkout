# abkWorkout task runner: every project command goes through `just`.
# Run `just` (no arguments) to list all recipes.

mx   := "mise exec --"
expo := "pnpm --filter @abkworkout/expo exec"

alias t  := test
alias tc := typecheck

# List all recipes
default:
    @just --list --unsorted

[group('setup')]
[doc('First-time setup on a fresh clone: trust config, install tools and dependencies')]
bootstrap:
    mise trust
    mise install
    @just setup

[group('setup')]
[doc('Install the JS dependencies (pnpm); in CI pnpm uses the frozen lockfile on its own')]
setup *args:
    {{mx}} pnpm install {{args}}

[group('setup')]
[doc('Add an Expo app dependency at the version that matches the SDK, e.g. just expo-add expo-haptics')]
expo-add *args:
    {{mx}} {{expo}} expo install {{args}}

[group('dev')]
[doc('Start the Expo dev server (press i for iOS, a for Android)')]
start:
    {{mx}} {{expo}} expo start

[group('dev')]
[doc('Build and run on the iOS simulator')]
run-ios:
    {{mx}} {{expo}} expo run:ios

[group('dev')]
[doc('Build and run on the Android emulator')]
run-android:
    {{mx}} {{expo}} expo run:android

[group('dev')]
[doc('Build and run on an iPad simulator, optional device name')]
run-ipad device="iPad Pro 13-inch (M5)":
    {{mx}} {{expo}} expo run:ios --device "{{device}}"

[group('dev')]
[doc('Build and run on an Android tablet emulator, optional AVD name')]
run-android-tablet avd="Pixel_Tablet_API_37":
    {{mx}} {{expo}} expo run:android --device "{{avd}}"

[group('quality')]
[doc('Run all unit tests')]
test *args:
    {{mx}} pnpm jest {{args}}

[group('quality')]
[doc('Type-check all packages')]
typecheck:
    {{mx}} pnpm tsc -b

[group('quality')]
[doc('Lint all packages')]
lint:
    {{mx}} pnpm eslint .

[group('quality')]
[doc('Lint and auto-fix')]
lint-fix:
    {{mx}} pnpm eslint . --fix

[group('quality')]
[doc('Run typecheck, lint and test (use before every commit)')]
check: typecheck lint test
