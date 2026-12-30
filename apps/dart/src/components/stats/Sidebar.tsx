import { Panel } from "@purrphect/ui/panel";
import { ScrollView, View } from "react-native";
import { useT } from "@/i18n/LanguageProvider";
import { DoublesCollected } from "./DoublesCollected";
import { useStats } from "./StatsData";
import { MoreButton } from "./StatsPage";
import { CrewTable, EveningRow } from "./Tables";

const SHOWN = 8;

export function Sidebar({
  selected,
  onPlayer,
  onEvening,
  onAllEvenings,
}: {
  selected: string | undefined;
  onPlayer: (id: string) => void;
  onEvening: (id: string) => void;
  onAllEvenings: () => void;
}) {
  const t = useT();
  const { evenings, columns } = useStats();
  const open = selected ?? evenings.at(-1)?.id;
  return (
    <ScrollView
      className="grow-0 border-r-2 border-border"
      style={{ width: columns ? 380 : 320 }}
      contentContainerClassName="gap-4 p-4 pb-12"
    >
      <CrewTable selected={open} onOpen={onPlayer} />
      <Panel
        title={t.stats.evenings}
        right={
          evenings.length > SHOWN && <MoreButton onPress={onAllEvenings}>{t.stats.all(evenings.length)}</MoreButton>
        }
      >
        <View>
          {evenings
            .slice(-SHOWN)
            .reverse()
            .map((evening) => (
              <EveningRow key={evening.id} evening={evening} selected={open === evening.id} onOpen={onEvening} />
            ))}
        </View>
      </Panel>
      <DoublesCollected />
    </ScrollView>
  );
}
