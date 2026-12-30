import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { FormChart } from "@/components/stats/FormChart";
import { PlayerEvenings, ScoringNumbers, useRecentTurns } from "@/components/stats/PlayerDetail";
import { PlayerPage } from "@/components/stats/PlayerPage";
import { TurnBands } from "@/components/stats/TurnBands";
import type { Player } from "@/db/repo";
import { useColumns } from "@/hooks/useColumns";
import { useT } from "@/i18n/LanguageProvider";

function Scoring({ player }: { player: Player }) {
  const t = useT();
  const columns = useColumns();
  const turns = useRecentTurns(player.id);
  return (
    <>
      <Panel title={t.stats.scoring} hint={t.stats.lastTen}>
        <ScoringNumbers playerId={player.id} />
        <FormChart playerId={player.id} height={columns ? 260 : 190} />
        <Text className="text-xs text-muted-foreground">{t.stats.averageNote}</Text>
      </Panel>
      <TurnBands turns={turns} color={player.color} />
      <PlayerEvenings playerId={player.id} />
    </>
  );
}

export default function ScoringPage() {
  const t = useT();
  return (
    <PlayerPage title={(name) => `${name}, ${t.stats.scoring}`}>{(player) => <Scoring player={player} />}</PlayerPage>
  );
}
