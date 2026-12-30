import { Cat } from "@purrphect/ui/cat";
import { Text } from "@purrphect/ui/text";
import { useMemo } from "react";
import { View } from "react-native";
import { MomentText } from "@/components/stats/MomentText";
import { byId, isRegular, loadPlayersAndMatches } from "@/db/repo";
import { byLegsWon, groupEvenings, legsWonBy, moments, playersIn, splitAtMatch } from "@/game/stats";
import { useFocusData } from "@/hooks/useFocusData";
import { useT } from "@/i18n/LanguageProvider";

export function TonightSoFar({ matchId }: { matchId: string }) {
  const t = useT();
  const [data] = useFocusData(loadPlayersAndMatches);
  const evening = useMemo(
    () => (data ? splitAtMatch(groupEvenings(data.matches), matchId) : undefined),
    [data, matchId],
  );
  if (!data || !evening) return null;

  const { tonight, match, before } = evening;
  const players = byId(data.players);
  const [moment] = moments(
    match,
    before,
    data.players.filter(isRegular).map((p) => p.id),
  );
  const star = players.get(moment?.playerId ?? "");
  const earlierTonight = tonight.legs.some((leg) => leg.matchId !== matchId);

  return (
    <>
      {moment && star && (
        <View className="flex-row items-center gap-2.5 rounded-2xl bg-background p-3">
          <MomentText moment={moment} player={star} />
        </View>
      )}
      {earlierTonight && (
        <View className="gap-2 rounded-2xl bg-background p-3">
          <View className="flex-row justify-between">
            <Text className="font-nunito-black text-sm">{t.stats.tonight}</Text>
            <Text className="text-xs text-muted-foreground">{t.stats.legsWon}</Text>
          </View>
          <View className="flex-row flex-wrap gap-x-4 gap-y-2">
            {byLegsWon(tonight.legs, playersIn(tonight)).map((id) => {
              const player = players.get(id);
              return (
                <View key={id} className="flex-row items-center gap-1.5">
                  <Cat size={24} color={player?.color} />
                  <Text className="text-sm">{player?.name}</Text>
                  <Text className="font-nunito-black text-lg">{legsWonBy(tonight.legs, id)}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </>
  );
}
