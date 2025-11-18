import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { View, Pressable, StyleSheet, useWindowDimensions } from "react-native";
import * as Haptics from "expo-haptics";
import { useNotePlayer, NOTE_FILES, NoteId } from "../src/audio";
import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect } from "react";
import { useRef, useState } from "react";

const whiteKeys: NoteId[] = ["C4","D4","E4","F4","G4","A4","B4","C5","D5","E5","F5","G5","A5","B5"];
const blackKeys = [
  { id:"Db4", index:0 }, { id:"Eb4", index:1 },
  { id:"Gb4", index:3 }, { id:"Ab4", index:4 }, { id:"Bb4", index:5 },
  { id:"Db5", index:7 }, { id:"Eb5", index:8 },
  { id:"Gb5", index:10 },{ id:"Ab5", index:11 },{ id:"Bb5", index:12 }
];

export default function Piano() {
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const { soundOn } = useLocalSearchParams<{ soundOn?: string }>();
  const player = useNotePlayer(soundOn !== "false");
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const kbWidth = width - 40;
  const kbHeight = height - 40;
  const whiteW = kbWidth / whiteKeys.length;
  const blackW = whiteW * 0.65;
  const blackH = kbHeight * 0.6;

  const [activeWhite, setActiveWhite] = useState<NoteId | null>(null);
  const [activeBlack, setActiveBlack] = useState<NoteId | null>(null);
  const [activeNotes, setActiveNotes] = useState<Set<NoteId>>(new Set());
  const touchNoteMap = useRef(new Map<number, NoteId>());

  function hit(note: NoteId) {
    Haptics.selectionAsync();
    player.play(note);
  }

  function noteFromPoint(x: number, y: number): NoteId {
    // Check black keys first (they sit on top)
    for (const b of blackKeys) {
      const left = (b.index + 1) * whiteW - blackW / 2;
      const right = left + blackW;
      const top = 0;
      const bottom = blackH;
      if (x >= left && x <= right && y >= top && y <= bottom) {
        return b.id as NoteId;
      }
    }
    // Otherwise map to white key
    let idx = Math.floor(x / whiteW);
    if (idx < 0) idx = 0;
    if (idx >= whiteKeys.length) idx = whiteKeys.length - 1;
    return whiteKeys[idx];
  }

  function handleTouchesStart(event: any) {
    const changed = event.nativeEvent.changedTouches || [];
    const nextSet = new Set(activeNotes);
    for (const t of changed) {
      const note = noteFromPoint(t.locationX, t.locationY);
      touchNoteMap.current.set(t.identifier, note);
      if (!nextSet.has(note)) {
        nextSet.add(note);
        hit(note);
      }
    }
    setActiveNotes(nextSet);
  }
  function handleTouchesMove(event: any) {
    const changed = event.nativeEvent.changedTouches || [];
    const nextSet = new Set(activeNotes);
    for (const t of changed) {
      const newNote = noteFromPoint(t.locationX, t.locationY);
      const prevNote = touchNoteMap.current.get(t.identifier);
      if (prevNote !== newNote) {
        touchNoteMap.current.set(t.identifier, newNote);
        nextSet.add(newNote);
      }
    }
    setActiveNotes(nextSet);
  }
  function handleTouchesEnd(event: any) {
    const changed = event.nativeEvent.changedTouches || [];
    const nextSet = new Set(activeNotes);
    for (const t of changed) {
      const prevNote = touchNoteMap.current.get(t.identifier);
      if (prevNote) {
        touchNoteMap.current.delete(t.identifier);
        // Remove highlight for that note if no other touches hold it
        let stillHeld = false;
        for (const [, n] of touchNoteMap.current) {
          if (n === prevNote) { stillHeld = true; break; }
        }
        if (!stillHeld) nextSet.delete(prevNote);
      }
    }
    setActiveNotes(nextSet);
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
      <View style={[styles.kb, { width: kbWidth, height: kbHeight }]}>
        {whiteKeys.map((n, i) => (
          <View
            key={n}
            style={[
              styles.white,
              activeNotes.has(n) && styles.whiteActive,
              { width: whiteW, height: kbHeight, left: i * whiteW }
            ]}
          />
        ))}
        {blackKeys.map(b => (
          <View
            key={b.id}
            style={[
              styles.black,
              activeNotes.has(b.id as NoteId) && styles.blackActive,
              { width: blackW, height: blackH, left: (b.index+1)*whiteW - blackW/2 }
            ]}
          />
        ))}
        {/* Transparent touch layer for multi-touch */}
        <View
          style={StyleSheet.absoluteFill}
          onTouchStart={handleTouchesStart}
          onTouchMove={handleTouchesMove}
          onTouchEnd={handleTouchesEnd}
          onTouchCancel={handleTouchesEnd}
        />
      </View>
      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <View style={styles.backArrow} />
      </Pressable>
      </View>
    </>
  );
}
const styles = StyleSheet.create({
  container:{ 
    flex:1, 
    backgroundColor:"#000", 
    justifyContent:"center",
    alignItems:"center",
    padding:20,
  },
  kb:{ 
    position:"relative", 
    backgroundColor:"#222", 
    borderRadius:15, 
    overflow:"hidden",
    borderWidth:4,
    borderColor:"#fff",
  },
  white:{ 
    position:"absolute", 
    backgroundColor:"#fff", 
    borderRightWidth:1, 
    borderColor:"#ccc" 
  },
  whiteActive:{
    backgroundColor:"#e6e6e6"
  },
  black:{ 
    position:"absolute", 
    backgroundColor:"#000", 
    borderRadius:5, 
    zIndex:2 
  },
  blackActive:{
    backgroundColor:"#111"
  },
  backBtn:{
    position:"absolute",
    top:10,
    left:10,
    width:40,
    height:30,
    borderRadius:6,
    backgroundColor:"#fff",
    justifyContent:"center",
    alignItems:"center",
    zIndex:10
  },
  backArrow:{
    width:0,
    height:0,
    borderTopWidth:8,
    borderBottomWidth:8,
    borderRightWidth:12,
    borderTopColor:"transparent",
    borderBottomColor:"transparent",
    borderRightColor:"#000",
    marginLeft:6
  },
});