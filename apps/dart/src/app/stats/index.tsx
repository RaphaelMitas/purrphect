import { Cat } from "@purrphect/ui/cat";
import { useWide } from "@purrphect/ui/hooks/use-wide";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { DoublesCollected } from "@/components/stats/DoublesCollected";
import { EditPlayer } from "@/components/stats/EditPlayer";
import { EveningDetail, Moments } from "@/components/stats/EveningDetail";
import { LegStrip } from "@/components/stats/LegStrip";
import { PlayerDetail } from "@/components/stats/PlayerDetail";
import { useStats } from "@/components/stats/StatsData";
import { MoreButton, StatsEmpty, StatsPage } from "@/components/stats/StatsPage";
import { CrewTable, EveningsPanel, openEvening, openEvenings, openPlayer } from "@/components/stats/Tables";
import { type Evening, mostLegs } from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";
import { longDate } from "@/lib/format";

const EARLIER = 3;

function Overview({ evening }: { evening: Evening }) {
  const t = useT();
  const { evenings, player } = useStats();
  const best = mostLegs(evening.legs);
  return (
    <>
      <View className="items-center">
        <Cat size={76} color={player(best.playerIds[0] ?? "").color} />
        <Text className="mt-2 text-sm text-muted-foreground">{longDate(t, evening.at)}</Text>
        <Text className="text-center font-nunito-black text-3xl leading-9">
          {t.stats.night(best.playerIds.map((id) => player(id).name))}
        </Text>
        {best.won > 0 && <Text>{t.stats.legsOf(best.won, evening.legs.length)}</Text>}
      </View>
      {evening.legs.length > 0 && (
        <Panel
          title={t.stats.whoWonEachLeg}
          right={
            <MoreButton of={t.stats.theEvening} onPress={() => openEvening(evening.id)}>
              {t.stats.more}
            </MoreButton>
          }
        >
          <LegStrip evening={evening} />
        </Panel>
      )}
      <Moments evening={evening} />
      <CrewTable onOpen={openPlayer} />
      <DoublesCollected />
      {evenings.length > 1 && (
        <EveningsPanel
          title={t.stats.earlierEvenings}
          evenings={evenings.slice(-1 - EARLIER, -1)}
          onAll={openEvenings}
        />
      )}
    </>
  );
}

export default function Stats() {
  const t = useT();
  const { evenings, alone } = useStats();
  const wide = useWide();
  const latest = evenings.at(-1);
  if (alone) {
    return (
      <StatsPage title={t.statistics} right={<EditPlayer player={alone} />}>
        <PlayerDetail player={alone} />
        {!wide && (
          <>
            <DoublesCollected />
            <EveningsPanel title={t.stats.evenings} evenings={evenings.slice(-EARLIER)} onAll={openEvenings} />
          </>
        )}
      </StatsPage>
    );
  }
  return (
    <StatsPage title={t.statistics}>
      {!latest ? (
        <StatsEmpty>{t.stats.empty}</StatsEmpty>
      ) : wide ? (
        <EveningDetail key={latest.id} evening={latest} />
      ) : (
        <Overview evening={latest} />
      )}
    </StatsPage>
  );
}
