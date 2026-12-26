import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { GameState } from "@/game/state";
import { findsOpen, nextLifeOpen } from "@/game/systems";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { useIsNew } from "@/store/news";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

const TABS = ["team", "mimi", "finds"] as const;
export type Tab = (typeof TABS)[number];

const ICONS = {
  team: { name: "follower/mouse/portrait", points: 1 },
  mimi: { name: "icon/nextLife", points: 1.5 },
  finds: { name: "icon/album", points: 1.5 },
} satisfies Record<Tab, { name: string; points: number }>;

const OPENS: Record<Tab, (state: GameState) => boolean> = {
  team: () => true,
  mimi: nextLifeOpen,
  finds: findsOpen,
};

function TabButton({
  tab,
  selected,
  isNew,
  onOpen,
}: {
  tab: Tab;
  selected: boolean;
  isNew: boolean;
  onOpen: () => void;
}) {
  const t = useT();
  const exists = useGame(OPENS[tab]);
  if (!exists) return null;
  const name = t.tabs[tab];
  return (
    <PixelButton
      role="tab"
      label={isNew ? t.somethingNew(name) : name}
      selected={selected}
      tone={selected ? "pink" : "paper"}
      style={{ flex: 1, minHeight: 50 }}
      className="items-center justify-center py-1"
      onPress={onOpen}
    >
      <View className="h-5 justify-end">
        <Picture {...ICONS[tab]} />
      </View>
      <PixelText className={selected ? "text-ink" : "text-faded"}>{name}</PixelText>
      {isNew && (
        <View
          className="absolute right-1.5 top-1.5 h-2.5 w-2.5 border-2"
          style={{ backgroundColor: TONES.pink.fill, borderColor: TONES.pink.edge }}
        />
      )}
    </PixelButton>
  );
}

export function TabBar({ open, onOpen }: { open: Tab; onOpen: (tab: Tab) => void }) {
  const { bottom } = useSafeAreaInsets();
  const resetIsReady = useIsNew("mimi");
  const trickWaits = useIsNew("tricks");
  const formsAreNew = useIsNew("forms");
  const findsAreNew = useIsNew("finds");
  const homeIsNew = useIsNew("home");
  const urgent = resetIsReady || trickWaits ? "mimi" : (formsAreNew || findsAreNew || homeIsNew) && "finds";
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row gap-1 bg-white px-2.5 pt-1"
      style={{ borderTopWidth: 2, borderColor: TONES.paper.edge, paddingBottom: Math.max(bottom, 6) }}
    >
      {TABS.map((tab) => (
        <TabButton
          key={tab}
          tab={tab}
          selected={tab === open}
          isNew={tab === urgent && tab !== open}
          onOpen={() => onOpen(tab)}
        />
      ))}
    </View>
  );
}
