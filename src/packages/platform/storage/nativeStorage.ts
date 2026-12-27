import AsyncStorage from "@react-native-async-storage/async-storage";
import type { KeyValueStorage } from "./keyValueStorage";

/** KeyValueStorage on the device; data survives an app restart. */
export const nativeStorage: KeyValueStorage = AsyncStorage;
