import { Panel } from "@purrphect/ui/panel";
import { View } from "react-native";
import { useStats } from "@/components/stats/StatsData";
import { StatsPage } from "@/components/stats/StatsPage";
import { EveningRow, openEvening } from "@/components/stats/Tables";
import { useT } from "@/i18n/LanguageProvider";

export default function Evenings() {
  const t = useT();
  const { evenings } = useStats();
  return (
    <StatsPage title={t.stats.evenings}>
      <Panel title={t.stats.all(evenings.length)}>
        <View>
          {[...evenings].reverse().map((evening) => (
            <EveningRow key={evening.id} evening={evening} onOpen={openEvening} />
          ))}
        </View>
      </Panel>
    </StatsPage>
  );
}
