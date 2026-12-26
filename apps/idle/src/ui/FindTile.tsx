import { Pressable, View } from "react-native";
import { ask } from "@/feel/question";
import { type Find, findProgress } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { findPicture } from "@/parcels/artwork";
import { useGame } from "@/store/game";
import { FindPicture } from "./FindPicture";
import { Picture } from "./Picture";
import { PixelText } from "./PixelText";
import { RARITY_TONES } from "./rarities";
import { TONES } from "./tones";

const PICTURE = { width: 64, height: 56 };

export function FindTile({ find }: { find: Find }) {
  const t = useT();
  const { rank, copies, needed } = useFindProgress(find);
  const rarity = t.parcels.rarities[find.rarity];
  const tone = RARITY_TONES[find.rarity];
  const [name] = t.finds[find.id];
  const progress = needed === null ? t.parcels.complete : t.collection.toNextRank(copies, needed, rank + 1);
  const isFound = rank > 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFound ? `${name}, ${rarity}, ${t.parcels.rank(rank)}, ${progress}` : t.collection.notFound(rarity)
      }
      accessibilityState={{ disabled: !isFound }}
      disabled={!isFound}
      onPress={() => ask({ about: "find", find })}
      className="flex-1 items-center border-2 pb-1 pt-1.5"
      style={{
        borderColor: tone.edge,
        backgroundColor: isFound ? tone.fill : TONES.plum.fill,
      }}
    >
      <FindPicture name={findPicture(find.id, rank)} {...PICTURE} color={isFound ? undefined : TONES.plum.edge} />
      {needed === null ? (
        <Picture name="icon/check" points={1.5} />
      ) : (
        <PixelText className={isFound ? undefined : "text-white"}>{isFound ? `${copies}/${needed}` : "?"}</PixelText>
      )}
      <View className="flex-row gap-0.5">
        {[1, 2, 3, 4].map((each) => (
          <View
            key={each}
            className="h-1.5 w-2.5"
            style={{ backgroundColor: each <= rank ? tone.edge : isFound ? "#FFFFFF90" : TONES.plum.light }}
          />
        ))}
      </View>
    </Pressable>
  );
}

export function useFindProgress(find: Find) {
  const rank = useGame((state) => findProgress(state, find).rank);
  const copies = useGame((state) => findProgress(state, find).copies);
  const needed = useGame((state) => findProgress(state, find).copiesForNextRank);
  return { rank, copies, needed };
}
