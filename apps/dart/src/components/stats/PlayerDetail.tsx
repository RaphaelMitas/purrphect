import { Cat } from "@purrphect/ui/cat";
import { useWide } from "@purrphect/ui/hooks/use-wide";
import { cn } from "@purrphect/ui/lib/utils";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { View } from "react-native";
import type { Player } from "@/db/repo";
import {
  allLegs,
  average,
  bestTurn,
  doubleFinishes,
  ENOUGH_SHARED_LEGS,
  ENOUGH_SHOTS,
  eveningsOf,
  finishing,
  legsWith,
  legsWonBy,
  recentEvenings,
  scoring,
  shortestLegs,
  type Turn,
  turnsOf,
} from "@/game/stats";
import { useColumns } from "@/hooks/useColumns";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { legName, month, shortDate, whole } from "@/lib/format";
import { EditPlayer } from "./EditPlayer";
import { FormChart } from "./FormChart";
import { HeatBoard } from "./HeatBoard";
import { Row, RowText } from "./Row";
import { useStats } from "./StatsData";
import { MoreButton, PageHero } from "./StatsPage";
import { NumbersTable, openEvening, openFinishing, openLeg, openScoring } from "./Tables";
import { TurnBands } from "./TurnBands";

const RIVALS = 3;
const MOST_PIPS = 12;

export function useRecentTurns(playerId: string): Turn[] {
  const { evenings } = useStats();
  return turnsOf(recentEvenings(evenings, playerId), playerId);
}

export function ScoringNumbers({ playerId, stacked }: { playerId: string; stacked?: boolean }) {
  const t = useT();
  const turns = useRecentTurns(playerId);
  const scored = scoring(turns);
  return (
    <View className={cn("gap-x-6 gap-y-3", !stacked && "flex-row flex-wrap items-end")}>
      {scored !== null && (
        <View>
          <Text className="font-nunito-black text-6xl leading-[72px]">{whole(scored)}</Text>
          <Text className="text-xs text-muted-foreground">{t.stats.scoringUnit}</Text>
        </View>
      )}
      <View>
        <Text className="font-nunito-black text-3xl leading-9">{whole(average(turns))}</Text>
        <Text className="text-xs text-muted-foreground">{t.stats.averageUnit}</Text>
      </View>
      {scored === null && <Text className="text-xs text-muted-foreground">{t.stats.scoringSoon}</Text>}
    </View>
  );
}

export function FinishingRate({ playerId }: { playerId: string }) {
  const t = useT();
  const { hits, shots } = finishing(useRecentTurns(playerId));
  if (shots === 0) return <Text className="text-sm text-muted-foreground">{t.stats.noShots}</Text>;
  const oneIn = shots >= ENOUGH_SHOTS && hits > 0 ? Math.round(shots / hits) : null;
  return (
    <View className="gap-2">
      <Text className="font-nunito-black text-3xl leading-9">
        {oneIn ? t.stats.oneIn(oneIn) : t.stats.outOf(hits, shots)}
      </Text>
      {oneIn && (
        <View className="flex-row gap-2">
          {Array.from({ length: Math.min(oneIn, MOST_PIPS) }, (_, i) => `pip${i}`).map((pip, i) => (
            <View
              key={pip}
              className={cn("size-4 rounded-full border-2 border-pink-ink", i === 0 ? "bg-pink-ink" : "opacity-50")}
            />
          ))}
        </View>
      )}
      <Text className="text-sm">
        {oneIn ? `${t.stats.outOf(hits, shots)} ` : ""}
        {t.stats.shots}
      </Text>
    </View>
  );
}

function useRivals(playerId: string) {
  const { crew, evenings } = useStats();
  return crew
    .filter((rival) => rival.id !== playerId)
    .map((rival) => {
      const legs = legsWith(recentEvenings(evenings, playerId, rival.id), playerId, rival.id);
      return { rival, shared: legs.length, won: legsWonBy(legs, playerId), lost: legsWonBy(legs, rival.id) };
    })
    .filter((r) => r.shared >= ENOUGH_SHARED_LEGS)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, RIVALS);
}

function Rivals({ player, rivals }: { player: Player; rivals: ReturnType<typeof useRivals> }) {
  const seriesColor = useSeriesColor();
  return (
    <View>
      {rivals.map(({ rival, won, lost }) => (
        <Row
          key={rival.id}
          playerId={rival.id}
          onPress={() => router.push(`/stats/player/${player.id}/versus/${rival.id}`)}
        >
          <Cat size={28} color={rival.color} />
          <Text className="w-20 font-nunito-black text-sm" numberOfLines={1}>
            {rival.name}
          </Text>
          <View className="h-3 flex-1 flex-row gap-0.5">
            <View className="rounded-full" style={{ flex: won, backgroundColor: seriesColor(player.color) }} />
            <View className="rounded-full" style={{ flex: lost, backgroundColor: seriesColor(rival.color) }} />
          </View>
          <Text className="w-16 text-right font-nunito-black text-base">
            {won} : {lost}
          </Text>
        </Row>
      ))}
    </View>
  );
}

function BestRow({ value, title, turn, onPress, at }: BestRowProps) {
  const t = useT();
  return (
    <Row onPress={onPress}>
      <Text className="w-14 font-nunito-black text-2xl">{value}</Text>
      <RowText title={title} darts={turn?.darts}>
        {shortDate(t, at)}
      </RowText>
    </Row>
  );
}

interface BestRowProps {
  value: number;
  title: string;
  at: number;
  turn?: Turn;
  onPress: () => void;
}

function Bests({ playerId }: { playerId: string }) {
  const t = useT();
  const { evenings } = useStats();
  const turns = turnsOf(evenings, playerId);
  const records: [string, Turn | undefined][] = [
    [t.stats.highestFinish, bestTurn(doubleFinishes(turns))],
    [t.stats.bestTurn, bestTurn(turns)],
  ];
  return (
    <View>
      {records.map(
        ([title, turn]) =>
          turn && (
            <BestRow
              key={title}
              value={turn.scored}
              title={title}
              at={turn.at}
              turn={turn}
              onPress={() => openLeg(turn.legId)}
            />
          ),
      )}
      {shortestLegs(evenings.flatMap(allLegs), playerId)
        .slice(0, 3)
        .map(({ start, out, darts, leg }) => (
          <BestRow
            key={leg.id}
            value={darts}
            title={t.stats.fewestDarts(legName(t, start, out))}
            at={leg.at}
            onPress={() => openLeg(leg.id)}
          />
        ))}
    </View>
  );
}

export function PlayerEvenings({ playerId }: { playerId: string }) {
  const t = useT();
  const { evenings } = useStats();
  return (
    <Panel title={t.stats.byEvening}>
      <NumbersTable
        rows={recentEvenings(evenings, playerId)
          .reverse()
          .map((evening) => ({
            id: evening.id,
            title: shortDate(t, evening.at),
            won: legsWonBy(evening.legs, playerId),
            turns: turnsOf([evening], playerId),
            onPress: () => openEvening(evening.id),
          }))}
      />
    </Panel>
  );
}

export function PlayerDetail({ player }: { player: Player }) {
  const t = useT();
  const { evenings } = useStats();
  const wide = useWide();
  const columns = useColumns();
  const own = eveningsOf(evenings, player.id);
  const turns = useRecentTurns(player.id);
  const rivals = useRivals(player.id);
  const more = (of: string, open: (playerId: string) => void) => (
    <MoreButton of={of} onPress={() => open(player.id)}>
      {t.stats.more}
    </MoreButton>
  );
  const finishes = turns.some((turn) => turn.atDouble);

  const hero = (
    <PageHero
      color={player.color}
      title={player.name}
      subtitle={own[0] ? t.stats.since(own.length, month(t, own[0].at)) : t.stats.empty}
      right={wide && <EditPlayer player={player} />}
    />
  );
  if (!own.length) return hero;

  const finishingPanel = finishes && (
    <Panel title={t.stats.finishing} right={more(t.stats.finishing, openFinishing)}>
      <FinishingRate playerId={player.id} />
    </Panel>
  );
  const rivalsPanel = rivals.length > 0 && (
    <Panel title={t.stats.withRivals(player.name)} hint={t.stats.lastTenLegs}>
      <Rivals player={player} rivals={rivals} />
    </Panel>
  );
  const board = <HeatBoard turns={turns} color={player.color} />;
  const bests = (
    <Panel title={t.stats.bests}>
      <Bests playerId={player.id} />
    </Panel>
  );

  return (
    <>
      {hero}
      {columns ? (
        <>
          <Panel title={t.stats.scoring} hint={t.stats.lastTen} right={more(t.stats.scoring, openScoring)}>
            <View className="flex-row gap-6">
              <View className="w-36">
                <ScoringNumbers playerId={player.id} stacked />
              </View>
              <View className="flex-1">
                <FormChart playerId={player.id} rivals={rivals.map((r) => r.rival.id)} height={190} />
              </View>
            </View>
          </Panel>
          <View className="flex-row items-start gap-4">
            <View className="flex-1 gap-4">
              <TurnBands turns={turns} color={player.color} />
              {board}
            </View>
            <View className="flex-1 gap-4">
              {finishingPanel}
              {rivalsPanel}
              {bests}
            </View>
          </View>
          <PlayerEvenings playerId={player.id} />
        </>
      ) : (
        <>
          <Panel title={t.stats.scoring} hint={t.stats.lastTen} right={more(t.stats.scoring, openScoring)}>
            <ScoringNumbers playerId={player.id} />
            <FormChart playerId={player.id} />
          </Panel>
          {finishingPanel}
          {rivalsPanel}
          {board}
          {bests}
        </>
      )}
    </>
  );
}
