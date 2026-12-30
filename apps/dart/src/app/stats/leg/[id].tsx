import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useLocalSearchParams } from "expo-router";
import { LegRace } from "@/components/stats/LegRace";
import { useStats } from "@/components/stats/StatsData";
import { PageHero, StatsEmpty, StatsPage } from "@/components/stats/StatsPage";
import { useLegSummary } from "@/components/stats/Tables";
import { findLeg, type Leg, turnsIn } from "@/game/stats";
import { useColumns } from "@/hooks/useColumns";
import { useT } from "@/i18n/LanguageProvider";
import { longDate } from "@/lib/format";

const leftAfter = (leg: Leg, playerId: string) => {
  const last = turnsIn([leg], playerId).at(-1);
  return last ? last.before - last.scored : leg.start;
};

export default function LegPage() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { evenings, player } = useStats();
  const columns = useColumns();
  const summary = useLegSummary();
  const found = findLeg(evenings, id);
  if (!found) {
    return (
      <StatsPage title={t.statistics}>
        <StatsEmpty>{t.stats.empty}</StatsEmpty>
      </StatsPage>
    );
  }
  const { evening, leg } = found;
  const number = evening.legs.indexOf(leg) + 1;
  const closest = leg.playerIds
    .filter((p) => p !== leg.winnerId)
    .map((p) => ({ name: player(p).name, left: leftAfter(leg, p) }))
    .sort((a, b) => a.left - b.left)[0];
  return (
    <StatsPage title={number ? t.stats.legTitle(number, leg.start) : t.stats.unfinishedLeg(leg.start)}>
      <PageHero
        color={leg.winnerId ? player(leg.winnerId).color : undefined}
        title={summary(leg)}
        subtitle={
          closest?.left ? `${longDate(t, leg.at)}. ${t.stats.hadLeft(closest.name, closest.left)}` : longDate(t, leg.at)
        }
      />
      <Panel title={t.stats.howItWent}>
        <LegRace leg={leg} height={columns ? 300 : 210} />
        <Text className="text-xs text-muted-foreground">{t.stats.raceHint}</Text>
      </Panel>
    </StatsPage>
  );
}
