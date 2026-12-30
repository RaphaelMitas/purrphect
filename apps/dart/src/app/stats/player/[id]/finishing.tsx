import { Panel } from "@purrphect/ui/panel";
import { View } from "react-native";
import { SegmentChips } from "@/components/SegmentChip";
import { DoubleDots } from "@/components/stats/DoubleDots";
import { FinishingRate } from "@/components/stats/PlayerDetail";
import { PlayerPage } from "@/components/stats/PlayerPage";
import { Row, RowText } from "@/components/stats/Row";
import { useStats } from "@/components/stats/StatsData";
import { openLeg } from "@/components/stats/Tables";
import type { Player } from "@/db/repo";
import { collectedDoubles, DOUBLES, doubleFinishes, turnsOf } from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate } from "@/lib/format";

const HIGHEST = 5;

function Finishing({ player }: { player: Player }) {
  const t = useT();
  const { evenings } = useStats();
  const turns = turnsOf(evenings, player.id);
  const collected = collectedDoubles(turns);
  const highest = doubleFinishes(turns)
    .sort((a, b) => b.scored - a.scored)
    .slice(0, HIGHEST);
  return (
    <>
      <Panel title={t.stats.finishing} hint={t.stats.lastTen}>
        <FinishingRate playerId={player.id} />
      </Panel>
      <Panel title={t.stats.doubles} hint={t.stats.outOf(collected.size, DOUBLES.length)}>
        <DoubleDots collected={collected} color={player.color} />
      </Panel>
      {highest.length > 0 && (
        <Panel title={t.stats.highestFinishes}>
          <View>
            {highest.map((finish) => (
              <Row key={finish.legId} onPress={() => openLeg(finish.legId)}>
                <RowText title={String(finish.scored)}>{shortDate(t, finish.at)}</RowText>
                <SegmentChips darts={finish.darts} />
              </Row>
            ))}
          </View>
        </Panel>
      )}
    </>
  );
}

export default function FinishingPage() {
  const t = useT();
  return (
    <PlayerPage title={(name) => `${name}, ${t.stats.finishing}`}>
      {(player) => <Finishing player={player} />}
    </PlayerPage>
  );
}
