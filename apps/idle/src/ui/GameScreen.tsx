import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { tabsOpen } from "@/game/systems";
import { type BuyAmount, currentPlace, demandsOpen } from "@/game/view";
import { useT } from "@/i18n/language";
import { clattered, evolveMimi, petMimi, revealed } from "@/play";
import { Stage } from "@/scene/Stage";
import { useResetting } from "@/scene/scene";
import { useGame, useTrouble } from "@/store/game";
import { markSeen } from "@/store/news";
import { AlbumSection } from "./AlbumSection";
import { Counter } from "./Counter";
import { DemandCard } from "./DemandCard";
import { EvolutionCard } from "./EvolutionCard";
import { FollowerList } from "./FollowerList";
import { NextLifeSection } from "./NextLifeSection";
import { NoticePanel } from "./NoticePanel";
import { OpenSheet } from "./OpenSheet";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { SaveLocked } from "./SaveLocked";
import { type Tab, TabBar } from "./TabBar";

const STAGE_SHARE = 0.492;
const SIDE_WIDTH = 400;

function Theatre() {
  const t = useT();
  const { top } = useSafeAreaInsets();
  const place = useGame(currentPlace);
  return (
    <View className="flex-1 overflow-hidden bg-night">
      <Stage place={place} onReveal={revealed} onClatter={clattered} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.pet}
        testID="mimi"
        style={StyleSheet.absoluteFill}
        onPressIn={petMimi}
        accessibilityActions={[{ name: "activate", label: t.pet }]}
        onAccessibilityAction={petMimi}
      />
      <PixelButton
        label={t.settings.title}
        tone="paper"
        style={{ position: "absolute", right: 8, top: top + 6, width: 46, height: 46 }}
        className="items-center justify-center pb-1"
        onPress={() => router.push("/settings")}
      >
        <Picture name="icon/settings" />
      </PixelButton>
      <View pointerEvents="none" className="absolute inset-x-3 bottom-3 items-center">
        <NoticePanel />
      </View>
    </View>
  );
}

function Desk({ beside, onChoosePath }: { beside: boolean; onChoosePath: () => void }) {
  const [tab, setTab] = useState<Tab>("cat");
  const [amount, setAmount] = useState<BuyAmount>(1);
  const { top, bottom } = useSafeAreaInsets();
  const tabbed = useGame(tabsOpen);
  const demanding = useGame(demandsOpen);
  const resetting = useResetting();
  const open = (next: Tab) => {
    for (const visited of [tab, next]) if (visited !== "cat") markSeen(visited);
    setTab(next);
  };
  return (
    <View
      pointerEvents={resetting ? "none" : "auto"}
      className="bg-page"
      style={beside ? { width: SIDE_WIDTH } : { flex: 1 }}
    >
      <Counter insetTop={beside ? top : 0} />
      <ScrollView
        key={tab}
        contentContainerClassName="mx-auto w-full max-w-xl gap-1 px-2.5 pt-1"
        contentContainerStyle={{ paddingBottom: tabbed ? 12 : Math.max(bottom, 12) }}
      >
        {tab === "cat" && (
          <>
            <EvolutionCard onChoosePath={onChoosePath} />
            {demanding && <DemandCard />}
            <FollowerList amount={amount} onAmount={setAmount} />
          </>
        )}
        {tab === "mimi" && <NextLifeSection onStart={() => open("cat")} />}
        {tab === "finds" && <AlbumSection />}
      </ScrollView>
      {tabbed && <TabBar open={tab} onOpen={open} />}
    </View>
  );
}

export function GameScreen() {
  const { width, height } = useWindowDimensions();
  const sideBySide = width > height;
  const [choosing, setChoosing] = useState(false);
  const trouble = useTrouble();
  if (trouble && trouble !== "damaged") return <SaveLocked trouble={trouble} />;
  return (
    <View className="flex-1" style={{ flexDirection: sideBySide ? "row" : "column" }}>
      <View style={sideBySide ? { flex: 1 } : { height: Math.round(height * STAGE_SHARE) }}>
        <Theatre />
      </View>
      <Desk beside={sideBySide} onChoosePath={() => setChoosing(true)} />
      <OpenSheet
        choosing={choosing}
        onChoose={(path) => {
          setChoosing(false);
          if (path) evolveMimi(path);
        }}
      />
    </View>
  );
}
