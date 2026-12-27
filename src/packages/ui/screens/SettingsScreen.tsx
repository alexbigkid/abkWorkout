import type { CueSettings } from "@abkworkout/core";
import { StyleSheet, Switch, Text, View } from "react-native";

interface SettingsScreenProps {
  settings: CueSettings;
  onChange: (settings: CueSettings) => void;
}

/** Lets the user turn the sound and the vibration at Phase changes on or off. */
export function SettingsScreen({ settings, onChange }: SettingsScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.row}>
        <Text style={styles.label}>Sound</Text>
        <Switch
          accessibilityLabel="Sound"
          value={settings.sound}
          onValueChange={(sound) => onChange({ ...settings, sound })}
        />
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Vibration</Text>
        <Switch
          accessibilityLabel="Vibration"
          value={settings.vibration}
          onValueChange={(vibration) => onChange({ ...settings, vibration })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 18 },
});
