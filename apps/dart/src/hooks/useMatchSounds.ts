import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import type { Call } from "@/game/call";
import { useSoundEnabled } from "@/hooks/useSoundSettings";
import { CALL_CLIPS } from "@/lib/callerClips";
import knock1 from "../../assets/sounds/knock-1.mp3";
import knock2 from "../../assets/sounds/knock-2.mp3";

const KNOCK_VOLUME = 0.5;
const CALL_DELAY_MS = 250;
const KEEP_SESSION = { keepAudioSessionActive: true };

export function useMatchSounds() {
  const knockA = useAudioPlayer(knock1, KEEP_SESSION);
  const knockB = useAudioPlayer(knock2, KEEP_SESSION);
  const caller = useAudioPlayer(null, KEEP_SESSION);
  const knockOn = useSoundEnabled("knock");
  const callerOn = useSoundEnabled("caller");
  const knocks = useRef(0);
  const pendingCall = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: Platform.OS === "android",
      interruptionMode: "mixWithOthers",
    }).catch(console.error);
    return () => clearTimeout(pendingCall.current);
  }, []);

  const dart = (call: Call | null) => {
    if (knockOn) {
      const knock = knocks.current++ % 2 === 0 ? knockA : knockB;
      knock.volume = KNOCK_VOLUME;
      knock
        .seekTo(0)
        .then(() => knock.play())
        .catch(console.error);
    }
    const clip = call !== null && callerOn ? CALL_CLIPS[call] : undefined;
    if (clip === undefined) return;
    clearTimeout(pendingCall.current);
    pendingCall.current = setTimeout(() => {
      caller.replace(clip);
      caller.play();
    }, CALL_DELAY_MS);
  };

  const cancelCall = () => {
    clearTimeout(pendingCall.current);
    caller.pause();
  };

  return { dart, cancelCall };
}
