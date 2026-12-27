# React Native for phone and tablet, native watch apps later

The first version targets phones and tablets (iOS, iPadOS, Android) with React Native and Expo, reusing the repo layout and tooling of alertcopy, and has no backend. watchOS (SwiftUI) and Wear OS (Kotlin) must be native apps in any framework, so switching to Kotlin Multiplatform would only share the small Timer state machine; we keep the Timer logic in a pure TypeScript `core` package so it can be ported with the same test cases.

## Considered Options

- **Kotlin Multiplatform + Compose Multiplatform**: shares Timer logic with both watches, but Compose on iOS is newer and none of the alertcopy toolchain carries over.
- **Flutter**: no official watch support.
