import { Cat } from "@purrphect/ui/cat";
import { cn } from "@purrphect/ui/lib/utils";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useState } from "react";
import { View } from "react-native";
import { SegmentChips } from "@/components/SegmentChip";
import {
  byLegsWon,
  type Evening,
  type Leg,
  legsWonBy,
  moments,
  mostLegs,
  playersIn,
  turnsIn,
  turnsOf,
} from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { longDate } from "@/lib/format";
import { LegRace } from "./LegRace";
import { LegStrip } from "./LegStrip";
import { MomentText } from "./MomentText";
import { Row, RowText } from "./Row";
import { useStats } from "./StatsData";
import { PageHero } from "./StatsPage";
import { NumbersTable, openLeg, openPlayer } from "./Tables";

export function useLegSummary() {
  const t = useT();
  const { player } = useStats();
  return ({ winnerId, turns }: Leg) =>
    winnerId
      ? t.stats.inDarts(
          player(winnerId).name,
          turns.reduce((n, turn) => (turn.playerId === winnerId ? n + turn.charged : n), 0),
        )
      : t.stats.nobodyWon;
}

export function Moments({ evening }: { evening: Evening }) {
  const t = useT();
  const { crew, evenings, player } = useStats();
  const found = moments(
    evening.legs,
    evenings.slice(0, evenings.indexOf(evening)),
    crew.map((p) => p.id),
  );
  if (found.length === 0) return null;
  return (
    <Panel title={t.stats.worthRemembering}>
      <View>
        {found.map((moment) => (
          <Row key={moment.playerId} onPress={() => openLeg(moment.legId)}>
            <MomentText moment={moment} player={player(moment.playerId)} />
          </Row>
        ))}
      </View>
    </Panel>
  );
}

export function EveningDetail({ evening }: { evening: Evening }) {
  const t = useT();
  const { player, wide, columns } = useStats();
  const [selected, setSelected] = useState(evening.legs.length - 1);
  const summary = useLegSummary();
  const { legs, openLegs } = evening;
  const best = mostLegs(legs);
  const ids = byLegsWon(legs, playersIn(evening));
  const shown = legs[selected];

  return (
    <>
      <PageHero
        color={player(best.playerIds[0] ?? ids[0] ?? "").color}
        title={t.stats.night(best.playerIds.map((id) => player(id).name))}
        subtitle={`${longDate(t, evening.at)}, ${t.stats.legsOf(best.won, legs.length)}`}
      />
      {legs.length > 0 && (
        <Panel title={t.stats.whoWonEachLeg}>
          <LegStrip
            evening={evening}
            selected={wide ? selected : undefined}
            onSelect={wide ? setSelected : undefined}
          />
        </Panel>
      )}
      {wide && shown && (
        <Panel title={t.stats.legTitle(selected + 1, shown.start)} hint={summary(shown)}>
          <LegRace key={shown.id} leg={shown} beside={columns} />
        </Panel>
      )}
      <View className={cn("gap-4", columns && "flex-row items-start")}>
        <Panel title={t.stats.theEvening} className={cn(columns && "flex-1")}>
          <NumbersTable
            rows={ids.map((id) => ({
              id,
              title: player(id).name,
              color: player(id).color,
              won: legsWonBy(legs, id),
              turns: turnsOf([evening], id),
              onPress: () => openPlayer(id),
            }))}
          />
        </Panel>
        <View className={cn(columns && "flex-1")}>
          <Moments evening={evening} />
        </View>
      </View>
      {(!wide || openLegs.length > 0) && (
        <Panel title={t.stats.everyLeg}>
          <View>
            {[...(wide ? [] : legs), ...openLegs].map((leg) => (
              <Row key={leg.id} onPress={() => openLeg(leg.id)}>
                {leg.winnerId && <Cat size={28} color={player(leg.winnerId).color} />}
                <RowText
                  title={
                    openLegs.includes(leg)
                      ? t.stats.unfinishedLeg(leg.start)
                      : t.stats.legTitle(legs.indexOf(leg) + 1, leg.start)
                  }
                >
                  {openLegs.includes(leg) ? undefined : (
                    <Text className="text-xs text-muted-foreground">{summary(leg)}</Text>
                  )}
                </RowText>
                {leg.winnerId && <SegmentChips darts={turnsIn([leg], leg.winnerId).at(-1)?.darts ?? []} />}
              </Row>
            ))}
          </View>
        </Panel>
      )}
    </>
  );
}
