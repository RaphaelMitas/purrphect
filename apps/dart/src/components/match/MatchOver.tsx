import { Button } from "@purrphect/ui/button";
import { Cat } from "@purrphect/ui/cat";
import { RankRow } from "@purrphect/ui/rank-row";
import { Text } from "@purrphect/ui/text";
import { ScrollView, View } from "react-native";
import { SegmentChips } from "@/components/SegmentChip";
import type { Player } from "@/db/repo";
import type { VisitRecord } from "@/game/x01";
import { useT } from "@/i18n/LanguageProvider";
import { decimal } from "@/lib/format";
import { TonightSoFar } from "./TonightSoFar";

interface Standing {
  player: Player;
  legsWon: number;
  left: number;
  average: number;
}

export function MatchOver({
  matchId,
  standings,
  winningVisit,
  ended,
  onUndo,
  onRematch,
  onHome,
  busy,
}: {
  matchId: string;
  standings: Standing[];
  winningVisit?: VisitRecord;
  ended: boolean;
  onUndo: () => void;
  onRematch: () => void;
  onHome: () => void;
  busy: boolean;
}) {
  const t = useT();
  const winner = standings[0];
  return (
    <View className="absolute inset-0 items-center justify-center bg-black/40 p-4">
      <View className="max-h-full w-full max-w-md gap-4 rounded-3xl bg-card p-5">
        <ScrollView className="shrink grow-0" contentContainerClassName="gap-4">
          <View className="items-center gap-2">
            <Cat size={72} color={winner?.player.color} />
            <Text className="font-nunito-black text-2xl">
              {ended ? t.match.gameEnded : t.match.wins(winner?.player.name ?? "")}
            </Text>
            {winningVisit && (
              <View className="flex-row items-center gap-2">
                <Text className="text-sm text-muted-foreground">{t.stats.tookOut(winningVisit.scored)}</Text>
                <SegmentChips darts={winningVisit.darts} />
              </View>
            )}
          </View>
          <View>
            <View className="flex-row gap-2 px-1 pb-1">
              <Text className="flex-1 text-right text-xs text-muted-foreground">{t.stats.legs}</Text>
              <Text className="w-12 text-right text-xs text-muted-foreground">{t.stats.left}</Text>
              <Text className="w-14 text-right text-xs text-muted-foreground">{t.stats.average}</Text>
            </View>
            {standings.map((s, i) => (
              <RankRow key={s.player.id} rank={`${i + 1}.`} color={s.player.color} name={s.player.name}>
                <Text className="text-right font-nunito-black">{s.legsWon}</Text>
                <Text className="w-12 text-right text-sm">{s.left || "–"}</Text>
                <Text className="w-14 text-right text-sm">{decimal(t, s.average)}</Text>
              </RankRow>
            ))}
          </View>
          <TonightSoFar matchId={matchId} />
        </ScrollView>
        <View className="flex-row gap-2">
          <Button variant="secondary" className="flex-1 rounded-2xl" disabled={busy} onPress={onUndo}>
            <Text numberOfLines={1} adjustsFontSizeToFit>
              {ended ? t.match.keepPlaying : t.undo}
            </Text>
          </Button>
          <Button variant="secondary" className="flex-1 rounded-2xl" disabled={busy} onPress={onHome}>
            <Text numberOfLines={1} adjustsFontSizeToFit>
              {t.match.home}
            </Text>
          </Button>
          <Button className="flex-1 rounded-2xl" disabled={busy} onPress={onRematch}>
            <Text numberOfLines={1} adjustsFontSizeToFit>
              {t.match.rematch}
            </Text>
          </Button>
        </View>
      </View>
    </View>
  );
}
