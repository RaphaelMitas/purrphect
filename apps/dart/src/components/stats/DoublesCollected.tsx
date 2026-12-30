import { Cat } from "@purrphect/ui/cat";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { ScrollView, View } from "react-native";
import { label } from "@/game/segments";
import { collectedDoubles, DOUBLES, turnsOf } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { Row } from "./Row";
import { useStats } from "./StatsData";
import { openFinishing } from "./Tables";

const ROW = 48;
const CELL = 40;
const FONT_SCALE = 1.25;

export function DoublesCollected({ onOpen = openFinishing }: { onOpen?: (playerId: string) => void }) {
  const t = useT();
  const seriesColor = useSeriesColor();
  const { crew, evenings } = useStats();
  const rows = crew
    .map((player) => ({ player, collected: collectedDoubles(turnsOf(evenings, player.id)) }))
    .sort((a, b) => b.collected.size - a.collected.size);
  if (rows.length === 0) return null;

  return (
    <Panel title={t.stats.doubles}>
      <View className="flex-row">
        <View className="w-32 pt-6">
          {rows.map(({ player, collected }) => (
            <Row
              key={player.id}
              playerId={player.id}
              chevron={false}
              onPress={() => onOpen(player.id)}
              className="mr-1 gap-2"
            >
              <Cat size={28} color={player.color} />
              <View className="flex-1">
                <Text
                  className="font-nunito-black text-sm leading-4"
                  numberOfLines={1}
                  maxFontSizeMultiplier={FONT_SCALE}
                >
                  {player.name}
                </Text>
                <Text className="text-xs text-muted-foreground" maxFontSizeMultiplier={FONT_SCALE}>
                  {t.stats.outOf(collected.size, DOUBLES.length)}
                </Text>
              </View>
            </Row>
          ))}
        </View>
        <ScrollView horizontal className="flex-1" testID="doubles">
          <View>
            <View className="h-6 flex-row">
              {DOUBLES.map((double) => (
                <Text
                  key={double}
                  style={{ width: CELL }}
                  className="text-center text-xs text-muted-foreground"
                  maxFontSizeMultiplier={FONT_SCALE}
                >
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
                          <Text className="font-nunito-black text-lg text-card" maxFontSizeMultiplier={1.1}>
                            {times}
                          </Text>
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
