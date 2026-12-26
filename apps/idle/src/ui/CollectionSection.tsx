import { View } from "react-native";
import { type FollowerId, followerIds } from "@/game/config";
import { formatPercent } from "@/game/format";
import { allFinds, findProgress, findsBonus, findsOwned } from "@/game/parcels";
import { works } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { FindTile } from "./FindTile";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

const PER_ROW = 4;
const setOf = (id: FollowerId) => allFinds.filter((find) => find.id.startsWith(`${id}/`));
const SETS = followerIds.map((id) => ({ id, finds: setOf(id) })).filter(({ finds }) => finds.length > 0);

function FindSet({ id, finds }: (typeof SETS)[number]) {
  const t = useT();
  const found = useGame((state) => finds.filter((find) => findProgress(state, find).rank > 0).length);
  const known = useGame((state) => works(state, id)) || found > 0;
  return (
    <PixelPanel className="gap-1.5 px-2 pb-3 pt-1.5">
      <View className="flex-row justify-between">
        <PixelText accessibilityRole="header" className="text-level">
          {known ? t.followerShort[id] : t.collection.unknown}
        </PixelText>
        <PixelText className="text-faded">{t.parcels.copies(found, finds.length)}</PixelText>
      </View>
      {[finds.slice(0, PER_ROW), finds.slice(PER_ROW)].map((row) => (
        <View key={row[0]?.id} className="flex-row gap-1.5">
          {row.map((find) => (
            <FindTile key={find.id} find={find} />
          ))}
        </View>
      ))}
    </PixelPanel>
  );
}

export function CollectionSection() {
  const t = useT();
  const found = useGame(findsOwned);
  const bonus = useGame((state) => formatPercent(findsBonus(state) - 1, t.locale));
  if (found === 0) return null;
  return (
    <>
      <PixelPanel tone="plum" className="px-3 pb-3 pt-2">
        <PixelText className="text-white">{t.collection.found(found, allFinds.length)}</PixelText>
        <PixelText className="text-glow">{t.collection.bonus(bonus)}</PixelText>
      </PixelPanel>
      {SETS.map((set) => (
        <FindSet key={set.id} {...set} />
      ))}
    </>
  );
}
