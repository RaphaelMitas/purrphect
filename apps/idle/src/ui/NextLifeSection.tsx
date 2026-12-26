import { Fragment } from "react";
import { ask } from "@/feel/question";
import { newUniverseOpen } from "@/game/systems";
import { canStartNewUniverse } from "@/game/view";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { NewUniverseCard } from "./NewUniverseCard";
import { NextLifeCard } from "./NextLifeCard";
import { StaysAndGoes } from "./StaysAndGoes";

const CARDS = { nextLife: NextLifeCard, newUniverse: NewUniverseCard };

export function NextLifeSection() {
  const universeOpen = useGame(newUniverseOpen);
  const universeReady = useGame(canStartNewUniverse);
  const kinds: Reset[] = universeReady ? ["newUniverse", "nextLife"] : ["nextLife", "newUniverse"];
  return kinds
    .filter((kind) => kind === "nextLife" || universeOpen)
    .map((kind) => {
      const Card = CARDS[kind];
      return (
        <Fragment key={kind}>
          <Card onAsk={() => ask({ about: "reset", kind })} />
          <StaysAndGoes kind={kind} />
        </Fragment>
      );
    });
}
