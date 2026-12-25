import type { ReactNode } from "react";
import { Modal, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 justify-center bg-night/80 px-4">
        <View accessibilityViewIsModal className="max-h-full w-full max-w-lg self-center">
          <PixelPanel style={{ flexShrink: 1 }} className="flex-none">
            <ScrollView key={title} contentContainerClassName="gap-3 p-4 pb-5">
              <PixelText big accessibilityRole="header">
                {title}
              </PixelText>
              {children}
            </ScrollView>
          </PixelPanel>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
