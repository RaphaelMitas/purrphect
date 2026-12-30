import { useStats } from "@/components/stats/StatsData";
import { StatsPage } from "@/components/stats/StatsPage";
import { EveningsPanel } from "@/components/stats/Tables";
import { useT } from "@/i18n/LanguageProvider";

export default function Evenings() {
  const t = useT();
  const { evenings } = useStats();
  return (
    <StatsPage title={t.stats.evenings}>
      <EveningsPanel title={t.stats.all(evenings.length)} evenings={evenings} />
    </StatsPage>
  );
}
