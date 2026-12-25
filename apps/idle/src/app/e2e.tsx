import { Redirect, router } from "expo-router";
import { View } from "react-native";
import { followerIds } from "@/game/config";
import { canStartNewUniverse, canStartNextLife } from "@/game/view";
import { session } from "@/store/game";
import { PixelButton } from "@/ui/PixelButton";
import { PixelText } from "@/ui/PixelText";

const TEN_MINUTES = 600;
const TWO_DAYS = 172_800;
const MOST_STEPS = 5000;

function playUntil(goal: () => boolean) {
  for (let step = 0; step < MOST_STEPS && !goal(); step++) {
    while (session.pet());
    for (const id of followerIds) session.buyFollower(id, "max");
    session.buyDemand();
    session.tick(TEN_MINUTES);
    session.evolve("cosy");
  }
}

const nextLifeReady = () => canStartNextLife(session.read().state);
const newUniverseReady = () => canStartNewUniverse(session.read().state);

const SHORTCUTS = {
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
        <PixelButton
          key={name}
          label={name}
          style={{ height: 88 }}
          className="items-center justify-center"
          onPress={() => {
            take();
            router.replace("/");
          }}
        >
          <PixelText>{name}</PixelText>
        </PixelButton>
      ))}
    </View>
  );
}

export default function E2e() {
  if (process.env.EXPO_PUBLIC_E2E !== "1") return <Redirect href="/" />;
  return <Shortcuts />;
}
