import { type ReactNode, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

const DOUBLE_TAP_MS = 500;

export function Sheet({
  title,
  actions,
  closesOutside = false,
  onClose,
  children,
}: {
  title: string;
  actions: ReactNode;
  closesOutside?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const [openedAt] = useState(Date.now);
  const closeOutside = () => {
    if (Date.now() - openedAt > DOUBLE_TAP_MS) onClose();
  };
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 justify-center bg-night/80 px-4">
        {closesOutside && <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={closeOutside} />}
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          className="max-h-full w-full max-w-lg self-center"
        >
          <PixelPanel style={{ flexShrink: 1 }} className="flex-initial gap-3 p-4 pb-5">
            <ScrollView key={title} className="flex-initial" contentContainerClassName="gap-3">
              <PixelText big accessibilityRole="header">
                {title}
              </PixelText>
              {children}
            </ScrollView>
            <View className="gap-2">{actions}</View>
          </PixelPanel>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
