import { tricksOpen } from "@/game/systems";
import { hasRoomForTrick, knownTricks, learnedCount } from "@/game/tricks";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { namesOf } from "./words";

export function TricksOfNextLife() {
  const t = useT();
  const open = useGame(tricksOpen);
  const names = useGame((state) => namesOf(state.forever.worn, t));
  const hasSpare = useGame(
    (state) => hasRoomForTrick(state) && learnedCount(state) > knownTricks(state.forever.worn).length,
  );
  if (!open) return null;
  return (
    <BodyText className="font-nunito-bold">
      {names ? t.tricks.willWear(names) : t.tricks.willWearNothing}
      {hasSpare && ` ${t.tricks.roomForMore}`}
    </BodyText>
  );
}
