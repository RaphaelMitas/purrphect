import { Cat } from "@purrphect/ui/cat";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { DuelChart } from "@/components/stats/DuelChart";
import { PlayerPage } from "@/components/stats/PlayerPage";
import { useStats } from "@/components/stats/StatsData";
import { StatsEmpty } from "@/components/stats/StatsPage";
import type { Player } from "@/db/repo";
import {
  average,
  bestTurn,
  doubleFinishes,
  finishing,
  legsWith,
  legsWonBy,
  recentEvenings,
  scoring,
  turnsIn,
} from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { whole } from "@/lib/format";

function Versus({ players: [a, b] }: { players: [Player, Player] }) {
  const t = useT();
  const { evenings } = useStats();
  const together = recentEvenings(evenings, a.id, b.id);
  const legs = legsWith(together, a.id, b.id);
  const numbers = (id: string) => {
    const turns = turnsIn(legs, id);
    const { hits, shots } = finishing(turns);
    return [
      String(legsWonBy(legs, id)),
      whole(scoring(turns)),
      whole(average(turns)),
      t.stats.outOf(hits, shots),
      whole(bestTurn(doubleFinishes(turns))?.scored ?? null),
    ];
  };
  const [left, right] = [numbers(a.id), numbers(b.id)];
  const labels = [t.stats.legsWon, t.stats.scoring, t.stats.average, t.stats.finishing, t.stats.highestFinish];
  return (
    <>
      <View className="items-center">
        <View className="flex-row gap-6">
          <Cat size={64} color={a.color} />
          <Cat size={64} color={b.color} />
        </View>
        <Text className="mt-2 font-nunito-black text-4xl">
          {left[0]} : {right[0]}
        </Text>
        <Text className="text-sm text-muted-foreground">{t.stats.lastTenLegs}</Text>
      </View>
      <Panel title={t.stats.byEvening}>
        <DuelChart evenings={together} players={[a, b]} />
      </Panel>
      <Panel title={t.stats.sideBySide}>
        <View>
          {labels.map((label, i) => (
            <View key={label} className="min-h-11 flex-row items-center border-t border-border">
              <Text className="flex-1 text-center font-nunito-black text-base">{left[i]}</Text>
              <Text className="flex-1 text-center text-xs text-muted-foreground">{label}</Text>
              <Text className="flex-1 text-center font-nunito-black text-base">{right[i]}</Text>
            </View>
          ))}
        </View>
        <Text className="text-xs text-muted-foreground">{t.stats.onlyTogether}</Text>
      </Panel>
    </>
  );
}

export default function VersusPage() {
  const t = useT();
  const { rival } = useLocalSearchParams<{ rival: string }>();
  const { players } = useStats();
  const b = players.find((p) => p.id === rival);
  return (
    <PlayerPage title={(name) => t.and(b ? [name, b.name] : [name])}>
      {(a) => (b && a !== b ? <Versus players={[a, b]} /> : <StatsEmpty>{t.card.gone}</StatsEmpty>)}
    </PlayerPage>
  );
}
