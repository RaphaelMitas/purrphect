import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "@/i18n/language";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

const TABS = ["cat", "demands"] as const;
export type Tab = (typeof TABS)[number];

export function TabBar({ open, onOpen }: { open: Tab; onOpen: (tab: Tab) => void }) {
  const t = useT();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row gap-2 bg-white px-2.5 pt-1"
      style={{ borderTopWidth: 2, borderColor: TONES.paper.edge, paddingBottom: Math.max(bottom, 6) }}
    >
      {TABS.map((tab) => {
        const selected = tab === open;
        return (
          <PixelButton
            key={tab}
            role="tab"
            label={t.tabs[tab]}
            selected={selected}
            tone={selected ? "pink" : "paper"}
            style={{ flex: 1, minHeight: 50 }}
            className="items-center justify-center py-1"
            onPress={() => onOpen(tab)}
          >
            <Picture name={`icon/${tab}`} points={1.5} />
            <PixelText className={selected ? "text-ink" : "text-faded"}>{t.tabs[tab]}</PixelText>
          </PixelButton>
        );
      })}
    </View>
  );
}
