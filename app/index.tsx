import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function Home() {
  const router = useRouter();
  const [soundOn, setSoundOn] = useState(true);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>🎹 Piano App</Text>

      <Pressable
        style={styles.btn}
        onPress={() => {
          Haptics.selectionAsync();
          setSoundOn((p) => !p);
        }}
      >
        <Text style={styles.btnText}>
          {soundOn ? "🔊 Sound ON" : "🔇 Sound OFF"}
        </Text>
      </Pressable>

      <Pressable
        style={styles.btn}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push({
            pathname: "/piano",
            params: { soundOn: String(soundOn) },
          });
        }}
      >
        <Text style={styles.btnText}>▶️ Play Piano</Text>
      </Pressable>

      <Text style={styles.hint}>This will be home screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
    backgroundColor: "#111",
  },
  title: { fontSize: 30, color: "white", marginBottom: 20 },
  btn: {
    backgroundColor: "#1f6feb",
    padding: 15,
    borderRadius: 10,
    width: "80%",
  },
  btnText: { color: "white", fontSize: 18, textAlign: "center" },
  hint: { color: "#999", fontSize: 12 },
});
