import { tricksOpen } from "@/game/systems";
import { nextTrickPrice, ranksToSpend } from "@/game/tricks";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { PixelText } from "@/ui/PixelText";

export function WhatRanksAreFor() {
  const { album } = useT();
  const open = useGame(tricksOpen);
  const ranks = useGame(ranksToSpend);
  const isDone = useGame((state) => nextTrickPrice(state) === null);
  const line = open ? album.ranksTeach(ranks) : album.ranksWillTeach;
  return <PixelText className="text-glow">{isDone ? album.ranksAreDone : line}</PixelText>;
}
