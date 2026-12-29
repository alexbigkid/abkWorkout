import { Tabs } from "expo-router";

const noIcon = () => null;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Timer", tabBarIcon: noIcon }} />
      <Tabs.Screen name="library" options={{ title: "Library", tabBarIcon: noIcon }} />
      <Tabs.Screen name="guides" options={{ title: "Guides", tabBarIcon: noIcon }} />
      <Tabs.Screen name="favorites" options={{ title: "Favorites", tabBarIcon: noIcon }} />
      <Tabs.Screen name="settings" options={{ title: "Settings", tabBarIcon: noIcon }} />
    </Tabs>
  );
}
