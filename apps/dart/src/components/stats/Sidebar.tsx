import { ScrollView } from "react-native";
import { useColumns } from "@/hooks/useColumns";
import { useT } from "@/i18n/LanguageProvider";
import { DoublesCollected } from "./DoublesCollected";
import { useStats } from "./StatsData";
import { CrewTable, EveningsPanel } from "./Tables";

const SHOWN = 8;

export function Sidebar({
  selected,
  onPlayer,
  onFinishing,
  onEvening,
  onAllEvenings,
}: {
  selected: string | undefined;
  onPlayer: (id: string) => void;
  onFinishing: (id: string) => void;
  onEvening: (id: string) => void;
  onAllEvenings: () => void;
}) {
  const t = useT();
  const { evenings, alone } = useStats();
  const columns = useColumns();
  const open = selected ?? alone?.id ?? evenings.at(-1)?.id;
  return (
    <ScrollView
      className="grow-0 border-r-2 border-border"
      style={{ width: columns ? 380 : 320 }}
      contentContainerClassName="gap-4 p-4 pb-12"
    >
      <CrewTable selected={open} onOpen={onPlayer} />
      <EveningsPanel
        title={t.stats.evenings}
        evenings={evenings.slice(-SHOWN)}
        selected={open}
        onOpen={onEvening}
        onAll={evenings.length > SHOWN ? onAllEvenings : undefined}
      />
      <DoublesCollected onOpen={onFinishing} />
    </ScrollView>
  );
}
