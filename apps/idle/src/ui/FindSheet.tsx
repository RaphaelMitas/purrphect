import { View } from "react-native";
import { type Find, isGreat } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { findPicture } from "@/parcels/artwork";
import { session, useGame } from "@/store/game";
import { BesideHerButton } from "./BesideHerButton";
import { BodyText } from "./BodyText";
import { FindPicture } from "./FindPicture";
import { useFindProgress } from "./FindTile";
import { PixelText } from "./PixelText";
import { RARITY_TONES } from "./rarities";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

export function FindSheet({ find, onClose }: { find: Find; onClose: () => void }) {
  const t = useT();
  const { rank, copies, needed } = useFindProgress(find);
  const isBesideHer = useGame((state) => state.forever.findsBesideHer.includes(find.id));
  const [name, ...lines] = t.finds[find.id];
  const { fill, edge } = RARITY_TONES[find.rarity];
  const seen = lines.slice(0, rank);
  const hidden = lines.length - seen.length;
  return (
    <Sheet
      title={name}
      closesOutside
      onClose={onClose}
      actions={
        <>
          {isBesideHer && (
            <TextButton
              text={t.collection.putAway}
              onPress={() => {
                session.putAway(find.id);
                onClose();
              }}
            />
          )}
          {isGreat(find.rarity) && !isBesideHer && <BesideHerButton id={find.id} onPlaced={onClose} />}
          <TextButton text={t.collection.close} tone="paper" onPress={onClose} />
        </>
      }
    >
      <View className="items-center border-2 py-4" style={{ backgroundColor: fill, borderColor: edge }}>
        <FindPicture name={findPicture(find.id, rank)} width={220} height={190} largest={4} />
      </View>
      <PixelText style={{ color: edge }}>{`${t.parcels.rarities[find.rarity]}, ${t.parcels.rank(rank)}`}</PixelText>
      {seen.map((line, index) => (
        <View key={line} className="flex-row items-center gap-3">
          {lines.length > 1 && (
            <FindPicture name={findPicture(find.id, index + 1)} width={48} height={44} largest={1} />
          )}
          <BodyText className="flex-1">{line}</BodyText>
        </View>
      ))}
      {hidden > 0 && <BodyText className="text-faded">{t.collection.partsLeft(hidden)}</BodyText>}
      <BodyText className="font-nunito-bold">
        {needed === null ? t.parcels.complete : t.collection.toNextRank(copies, needed, rank + 1)}
      </BodyText>
    </Sheet>
  );
}
