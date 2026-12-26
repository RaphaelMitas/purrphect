import { View } from "react-native";
import type { FollowerId } from "@/game/config";
import { type Find, findProgress, findsOf, isGreat, setsInPlay } from "@/game/parcels";
import { parcelsToRoom, roomOpen } from "@/game/rooms";
import { whatRoomDoes } from "@/home/roomWords";
import { useT } from "@/i18n/language";
import { findPicture } from "@/parcels/artwork";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { FindPicture } from "./FindPicture";
import { PixelText } from "./PixelText";
import { RARITY_TONES } from "./rarities";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";
import { TONES } from "./tones";

function Furniture({ find }: { find: Find }) {
  const t = useT();
  const rank = useGame((state) => findProgress(state, find).rank);
  const [name] = t.finds[find.id];
  const rarity = t.parcels.rarities[find.rarity];
  return (
    <View accessible className="flex-row items-center gap-3">
      <FindPicture
        name={findPicture(find.id, rank)}
        width={64}
        height={56}
        largest={1}
        color={rank > 0 ? undefined : TONES.plum.edge}
      />
      <View className="flex-1">
        <PixelText>{rank > 0 ? name : t.collection.notFound(rarity)}</PixelText>
        {rank > 0 && (
          <PixelText
            style={{ color: RARITY_TONES[find.rarity].edge }}
          >{`${rarity}, ${t.parcels.rank(rank)}`}</PixelText>
        )}
      </View>
    </View>
  );
}

function OpenRoom({ id }: { id: FollowerId }) {
  const t = useT();
  const line = useGame((state) => whatRoomDoes(state, id, t));
  const isInPlay = useGame((state) => setsInPlay(state).includes(id));
  const furniture = findsOf(id).filter(({ rarity }) => isGreat(rarity));
  return (
    <>
      <BodyText>{line}</BodyText>
      {isInPlay && furniture.map((find) => <Furniture key={find.id} find={find} />)}
    </>
  );
}

export function RoomSheet({ id, onClose }: { id: FollowerId; onClose: () => void }) {
  const { home } = useT();
  const isOpen = useGame((state) => roomOpen(state, id));
  const left = useGame((state) => parcelsToRoom(state, id));
  return (
    <Sheet
      title={isOpen ? home.names[id] : home.closed}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={home.close} tone={isOpen ? "mint" : "paper"} onPress={onClose} />}
    >
      {isOpen ? <OpenRoom id={id} /> : <BodyText>{home.parcelsLeft(left)}</BodyText>}
    </Sheet>
  );
}
