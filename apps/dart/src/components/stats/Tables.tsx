import { Cat } from "@purrphect/ui/cat";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { View } from "react-native";
import {
  average,
  bestTurn,
  ENOUGH_FOR_A_DOT,
  type Evening,
  legsWith,
  legsWonBy,
  mostLegs,
  recentEvenings,
  scoring,
  type Turn,
  turnsOf,
} from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate, whole } from "@/lib/format";
import { Row, RowText } from "./Row";
import { useStats } from "./StatsData";

const heading = "text-right font-nunito-bold text-xs text-muted-foreground";
const cell = "text-right text-sm";

export function CrewTable({ selected, onOpen }: { selected?: string; onOpen: (playerId: string) => void }) {
  const t = useT();
  const { crew, evenings } = useStats();
  const rows = crew
    .map((player) => {
      const recent = recentEvenings(evenings, player.id);
      const legs = legsWith(recent, player.id);
      return {
        player,
        played: legs.length,
        won: legsWonBy(legs, player.id),
        scoring: scoring(turnsOf(recent, player.id)),
      };
    })
    .sort((a, b) => b.won - a.won);
  return (
    <Panel title={t.stats.lastTen}>
      <View>
        <View className="flex-row gap-2.5 pr-6">
          <Text className={`flex-1 ${heading}`}>{t.stats.legsWon}</Text>
          <Text className={`w-16 ${heading}`}>{t.stats.scoring}</Text>
        </View>
        {rows.map((row) => (
          <Row
            key={row.player.id}
            playerId={row.player.id}
            selected={selected === row.player.id}
            onPress={() => onOpen(row.player.id)}
          >
            <Cat size={30} color={row.player.color} />
            <Text className="flex-1 font-nunito-black text-base" numberOfLines={1}>
              {row.player.name}
            </Text>
            <Text className="text-right text-xs text-muted-foreground">
              <Text className="font-nunito-black text-lg">{row.won}</Text> / {row.played}
            </Text>
            <Text className="w-16 text-right font-nunito-black text-lg">{whole(row.scoring)}</Text>
          </Row>
        ))}
      </View>
      <Text className="text-xs text-muted-foreground">{t.stats.scoringNote}</Text>
    </Panel>
  );
}

export function EveningRow({
  evening,
  selected,
  onOpen,
}: {
  evening: Evening;
  selected?: boolean;
  onOpen: (eveningId: string) => void;
}) {
  const t = useT();
  const { player } = useStats();
  const best = mostLegs(evening.legs);
  const names = best.playerIds.map((id) => player(id).name);
  return (
    <Row selected={selected} onPress={() => onOpen(evening.id)}>
      <Cat size={28} color={player(best.playerIds[0] ?? "").color} />
      <RowText title={shortDate(t, evening.at)}>
        {names.length ? `${t.and(names)}, ${t.stats.legsOf(best.won, evening.legs.length)}` : t.stats.night(names)}
      </RowText>
    </Row>
  );
}

export const openEvening = (id: string) => router.push(`/stats/evening/${id}`);
export const openPlayer = (id: string) => router.push(`/stats/player/${id}`);
export const openLeg = (id: string) => router.push(`/stats/leg/${id}`);

interface NumbersRow {
  id: string;
  title: string;
  color?: string;
  won: number;
  turns: Turn[];
  onPress: () => void;
}

export function NumbersTable({ rows }: { rows: NumbersRow[] }) {
  const t = useT();
  return (
    <View>
      <View className="flex-row gap-2">
        <View className="flex-1" />
        <Text className={`w-10 ${heading}`}>{t.stats.legs}</Text>
        <Text className={`w-14 ${heading}`}>{t.stats.scoring}</Text>
        <Text className={`w-14 ${heading}`}>{t.stats.average}</Text>
        <Text className={`w-14 ${heading}`}>{t.stats.bestTurn}</Text>
      </View>
      {rows.map((row) => (
        <Row
          key={row.id}
          playerId={row.color ? row.id : undefined}
          chevron={false}
          onPress={row.onPress}
          className="min-h-11 gap-2"
        >
          {row.color && <Cat size={24} color={row.color} />}
          <Text className="flex-1 font-nunito-bold text-sm" numberOfLines={1}>
            {row.title}
          </Text>
          <Text className="w-10 text-right font-nunito-black text-sm">{row.won}</Text>
          <Text className={`w-14 ${cell}`}>{whole(scoring(row.turns, ENOUGH_FOR_A_DOT))}</Text>
          <Text className={`w-14 ${cell}`}>{whole(average(row.turns))}</Text>
          <Text className={`w-14 ${cell}`}>{bestTurn(row.turns)?.scored ?? "–"}</Text>
        </Row>
      ))}
    </View>
  );
}
