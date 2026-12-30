import { useLocalSearchParams } from "expo-router";
import { EveningDetail } from "@/components/stats/EveningDetail";
import { useStats } from "@/components/stats/StatsData";
import { StatsEmpty, StatsPage } from "@/components/stats/StatsPage";
import { allLegs } from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate } from "@/lib/format";

export default function EveningPage() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { evenings } = useStats();
  const evening = evenings.find((e) => allLegs(e).some((leg) => leg.matchId === id));
  return (
    <StatsPage title={evening ? shortDate(t, evening.at) : t.stats.evenings}>
      {evening ? <EveningDetail evening={evening} /> : <StatsEmpty>{t.stats.empty}</StatsEmpty>}
    </StatsPage>
  );
}
