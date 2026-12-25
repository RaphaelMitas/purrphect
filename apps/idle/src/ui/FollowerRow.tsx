import { View } from "react-native";
import { gte } from "@/game/big";
import { config, type FollowerId } from "@/game/config";
import { formatBig } from "@/game/format";
import { milestoneProgress } from "@/game/growth";
import { type BuyAmount, followerCost, followerIncome, nextMilestone, nextMilestoneMultiplier } from "@/game/view";
import { useT } from "@/i18n/language";
import { hire } from "@/play";
import { useGame } from "@/store/game";
import { FollowerPortrait } from "./FollowerPortrait";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { PriceButton } from "./PriceButton";
import { almostPairedWith, roleOf } from "./roles";
import { TONES } from "./tones";

export function FollowerRow({ id, amount }: { id: FollowerId; amount: BuyAmount }) {
  const t = useT();
  const level = useGame((state) => state.life.followers[id]);
  const progress = useGame((state) => milestoneProgress(state.life.followers[id]));
  const gain = useGame((state) =>
    formatBig(followerIncome(state, id, Math.max(1, state.life.followers[id])), t.locale),
  );
  const milestone = useGame((state) => nextMilestone(state, id));
  const multiplier = useGame((state) => nextMilestoneMultiplier(state, id));
  const levels = useGame((state) => String(followerCost(state, id, amount).levels));
  const cost = useGame((state) => formatBig(followerCost(state, id, amount).cost, t.locale));
  const affordable = useGame((state) => gte(state.life.treats, followerCost(state, id, amount).cost));
  const role = useGame((state) => roleOf(state, id, t));
  const partner = useGame((state) => almostPairedWith(state, id));
  const name = t.followerShort[id];

  return (
    <PixelPanel className="flex-row items-center gap-2 px-1.5 pb-1.5 pt-1">
      <View
        accessible
        accessibilityLabel={t.buy.toMilestone(multiplier, milestone)}
        className="absolute inset-x-0.5 bottom-0.5"
      >
        <PixelBar part={progress} tone="mint" height={4} back={TONES.paper.lip} />
      </View>
      <FollowerPortrait id={id} />
      <View className="flex-1">
        <View className="flex-row flex-wrap gap-x-2">
          <PixelText>{name}</PixelText>
          <PixelText className="grow text-level">{t.level(String(level))}</PixelText>
          <PixelText>{t.each(gain)}</PixelText>
        </View>
        <PixelText className={partner ? "text-level" : "text-faded"}>
          {partner ? t.almostPaired(config.pairs.level, t.followerShort[partner]) : role}
        </PixelText>
      </View>
      <PriceButton
        label={t.buy.label(name, levels, cost)}
        cost={cost}
        note={amount === 1 ? undefined : t.buy.levels(levels)}
        affordable={affordable}
        style={{ minWidth: 96 }}
        onPress={() => hire(id, amount)}
      />
    </PixelPanel>
  );
}
