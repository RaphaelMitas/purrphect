import { View } from "react-native";
import { type FollowerId, followerIds } from "@/game/config";
import { followerUnlocked } from "@/game/hiring";
import { wears } from "@/game/view";
import { useT } from "@/i18n/language";
import { session, useGame } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { Picture } from "@/ui/Picture";
import { PixelButton } from "@/ui/PixelButton";
import { PixelText } from "@/ui/PixelText";
import { Sheet } from "@/ui/Sheet";
import { TextButton } from "@/ui/TextButton";
import { effectOf } from "./words";

function Candidate({ id }: { id: FollowerId }) {
  const t = useT();
  const isChosen = useGame((state) => state.forever.favourite === id);
  const isKnown = useGame((state) => followerUnlocked(state, id));
  const effect = useGame((state) => effectOf(state, id, t));
  if (!isKnown) return null;
  const name = t.followerShort[id];
  return (
    <PixelButton
      role="radio"
      label={`${name}. ${effect}`}
      selected={isChosen}
      tone={isChosen ? "pink" : "paper"}
      className="flex-row items-center gap-3 px-2.5 pb-2 pt-1"
      onPress={() => session.chooseFavourite(id)}
    >
      <View className="h-11 w-12 items-center justify-end overflow-hidden">
        <Picture name={`follower/${id}/portrait`} />
      </View>
      <View className="flex-1">
        <PixelText>{name}</PixelText>
        <BodyText className="text-sm leading-5 text-ink">{effect}</BodyText>
      </View>
    </PixelButton>
  );
}

export function FavouriteSheet({ onClose }: { onClose: () => void }) {
  const { tricks, collection } = useT();
  const { title, anytime, countsLater } = tricks.favourite;
  const isWorn = useGame((state) => wears(state, "favourite"));
  return (
    <Sheet
      title={title}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={collection.close} onPress={onClose} />}
    >
      <BodyText>{isWorn ? anytime : countsLater}</BodyText>
      <View accessibilityRole="radiogroup" accessibilityLabel={title} className="gap-1.5">
        {followerIds.map((id) => (
          <Candidate key={id} id={id} />
        ))}
      </View>
    </Sheet>
  );
}
