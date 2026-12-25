import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { switches } from "@/store/settings";

const { AndroidHaptics, ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

function touch(onAndroid: Haptics.AndroidHaptics, elsewhere: () => Promise<void>) {
  return () => {
    if (!switches.haptics.read()) return;
    const played = Platform.OS === "android" ? Haptics.performAndroidHapticsAsync(onAndroid) : elsewhere();
    played.catch(console.error);
  };
}

export const touches = {
  pet: touch(AndroidHaptics.Clock_Tick, Haptics.selectionAsync),
  buy: touch(AndroidHaptics.Virtual_Key, () => Haptics.impactAsync(ImpactFeedbackStyle.Light)),
  milestone: touch(AndroidHaptics.Context_Click, () => Haptics.impactAsync(ImpactFeedbackStyle.Medium)),
  great: touch(AndroidHaptics.Long_Press, () => Haptics.impactAsync(ImpactFeedbackStyle.Heavy)),
  evolve: touch(AndroidHaptics.Context_Click, () => Haptics.notificationAsync(NotificationFeedbackType.Success)),
};
