import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { switchedOn } from "@/store/settings";

const { AndroidHaptics, ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

function touch(onAndroid: Haptics.AndroidHaptics, elsewhere: () => Promise<void>) {
  return () => {
    if (!switchedOn("haptics")) return;
    const played = Platform.OS === "android" ? Haptics.performAndroidHapticsAsync(onAndroid) : elsewhere();
    played.catch(console.error);
  };
}

export const touches = {
  pet: touch(AndroidHaptics.Segment_Frequent_Tick, Haptics.selectionAsync),
  buy: touch(AndroidHaptics.Virtual_Key, () => Haptics.impactAsync(ImpactFeedbackStyle.Light)),
  milestone: touch(AndroidHaptics.Context_Click, () => Haptics.impactAsync(ImpactFeedbackStyle.Medium)),
  evolve: touch(AndroidHaptics.Confirm, () => Haptics.notificationAsync(NotificationFeedbackType.Success)),
};
