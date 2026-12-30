import { Cat } from "@purrphect/ui/cat";
import { SegmentChips } from "@/components/SegmentChip";
import type { Player } from "@/db/repo";
import type { Moment } from "@/game/stats";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/LanguageProvider";
import { RowText } from "./Row";

function momentTitle(t: Messages, name: string, moment: Moment): string {
  switch (moment.kind) {
    case "firstLeg":
      return t.stats.firstLeg(name);
    case "finish":
      return t.stats.bestFinish(name, moment.points);
    case "shortest":
      return t.stats.bestShortest(name, moment.start, moment.count);
    case "turn":
      return t.stats.bestTurnYet(name, moment.points);
  }
}

export function MomentText({ moment, player }: { moment: Moment; player: Player }) {
  const t = useT();
  return (
    <>
      <Cat size={32} color={player.color} />
      <RowText title={momentTitle(t, player.name, moment)} />
      {"darts" in moment && <SegmentChips darts={moment.darts} />}
    </>
  );
}
