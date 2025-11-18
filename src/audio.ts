import { Audio } from "expo-av";

export const NOTE_FILES = {
  C4: require("../assets/notes/c4.mp3"),
  Db4: require("../assets/notes/c-4.mp3"),
  D4: require("../assets/notes/d4.mp3"),
  Eb4: require("../assets/notes/d-4.mp3"),
  E4: require("../assets/notes/e4.mp3"),
  F4: require("../assets/notes/f4.mp3"),
  Gb4: require("../assets/notes/f-4.mp3"),
  G4: require("../assets/notes/g4.mp3"),
  Ab4: require("../assets/notes/g-4.mp3"),
  A4: require("../assets/notes/a4.mp3"),
  Bb4: require("../assets/notes/a-4.mp3"),
  B4: require("../assets/notes/b4.mp3"),

  C5: require("../assets/notes/c5.mp3"),
  Db5: require("../assets/notes/c-5.mp3"),
  D5: require("../assets/notes/d5.mp3"),
  Eb5: require("../assets/notes/d-5.mp3"),
  E5: require("../assets/notes/e5.mp3"),
  F5: require("../assets/notes/f5.mp3"),
  Gb5: require("../assets/notes/f-5.mp3"),
  G5: require("../assets/notes/g5.mp3"),
  Ab5: require("../assets/notes/g-5.mp3"),
  A5: require("../assets/notes/a5.mp3"),
  Bb5: require("../assets/notes/a-5.mp3"),
  B5: require("../assets/notes/b5.mp3"),
} as const;

export type NoteId = keyof typeof NOTE_FILES;

export function useNotePlayer(soundOn: boolean) {
  return {
    async play(note: NoteId) {
      if (!soundOn) return;

      const sound = new Audio.Sound();
      try {
        await sound.loadAsync(NOTE_FILES[note]);
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
        await sound.playAsync();
      } catch (err) {
        console.log("Audio play error:", err);
      }
    },
  };
}
