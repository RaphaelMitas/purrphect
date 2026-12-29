import { Cat } from "@purrphect/ui/cat";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { useWindowDimensions, View } from "react-native";
import type { QueueEntry } from "@/components/match/UpNext";
import { SegmentChips } from "@/components/SegmentChip";
import type { Suggestion } from "@/game/predict";
import { label } from "@/game/segments";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/LanguageProvider";
import { percent } from "@/lib/format";

function names(t: Messages, entries: QueueEntry[]): string {
  const shown = entries.slice(0, 2).map((e) => `${e.player.name} (${e.remaining})`);
  const more = entries.length - shown.length;
  return more > 0 ? t.match.more(shown.join(", "), more) : t.and(shown);
}

function Hint({ fit, children }: { fit?: boolean; children: string }) {
  return (
    <Text className="shrink text-sm" numberOfLines={fit ? 1 : undefined} adjustsFontSizeToFit={fit}>
      {children}
    </Text>
  );
}

export function CatBubble({
  suggestion,
  onFinish,
  compact,
  brief,
}: {
  suggestion: Suggestion;
  onFinish: QueueEntry[];
  compact?: boolean;
  brief?: boolean;
}) {
  const t = useT();
  const { route, alternative, setup, fallback, remaining, chance, getIn } = suggestion;
  const { fontScale } = useWindowDimensions();
  const oneLine = brief && fontScale <= 1;
  const line = cn("flex-row items-center gap-2", !oneLine && "flex-wrap");
  return (
    <View className="flex-row items-center gap-3">
      <Cat size={compact ? 36 : 56} />
      <View className="min-h-[52px] flex-1 justify-center gap-2 rounded-3xl bg-card px-4 py-3">
        {getIn ? (
          <Hint fit={oneLine}>{t.match.getIn[getIn]}</Hint>
        ) : route ? (
          <View className={line}>
            <Hint fit={oneLine}>{t.match.checkoutGo(remaining)}</Hint>
            <SegmentChips darts={route.darts} />
            <Text className="font-nunito-black text-sm text-pink-ink">{percent(t, chance)}</Text>
          </View>
        ) : setup && setup.leaves > 170 ? (
          <View className={line}>
            <Hint fit={oneLine}>{t.match.scoreBig(remaining)}</Hint>
            <SegmentChips darts={[setup.aim]} />
          </View>
        ) : setup ? (
          <View className={line}>
            <Hint fit={oneLine}>{t.match.noOut(remaining)}</Hint>
            <SegmentChips darts={[setup.aim]} />
            <Hint fit={oneLine}>{t.match.toLeave}</Hint>
            <Text className="font-nunito-black text-sm">{setup.leaves}</Text>
          </View>
        ) : null}
        {alternative && !brief && (
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-sm text-muted-foreground">{t.match.or}</Text>
            <SegmentChips darts={alternative.darts} />
          </View>
        )}
        {fallback && !compact && (
          <View className="flex-row flex-wrap items-center gap-2 border-t border-dashed border-border pt-2">
            <Text className="text-xs text-muted-foreground">
              {t.match.missInto(label(fallback.single), fallback.leaves)}
            </Text>
            {fallback.route ? (
              <SegmentChips darts={fallback.route.darts} />
            ) : fallback.setup ? (
              <>
                <Text className="text-xs text-muted-foreground">{t.match.aim}</Text>
                <SegmentChips darts={[fallback.setup.aim]} />
              </>
            ) : (
              <Text className="text-xs">{t.match.justScore}</Text>
            )}
          </View>
        )}
        {onFinish.length > 0 && !brief && (
          <Text className="text-xs text-butter-ink">{t.match.canFinish(names(t, onFinish), onFinish.length)}</Text>
        )}
      </View>
    </View>
  );
}
