import { trickIds } from "@/game/config";
import { nextTrickPrice, ranksToSpend } from "@/game/tricks";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { PixelPanel } from "@/ui/PixelPanel";
import { PixelText } from "@/ui/PixelText";
import { Outfits } from "./Outfits";
import { TrickCard } from "./TrickCard";

export function TricksSection() {
  const { tricks } = useT();
  const ranks = useGame(ranksToSpend);
  const price = useGame(nextTrickPrice);
  return (
    <>
      <PixelPanel tone="plum" className="gap-0.5 px-3 pb-3 pt-2">
        <PixelText className="text-white">{price === null ? tricks.allLearned : tricks.toSpend(ranks)}</PixelText>
        {price !== null && <PixelText className="text-glow">{tricks.nextCosts(price)}</PixelText>}
        <BodyText className="text-sm leading-5 text-white">{tricks.whereRanksComeFrom}</BodyText>
      </PixelPanel>
      <Outfits />
      {trickIds.map((trick) => (
        <TrickCard key={trick} trick={trick} />
      ))}
    </>
  );
}
