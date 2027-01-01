import { Alert } from "react-native";
import type { Messages } from "@/i18n/en";

export function confirmDestructive(
  t: Messages,
  { title, body, action, onConfirm }: { title: string; body: string; action: string; onConfirm: () => void },
) {
  Alert.alert(title, body, [
    { text: t.keep, style: "cancel" },
    { text: action, style: "destructive", onPress: onConfirm },
  ]);
}
