import { Cat } from "@purrphect/ui/cat";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { View } from "react-native";
import { DoublesCollected } from "@/components/stats/DoublesCollected";
import { EditPlayer } from "@/components/stats/EditPlayer";
import { EveningDetail, Moments } from "@/components/stats/EveningDetail";
import { LegStrip } from "@/components/stats/LegStrip";
import { PlayerDetail } from "@/components/stats/PlayerDetail";
import { useStats } from "@/components/stats/StatsData";
import { MoreButton, StatsEmpty, StatsPage } from "@/components/stats/StatsPage";
import { CrewTable, EveningRow, openEvening, openPlayer } from "@/components/stats/Tables";
import { type Evening, mostLegs, playersIn } from "@/game/stats";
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
          right={<MoreButton onPress={() => openEvening(evening.id)}>{t.stats.more}</MoreButton>}
        >
          <LegStrip evening={evening} />
        </Panel>
      )}
      <Moments evening={evening} />
      <CrewTable onOpen={openPlayer} />
      <DoublesCollected />
      {evenings.length > 1 && (
        <Panel
          title={t.stats.earlierEvenings}
          right={<MoreButton onPress={() => router.push("/stats/evenings")}>{t.stats.all(evenings.length)}</MoreButton>}
        >
          <View>
            {evenings
              .slice(-1 - EARLIER, -1)
              .reverse()
              .map((e) => (
                <EveningRow key={e.id} evening={e} onOpen={openEvening} />
              ))}
          </View>
        </Panel>
      )}
    </>
  );
}

export default function Stats() {
  const t = useT();
  const { evenings, crew, wide } = useStats();
  const latest = evenings.at(-1);
  const everyone = new Set(evenings.flatMap(playersIn));
  const alone = everyone.size === 1 ? crew[0] : undefined;
  if (alone) {
    return (
      <StatsPage title={t.statistics} right={<EditPlayer player={alone} />}>
        <PlayerDetail player={alone} />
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
