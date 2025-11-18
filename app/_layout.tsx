import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerTitleAlign: "center" }}>
      <Stack.Screen name="index" options={{ title: "Piano" }} />
      <Stack.Screen name="piano" options={{ title: "Play Piano", headerShown: false }} />
    </Stack>
  );
}
