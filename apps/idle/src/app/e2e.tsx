import { Redirect, router } from "expo-router";
import { View } from "react-native";
import { config, followerIds, trickIds } from "@/game/config";
import { openRooms, parcelsToNextRoom } from "@/game/rooms";
import { knownTricks } from "@/game/tricks";
import { canStartNewUniverse, canStartNextLife } from "@/game/view";
import { session } from "@/store/game";
import { markRoomShown } from "@/store/introductions";
import { TextButton } from "@/ui/TextButton";

const ONE_HOUR = 3600;
const TWO_DAYS = 172_800;
const MOST_STEPS = 500;

function playUntil(goal: () => boolean) {
  for (let step = 0; step < MOST_STEPS && !goal(); step++) {
    while (session.pet());
    while (session.openParcel());
    session.revealSeen();
    openRooms(session.read().state).forEach(markRoomShown);
    for (const trick of trickIds) session.learnTrick(trick);
    session.wearTricks(knownTricks(session.read().state.forever.learned).slice(-config.tricks.mostWorn));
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
  "Wait for the first room": () => {
    SHORTCUTS["Wait for the first parcel"]();
    while (parcelsToNextRoom(session.read().state) !== 1) {
      session.tick(config.parcels.everySeconds);
      session.openParcel();
    }
    session.revealSeen();
    session.tick(config.parcels.everySeconds);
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

function Shortcuts() {
  return (
    <View className="flex-1 justify-center gap-4 px-10">
      {Object.entries(SHORTCUTS).map(([name, take]) => (
        <TextButton
          key={name}
          text={name}
          style={{ height: 88 }}
          onPress={() => {
            take();
            router.replace("/");
          }}
        />
      ))}
    </View>
  );
}

export default function E2e() {
  if (process.env.EXPO_PUBLIC_E2E !== "1") return <Redirect href="/" />;
  return <Shortcuts />;
}
