import { View } from "react-native";
import { ask } from "@/feel/question";
import { config } from "@/game/config";
import { parcelsSeen, secondsToNextParcel, waitingParcels } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { timeAway } from "@/i18n/timeAway";
import { openParcels } from "@/play";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { FindPicture } from "./FindPicture";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { TextButton } from "./TextButton";

const { mostWaiting } = config.parcels;
const inMinutes = (seconds: number) => Math.ceil(seconds / 60) * 60;

export function ParcelRow() {
  const t = useT();
  const exists = useGame((state) => parcelsSeen(state) > 0);
  const waiting = useGame(waitingParcels);
  const seconds = useGame((state) => {
    const left = secondsToNextParcel(state);
    return left === null ? null : inMinutes(left);
  });
  if (!exists) return null;
  return (
    <PixelPanel className="gap-2 px-2.5 pb-3 pt-2">
      <View className="flex-row items-center gap-3">
        <FindPicture name={waiting > 0 ? "parcel/closed" : "parcel/empty"} width={64} height={44} largest={1} />
        <View className="flex-1">
          {waiting > 0 && <PixelText>{t.parcels.waiting(waiting)}</PixelText>}
          <BodyText className="text-sm leading-5 text-faded">
            {seconds === null ? t.parcels.enough : t.parcels.next(timeAway(seconds, t.away.units))}
          </BodyText>
        </View>
      </View>
      {waiting > 0 && (
        <View className="flex-row gap-1.5">
          <TextButton text={t.parcels.open} style={{ flex: 1 }} onPress={() => openParcels(1)} />
          {waiting >= mostWaiting && (
            <TextButton
              text={t.parcels.openMany(mostWaiting)}
              tone="paper"
              style={{ flex: 1 }}
              onPress={() => openParcels(mostWaiting)}
            />
          )}
        </View>
      )}
      <TextButton text={t.parcels.howTheyWork} tone="paper" onPress={() => ask({ about: "odds" })} />
    </PixelPanel>
  );
}
