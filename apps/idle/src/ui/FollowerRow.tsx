import { View } from "react-native";
import { gte } from "@/game/big";
import type { FollowerId } from "@/game/config";
import { formatBig } from "@/game/format";
import { milestoneProgress } from "@/game/growth";
import { type BuyAmount, followerCost, followerIncome, nextMilestone, nextMilestoneMultiplier } from "@/game/view";
import { useT } from "@/i18n/language";
import { hire } from "@/play";
import { useGame } from "@/store/game";
import { Picture } from "./Picture";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { PriceButton } from "./PriceButton";
import { TONES } from "./tones";

export function FollowerRow({ id, amount }: { id: FollowerId; amount: BuyAmount }) {
  const t = useT();
  const level = useGame((state) => state.followers[id]);
  const progress = useGame((state) => milestoneProgress(state.followers[id]));
  const gain = useGame((state) => formatBig(followerIncome(state, id, Math.max(1, state.followers[id])), t.locale));
  const milestone = useGame((state) => nextMilestone(state, id));
  const multiplier = useGame((state) => nextMilestoneMultiplier(state, id));
  const levels = useGame((state) => String(followerCost(state, id, amount).levels));
  const cost = useGame((state) => formatBig(followerCost(state, id, amount).cost, t.locale));
  const affordable = useGame((state) => gte(state.treats, followerCost(state, id, amount).cost));
  const name = t.followerShort[id];

  return (
    <PixelPanel className="flex-row items-center gap-2 px-1.5 pb-1.5 pt-1">
      <View className="h-11 w-12 items-center justify-end overflow-hidden" style={{ backgroundColor: TONES.paper.lip }}>
        <Picture name={`follower/${id}/portrait`} />
      </View>
      <View className="flex-1">
        <View className="flex-row flex-wrap gap-x-2">
          <PixelText>{name}</PixelText>
          <PixelText className="text-level">{t.level(String(level))}</PixelText>
        </View>
        <View className="flex-row flex-wrap items-center gap-x-2">
          <PixelText className="grow text-faded">{t.each(gain)}</PixelText>
          <View className="w-16" accessible accessibilityLabel={t.buy.toMilestone(multiplier, milestone)}>
            <PixelBar part={progress} tone="mint" height={6} back={TONES.paper.lip} />
          </View>
        </View>
      </View>
      <PriceButton
        label={t.buy.label(name, levels, cost)}
        cost={cost}
        note={amount === 1 ? undefined : t.buy.levels(levels)}
        affordable={affordable}
        style={{ minWidth: 108 }}
        onPress={() => hire(id, amount)}
      />
    </PixelPanel>
  );
}
