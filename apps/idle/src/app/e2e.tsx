import { Redirect, router, Stack } from "expo-router";
import { lazy, useState } from "react";
import { View } from "react-native";
import { config, followerIds } from "@/game/config";
import { canStartNewUniverse, canStartNextLife } from "@/game/view";
import { session } from "@/store/game";
import { TextButton } from "@/ui/TextButton";

const ONE_HOUR = 3600;
const TWO_DAYS = 172_800;
const MOST_STEPS = 500;

function playUntil(goal: () => boolean) {
  for (let step = 0; step < MOST_STEPS && !goal(); step++) {
    while (session.pet());
    while (session.openParcel());
    for (const id of followerIds) session.buyFollower(id, "max");
    session.buyDemand();
    session.tick(ONE_HOUR);
    session.evolve("cosy");
  }
}

const nextLifeReady = () => canStartNextLife(session.read().state);
const newUniverseReady = () => canStartNewUniverse(session.read().state);

const SHORTCUTS = {
  "Wait for the first parcel": () => {
    while (!session.buyFollower("mouse", 1)) {
      session.pet();
      session.tick(1);
    }
    session.tick(config.parcels.firstAfterSeconds);
  },
  "Open thirty parcels": () => {
    for (let parcels = 0; parcels < 30; parcels++) {
      while (!session.openParcel()) session.tick(config.parcels.everySeconds);
    }
  },
  "Skip two days": () => session.tick(TWO_DAYS),
  "Play until the next life": () => playUntil(nextLifeReady),
  "Play until the new universe": () => {
    while (!newUniverseReady()) {
      playUntil(() => nextLifeReady() || newUniverseReady());
      if (!newUniverseReady() && !session.nextLife()) return;
    }
  },
};

const ParcelStories =
  process.env.EXPO_PUBLIC_E2E === "1" ? lazy(() => import("../../e2e/parcels/ParcelStories")) : null;

function Shortcuts() {
  const [showsParcels, setShowsParcels] = useState(false);
  if (ParcelStories && showsParcels) {
    return (
      <>
        <Stack.Screen options={{ gestureEnabled: false, statusBarStyle: "light" }} />
        <ParcelStories />
      </>
    );
  }
  return (
    <View className="flex-1 justify-center gap-4 px-10">
      {Object.entries(SHORTCUTS).map(([name, take]) => (
        <TextButton
          key={name}
          text={name}
          style={{ height: 72 }}
          onPress={() => {
            take();
            router.replace("/");
          }}
        />
      ))}
      <TextButton text="Open parcels" style={{ height: 72 }} onPress={() => setShowsParcels(true)} />
    </View>
  );
}

export default function E2e() {
  if (process.env.EXPO_PUBLIC_E2E !== "1") return <Redirect href="/" />;
  return <Shortcuts />;
}
