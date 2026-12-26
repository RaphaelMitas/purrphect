import { knownTricks } from "@/game/tricks";
import { basksInSunbeam } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { PixelPanel } from "@/ui/PixelPanel";
import { TrickPicture } from "./TrickPicture";
import { namesOf } from "./words";

const STARS_HEIGHT = 38;

export function WornTricks({ top }: { top: number }) {
  const t = useT();
  const worn = useGame(({ life }) => knownTricks(life.tricks).join()).split(",");
  const isSunny = useGame(basksInSunbeam);
  const isBelowStars = useGame(({ forever }) => forever.stars > 0);
  const names = namesOf(worn, t);
  if (names === "") return null;
  return (
    <PixelPanel
      accessible
      accessibilityLabel={t.tricks.wearsNow(names)}
      pointerEvents="none"
      tone="plum"
      style={{ position: "absolute", left: 8, top: isBelowStars ? top + STARS_HEIGHT : top }}
      className="flex-row items-center gap-1.5 px-2 pb-1.5 pt-1"
    >
      {knownTricks(worn).map((trick) => (
        <TrickPicture key={trick} trick={trick} size={24} quiet={trick === "sunbeam" && !isSunny} />
      ))}
    </PixelPanel>
  );
}
