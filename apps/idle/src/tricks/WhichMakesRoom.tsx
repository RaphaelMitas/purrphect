import { View } from "react-native";
import type { TrickId } from "@/game/config";
import { knownTricks } from "@/game/tricks";
import { useT } from "@/i18n/language";
import { session } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { PixelButton } from "@/ui/PixelButton";
import { PixelText } from "@/ui/PixelText";
import { Sheet } from "@/ui/Sheet";
import { TextButton } from "@/ui/TextButton";
import { TrickPicture } from "./TrickPicture";

export function WhichMakesRoom({ trick, onClose }: { trick: TrickId; onClose: () => void }) {
  const { tricks, collection } = useT();
  const worn = knownTricks(session.read().state.forever.worn);
  const replace = (leaving: TrickId) => {
    session.wearTricks(worn.map((other) => (other === leaving ? trick : other)));
    onClose();
  };
  return (
    <Sheet
      title={collection.whoMakesRoom}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={collection.nobody} tone="paper" onPress={onClose} />}
    >
      <BodyText>{tricks.onlySoMany(worn.length)}</BodyText>
      <View className="gap-2">
        {worn.map((other) => {
          const { name } = tricks.each[other];
          return (
            <PixelButton
              key={other}
              label={name}
              tone="paper"
              className="flex-row items-center gap-3 px-3 pb-2 pt-1"
              onPress={() => replace(other)}
            >
              <TrickPicture trick={other} size={48} />
              <PixelText className="flex-1">{name}</PixelText>
            </PixelButton>
          );
        })}
      </View>
    </Sheet>
  );
}
