import { useMimiSide } from "@/feel/mimiSide";
import { tricksOpen } from "@/game/systems";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { chooseMimiSide } from "@/store/news";
import { Choices } from "@/ui/Choices";
import { NextLifeSection } from "@/ui/NextLifeSection";
import { TricksSection } from "./TricksSection";

export function MimiSection() {
  const { nextLife, tricks } = useT();
  const open = useGame(tricksOpen);
  const side = useMimiSide();
  if (!open) return <NextLifeSection />;
  return (
    <>
      <Choices
        label={tricks.sides}
        choices={[
          { choice: "nextLife", text: nextLife.title },
          { choice: "tricks", text: tricks.title },
        ]}
        chosen={side}
        onChoose={chooseMimiSide}
      />
      {side === "tricks" ? <TricksSection /> : <NextLifeSection />}
    </>
  );
}
