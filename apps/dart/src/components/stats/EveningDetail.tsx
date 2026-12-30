import { Cat } from "@purrphect/ui/cat";
import { useWide } from "@purrphect/ui/hooks/use-wide";
import { cn } from "@purrphect/ui/lib/utils";
import { Panel } from "@purrphect/ui/panel";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { allLegs, byLegsWon, type Evening, legsWonBy, moments, playersIn, turnsOf, winningDarts } from "@/game/stats";
import { useColumns } from "@/hooks/useColumns";
import { useT } from "@/i18n/LanguageProvider";
import { longDate } from "@/lib/format";
import { LegRace } from "./LegRace";
import { LegStrip } from "./LegStrip";
import { MomentText } from "./MomentText";
import { Row, RowText } from "./Row";
import { useStats } from "./StatsData";
import { PageHero } from "./StatsPage";
import { NumbersTable, openLeg, openPlayer, useLegSummary, useWinners } from "./Tables";

export function Moments({ evening }: { evening: Evening }) {
  const t = useT();
  const { crew, evenings, player } = useStats();
  const found = useMemo(
    () =>
      moments(
        allLegs(evening),
        evenings.slice(0, evenings.indexOf(evening)),
        crew.map((p) => p.id),
      ),
    [crew, evening, evenings],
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
  const { player } = useStats();
  const wide = useWide();
  const columns = useColumns();
  const [selected, setSelected] = useState(evening.legs.length - 1);
  const summary = useLegSummary();
  const { legs, openLegs } = evening;
  const { won, names, color } = useWinners(evening);
  const ids = byLegsWon(legs, playersIn(evening));
  const shown = legs[selected];

  return (
    <>
      <PageHero
        color={color}
        title={t.stats.night(names)}
        subtitle={[longDate(t, evening.at), ...(won ? [t.stats.legsOf(won, legs.length)] : [])].join(", ")}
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
                  darts={winningDarts(leg)}
                >
                  {openLegs.includes(leg) ? undefined : summary(leg)}
                </RowText>
              </Row>
            ))}
          </View>
        </Panel>
      )}
    </>
  );
}
