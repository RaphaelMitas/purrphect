import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { FormChart } from "@/components/stats/FormChart";
import { PlayerEvenings, ScoringNumbers, useRecentTurns } from "@/components/stats/PlayerDetail";
import { PlayerPage } from "@/components/stats/PlayerPage";
import { useStats } from "@/components/stats/StatsData";
import { TurnBands } from "@/components/stats/TurnBands";
import type { Player } from "@/db/repo";
import { useT } from "@/i18n/LanguageProvider";

function Scoring({ player }: { player: Player }) {
  const t = useT();
  const { columns } = useStats();
  const turns = useRecentTurns(player.id);
  return (
    <>
      <Panel title={t.stats.scoring} hint={t.stats.lastTen}>
        <ScoringNumbers playerId={player.id} />
        <FormChart playerId={player.id} height={columns ? 260 : 190} />
        <Text className="text-xs text-muted-foreground">{t.stats.averageNote}</Text>
      </Panel>
      <Panel title={t.stats.turnBands} hint={t.stats.lastTen}>
        <TurnBands turns={turns} color={player.color} />
      </Panel>
      <Panel title={t.stats.byEvening}>
        <PlayerEvenings playerId={player.id} />
      </Panel>
    </>
  );
}

export default function ScoringPage() {
  const t = useT();
  return (
    <PlayerPage title={(name) => `${name}, ${t.stats.scoring}`}>{(player) => <Scoring player={player} />}</PlayerPage>
  );
}
