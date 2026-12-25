import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { currentPlace, demandsOpen } from "@/game/view";
import { useT } from "@/i18n/language";
import { evolveMimi, petMimi, revealed } from "@/play";
import { Stage } from "@/scene/Stage";
import { useGame, useTrouble } from "@/store/game";
import { Counter } from "./Counter";
import { DemandCard } from "./DemandCard";
import { EvolutionCard } from "./EvolutionCard";
import { FollowerList } from "./FollowerList";
import { NoticePanel } from "./NoticePanel";
import { OpenSheet } from "./OpenSheet";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PurrTag } from "./PurrTag";
import { SaveLocked } from "./SaveLocked";
import { type Tab, TabBar } from "./TabBar";

const STAGE_SHARE = 0.543;
const SIDE_WIDTH = 400;

function Theatre() {
  const t = useT();
  const { top } = useSafeAreaInsets();
  const place = useGame(currentPlace);
  return (
    <View className="flex-1 overflow-hidden bg-night">
      <Stage place={place} onReveal={revealed} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.pet}
        testID="mimi"
        style={StyleSheet.absoluteFill}
        onPressIn={petMimi}
        accessibilityActions={[{ name: "activate", label: t.pet }]}
        onAccessibilityAction={petMimi}
      />
      <View pointerEvents="box-none" className="absolute inset-x-0" style={{ top: top + 6 }}>
        <Counter />
        <PixelButton
          label={t.settings.title}
          tone="paper"
          style={{ position: "absolute", right: 8, top: 0, width: 46, height: 46 }}
          className="items-center justify-center pb-1"
          onPress={() => router.push("/settings")}
        >
          <Picture name="icon/settings" />
        </PixelButton>
      </View>
      <View pointerEvents="none" className="absolute inset-x-3 bottom-6 items-center">
        <NoticePanel />
      </View>
    </View>
  );
}

function Desk({ beside, onChoosePath }: { beside: boolean; onChoosePath: () => void }) {
  const [tab, setTab] = useState<Tab>("cat");
  const { bottom } = useSafeAreaInsets();
  const tabbed = useGame(demandsOpen);
  return (
    <View className="bg-page" style={beside ? { width: SIDE_WIDTH } : { flex: 1 }}>
      <View className="z-10 items-center" style={{ marginTop: beside ? 24 : -14, marginBottom: 4 }}>
        <PurrTag />
      </View>
      <ScrollView
        contentContainerClassName="mx-auto w-full max-w-xl gap-1 px-2.5"
        contentContainerStyle={{ paddingBottom: tabbed ? 12 : Math.max(bottom, 12) }}
      >
        {tab === "cat" ? (
          <>
            <EvolutionCard onChoosePath={onChoosePath} />
            <FollowerList />
          </>
        ) : (
          <DemandCard />
        )}
      </ScrollView>
      {tabbed && <TabBar open={tab} onOpen={setTab} />}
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
