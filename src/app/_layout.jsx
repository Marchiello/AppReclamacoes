import { NavigationBar } from "expo-navigation-bar";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar hidden />
      <NavigationBar hidden />
      <Stack
        screenOptions={{
          headerShown: false
        }}
      />
    </>
  );
}
