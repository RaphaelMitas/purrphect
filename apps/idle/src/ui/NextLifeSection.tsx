import { Fragment } from "react";
import { newUniverseOpen } from "@/game/systems";
import { canStartNewUniverse } from "@/game/view";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { NewUniverseCard } from "./NewUniverseCard";
import { NextLifeCard } from "./NextLifeCard";
import { StaysAndGoes } from "./StaysAndGoes";

const CARDS = { nextLife: NextLifeCard, newUniverse: NewUniverseCard };

export function NextLifeSection({ onStart }: { onStart: () => void }) {
  const universeOpen = useGame(newUniverseOpen);
  const universeReady = useGame(canStartNewUniverse);
  const kinds: Reset[] = universeReady ? ["newUniverse", "nextLife"] : ["nextLife", "newUniverse"];
  return kinds
    .filter((kind) => kind === "nextLife" || universeOpen)
    .map((kind) => {
      const Card = CARDS[kind];
      return (
        <Fragment key={kind}>
          <Card onStart={onStart} />
          <StaysAndGoes kind={kind} />
        </Fragment>
      );
    });
}
