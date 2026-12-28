import { useWindowDimensions } from "react-native";

/** The window width from which the wide (tablet) layout is used. */
export const WIDE_MIN_WIDTH = 768;

/** Tells whether the window is wide enough for the tablet layout. */
export function useWideLayout(): boolean {
  return useWindowDimensions().width >= WIDE_MIN_WIDTH;
}
