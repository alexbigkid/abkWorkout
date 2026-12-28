# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

abkWorkout is a workout timer app for phones and tablets (iOS, iPadOS, Android) built with React Native and Expo. There is no backend. See `CONTEXT.md` for the domain terms (Timer, Phase, Round, Cycle, Exercise, Guide, Library, Category, Built-in, Custom, Favorite) and `docs/adr/` for decisions.

## Layout

```
├── .github/workflows/ci.yml   ← runs `just check` on pull requests and pushes to main
├── .mise.toml                 ← tool versions (node, pnpm, just, java)
├── justfile                   ← every project command
├── package.json               ← workspace root, shared dev dependencies
├── pnpm-workspace.yaml        ← workspaces: src/apps/*, src/packages/*
├── tsconfig.base.json         ← path aliases (@abkworkout/core, platform, ui)
├── jest.config.ts             ← roots: test/
├── src/
│   ├── apps/expo/             ← Expo app shell (expo-router, supportsTablet)
│   └── packages/
│       ├── core/              ← pure TypeScript logic (Timer engine), no React
│       ├── platform/          ← native capabilities behind interfaces
│       └── ui/                ← React Native components and screens
└── test/                      ← mirrors src/; a test is `<file>.test.ts`
```

Example: `src/packages/core/services/timerEngine.ts` is tested by `test/packages/core/services/timerEngine.test.ts`.

## Commands

Every command runs through `just`; add a recipe first if one is missing. Run `just` to list them.

| Command | What it does |
| --- | --- |
| `just bootstrap` | First-time setup: `mise install` and `pnpm install` |
| `just setup` | Install the JS dependencies |
| `just start` | Start the Expo dev server (press `i` for iOS, `a` for Android) |
| `just run-ios` / `just run-android` | Build and run on the simulator / emulator |
| `just run-ipad [device]` | Build and run on an iPad simulator (default `iPad Pro 13-inch (M5)`) |
| `just run-android-tablet [avd]` | Build and run on an Android tablet emulator (default `Pixel_Tablet_API_37`); create that AVD once in Android Studio (Device Manager, Pixel Tablet, API 37), the machine only has the phone AVD `Medium_Phone_API_37.0` |
| `just test` | Unit tests (Jest) |
| `just typecheck` | `tsc -b` over all packages |
| `just lint` | ESLint |
| `just check` | typecheck, lint and test; run before every commit |

## Rules

- Use the terms of `CONTEXT.md`.
- Unit tests live under `test/` with the same path and file name as the source plus `.test`.
- Never run `tsc` directly, only `just typecheck`; plain `tsc` writes `.js` and `.d.ts` files next to the sources.
- No `console` calls (ESLint `no-console`).
- A native module used by a package (for example `@react-native-async-storage/async-storage`, `react-native-webview`) must also be declared in `src/apps/expo/package.json`: React Native links native modules only from the Expo app's own dependencies, so otherwise the app crashes at startup (unit tests do not see it).
- This repository uses SHA-256 object ids (`git rev-parse --show-object-format`). `actions/checkout` creates a SHA-1 repository and fails, so `ci.yml` checks out manually with `git init --object-format=sha256`.
