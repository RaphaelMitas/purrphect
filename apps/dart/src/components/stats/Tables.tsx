import { Cat } from "@purrphect/ui/cat";
import { cn } from "@purrphect/ui/lib/utils";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { View } from "react-native";
import {
  average,
  bestTurn,
  chargedIn,
  ENOUGH_FOR_A_DOT,
  type Evening,
  type Leg,
  legsWith,
  legsWonBy,
  mostLegs,
  playersIn,
  recentEvenings,
  scoring,
  type Turn,
  turnsIn,
  turnsOf,
} from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate, whole } from "@/lib/format";
import { Row, RowText } from "./Row";
import { useStats } from "./StatsData";
import { MoreButton } from "./StatsPage";

const heading = "text-right font-nunito-bold text-xs text-muted-foreground";

export function useLegSummary() {
  const t = useT();
  const { player } = useStats();
  return (leg: Leg) =>
    leg.winnerId
      ? t.stats.inDarts(player(leg.winnerId).name, chargedIn(turnsIn([leg], leg.winnerId)))
      : t.stats.nobodyWon;
}

export function useWinners(evening: Evening) {
  const { player } = useStats();
  const { playerIds, won } = mostLegs(evening.legs);
  return {
    won,
    names: playerIds.map((id) => player(id).name),
    color: player(playerIds[0] ?? playersIn(evening)[0] ?? "").color,
  };
}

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
  if (rows.length === 0) return null;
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
            accessibilityLabel={`${row.player.name}, ${t.stats.legsOf(row.won, row.played)}, ${t.stats.scoring}: ${whole(row.scoring)}`}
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

function EveningRow({
  evening,
  selected,
  onOpen,
}: {
  evening: Evening;
  selected?: boolean;
  onOpen: (eveningId: string) => void;
}) {
  const t = useT();
  const { won, names, color } = useWinners(evening);
  return (
    <Row selected={selected} onPress={() => onOpen(evening.id)}>
      <Cat size={28} color={color} />
      <RowText title={shortDate(t, evening.at)}>
        {names.length ? `${t.and(names)}, ${t.stats.legsOf(won, evening.legs.length)}` : t.stats.night(names)}
      </RowText>
    </Row>
  );
}

export function EveningsPanel({
  title,
  evenings,
  selected,
  onOpen = openEvening,
  onAll,
}: {
  title: string;
  evenings: readonly Evening[];
  selected?: string;
  onOpen?: (eveningId: string) => void;
  onAll?: () => void;
}) {
  const t = useT();
  const all = useStats().evenings.length;
  return (
    <Panel
      title={title}
      right={
        onAll && (
          <MoreButton of={t.stats.evenings} onPress={onAll}>
            {t.stats.all(all)}
          </MoreButton>
        )
      }
    >
      <View>
        {[...evenings].reverse().map((evening) => (
          <EveningRow key={evening.id} evening={evening} selected={selected === evening.id} onOpen={onOpen} />
        ))}
      </View>
    </Panel>
  );
}

export const openEvening = (id: string) => router.push(`/stats/evening/${id}`);
export const openPlayer = (id: string) => router.push(`/stats/player/${id}`);
export const openFinishing = (id: string) => router.push(`/stats/player/${id}/finishing`);
export const openScoring = (id: string) => router.push(`/stats/player/${id}/scoring`);
export const openLeg = (id: string) => router.push(`/stats/leg/${id}`);
export const openEvenings = () => router.push("/stats/evenings");

interface NumbersRow {
  id: string;
  title: string;
  color?: string;
  won: number;
  turns: Turn[];
  onPress: () => void;
}

const COLUMNS = ["w-8", "w-14", "w-14", "w-[60px]"];

export function NumbersTable({ rows }: { rows: NumbersRow[] }) {
  const t = useT();
  const headings = [t.stats.legs, t.stats.scoring, t.stats.average, t.stats.bestTurn];
  return (
    <View>
      <View className="flex-row gap-1">
        <View className="flex-1" />
        {headings.map((title, i) => (
          <Text key={title} className={`${COLUMNS[i]} ${heading}`}>
            {title}
          </Text>
        ))}
      </View>
      {rows.map((row) => {
        const values = [
          String(row.won),
          whole(scoring(row.turns, ENOUGH_FOR_A_DOT)),
          whole(average(row.turns)),
          whole(bestTurn(row.turns)?.scored ?? null),
        ];
        return (
          <Row
            key={row.id}
            playerId={row.color ? row.id : undefined}
            chevron={false}
            onPress={row.onPress}
            accessibilityLabel={[row.title, ...headings.map((title, i) => `${title}: ${values[i]}`)].join(", ")}
            className="min-h-11 gap-1"
          >
            {row.color && <Cat size={24} color={row.color} />}
            <Text className="flex-1 font-nunito-bold text-sm" numberOfLines={1}>
              {row.title}
            </Text>
            {headings.map((title, i) => (
              <Text key={title} className={cn("text-right text-sm", COLUMNS[i], i === 0 && "font-nunito-black")}>
                {values[i]}
              </Text>
            ))}
          </Row>
        );
      })}
    </View>
  );
}
