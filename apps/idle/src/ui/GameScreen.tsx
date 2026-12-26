import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { shownFindsSide } from "@/feel/findsSide";
import { useNotice } from "@/feel/notices";
import { ask } from "@/feel/question";
import { demandsOpen, tabsOpen } from "@/game/systems";
import { type BuyAmount, currentPlace } from "@/game/view";
import { useT } from "@/i18n/language";
import { clattered, petMimi, revealed, stacked } from "@/play";
import { Stage } from "@/scene/Stage";
import { useResetting } from "@/scene/scene";
import { useGame, useTrouble } from "@/store/game";
import { chooseMimiSide, markSeen, shownMimiTopic, visitFinds, visitMimi } from "@/store/news";
import { MimiSection } from "@/tricks/MimiSection";
import { WornTricks } from "@/tricks/WornTricks";
import { Counter } from "./Counter";
import { DemandCard } from "./DemandCard";
import { EvolutionCard } from "./EvolutionCard";
import { FindsSection } from "./FindsSection";
import { FollowerList } from "./FollowerList";
import { NoticePanel } from "./NoticePanel";
import { OpenSheet } from "./OpenSheet";
import { ParcelScene } from "./ParcelScene";
import { ParcelStack } from "./ParcelStack";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { SaveLocked } from "./SaveLocked";
import { StarCount } from "./StarCount";
import { type Tab, TabBar } from "./TabBar";
import { WhyFaster } from "./WhyFaster";

const STAGE_SHARE = 0.492;
const ABOVE_HER = 58;
const SIDE_WIDTH = 400;
const SHADE_BEHIND_CLOCK = "linear-gradient(#21143FB0, #21143F00)";

function Theatre() {
  const t = useT();
  const { top } = useSafeAreaInsets();
  const place = useGame(currentPlace);
  const aboutParcel = useNotice()?.about === "parcel";
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View className="flex-1 overflow-hidden bg-night" onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}>
      <Stage place={place} onReveal={revealed} onClatter={clattered} onStack={stacked} />
      <View
        pointerEvents="none"
        className="absolute inset-x-0 top-0"
        style={{ height: top * 1.5, backgroundImage: SHADE_BEHIND_CLOCK }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.pet}
        testID="mimi"
        style={StyleSheet.absoluteFill}
        onPressIn={petMimi}
        accessibilityActions={[{ name: "activate", label: t.pet }]}
        onAccessibilityAction={petMimi}
      />
      <ParcelStack {...size} />
      <StarCount top={top + 6} />
      <WornTricks top={top + 6} />
      <PixelButton
        label={t.settings.title}
        tone="paper"
        style={{ position: "absolute", right: 8, top: top + 6, width: 46, height: 46 }}
        className="items-center justify-center pb-1"
        onPress={() => router.push("/settings")}
      >
        <Picture name="icon/settings" />
      </PixelButton>
      <View
        pointerEvents="none"
        className="absolute inset-x-3 items-center"
        style={aboutParcel ? { top: top + ABOVE_HER } : { bottom: 12 }}
      >
        <NoticePanel />
      </View>
    </View>
  );
}

function Desk({ beside }: { beside: boolean }) {
  const [tab, setTab] = useState<Tab>("team");
  const [amount, setAmount] = useState<BuyAmount>(1);
  const { top, bottom } = useSafeAreaInsets();
  const tabbed = useGame(tabsOpen);
  const demanding = useGame(demandsOpen);
  const resetting = useResetting();
  const open = (next: Tab) => {
    if (tab === "finds") markSeen(shownFindsSide());
    else markSeen(tab === "mimi" ? shownMimiTopic() : tab);
    if (next === "finds") visitFinds();
    else if (next === "mimi") visitMimi();
    else markSeen(next);
    setTab(next);
  };
  const openNextLife = () => {
    markSeen("team");
    chooseMimiSide("nextLife");
    setTab("mimi");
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
        {tab === "team" && (
          <>
            <WhyFaster />
            <EvolutionCard onChoosePath={() => ask("path")} onNextLife={openNextLife} />
            {demanding && <DemandCard />}
            <FollowerList amount={amount} onAmount={setAmount} />
          </>
        )}
        {tab === "mimi" && <MimiSection />}
        {tab === "finds" && <FindsSection />}
      </ScrollView>
      {tabbed && <TabBar open={tab} onOpen={open} />}
      <OpenSheet onStartOver={() => open("team")} />
    </View>
  );
}

export function GameScreen() {
  const { width, height } = useWindowDimensions();
  const sideBySide = width > height;
  const trouble = useTrouble();
  if (trouble && trouble !== "damaged") return <SaveLocked trouble={trouble} />;
  return (
    <View className="flex-1" style={{ flexDirection: sideBySide ? "row" : "column" }}>
      <View style={sideBySide ? { flex: 1 } : { height: Math.round(height * STAGE_SHARE) }}>
        <Theatre />
      </View>
      <Desk beside={sideBySide} />
      <ParcelScene />
    </View>
  );
}
