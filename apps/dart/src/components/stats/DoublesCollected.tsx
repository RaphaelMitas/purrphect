import { Cat } from "@purrphect/ui/cat";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { label } from "@/game/segments";
import { collectedDoubles, DOUBLES, turnsOf } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { useStats } from "./StatsData";

const ROW = 48;
const CELL = 40;

export function DoublesCollected() {
  const t = useT();
  const seriesColor = useSeriesColor();
  const { crew, evenings } = useStats();
  const rows = crew
    .map((player) => ({ player, collected: collectedDoubles(turnsOf(evenings, player.id)) }))
    .sort((a, b) => b.collected.size - a.collected.size);

  return (
    <Panel title={t.stats.doubles}>
      <View className="flex-row">
        <View className="w-32 pt-6">
          {rows.map(({ player, collected }) => (
            <Pressable
              key={player.id}
              accessibilityRole="button"
              onPress={() => router.push(`/stats/player/${player.id}/finishing`)}
              style={{ height: ROW }}
              className="flex-row items-center gap-2 active:opacity-70"
            >
              <Cat size={28} color={player.color} />
              <View className="flex-1">
                <Text className="font-nunito-black text-sm leading-4" numberOfLines={1}>
                  {player.name}
                </Text>
                <Text className="text-xs text-muted-foreground">
                  {t.stats.collected(collected.size, DOUBLES.length)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal className="flex-1" testID="doubles">
          <View>
            <View className="h-6 flex-row">
              {DOUBLES.map((double) => (
                <Text key={double} style={{ width: CELL }} className="text-center text-xs text-muted-foreground">
                  {label(double)}
                </Text>
              ))}
            </View>
            {rows.map(({ player, collected }) => (
              <View key={player.id} style={{ height: ROW }} className="flex-row items-center">
                {DOUBLES.map((double) => {
                  const times = collected.get(double)?.length ?? 0;
                  return (
                    <View
                      key={double}
                      accessible
                      accessibilityLabel={t.stats.collectedLabel(player.name, label(double), times)}
                      style={{ width: CELL }}
                      className="items-center"
                    >
                      {times ? (
                        <View
                          className="size-8 items-center justify-center rounded-full"
                          style={{ backgroundColor: seriesColor(player.color) }}
                        >
                          <Text className="font-nunito-black text-sm text-card">{times}</Text>
                        </View>
                      ) : (
                        <View className="size-8 rounded-full border-2 border-border" />
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      <Text className="text-xs text-muted-foreground">{t.stats.doublesNote}</Text>
    </Panel>
  );
}
