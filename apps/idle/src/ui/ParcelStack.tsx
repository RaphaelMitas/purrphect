import { PixelRatio, Pressable } from "react-native";
import { waitingParcels } from "@/game/parcels";
import { currentPlace } from "@/game/view";
import { useT } from "@/i18n/language";
import { openParcels } from "@/play";
import { parcelsToTap } from "@/scene/belongings";
import { cameraFor } from "@/scene/camera";
import { useStack } from "@/scene/scene";
import { useGame } from "@/store/game";

export function ParcelStack({ width, height }: { width: number; height: number }) {
  const t = useT();
  const waiting = useGame(waitingParcels);
  const form = useGame((state) => state.life.form);
  const place = useGame(currentPlace);
  const standing = Math.min(useStack(), waiting);
  if (standing === 0 || width === 0) return null;
  const { scale, x, y } = cameraFor(form, width, height, PixelRatio.get());
  const { left, right, top, bottom } = parcelsToTap(place, form, standing);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.parcels.waiting(waiting)}. ${t.parcels.open}`}
      testID="parcels"
      style={{
        position: "absolute",
        left: x + left * scale,
        top: y + top * scale,
        width: (right - left) * scale,
        height: (bottom - top) * scale,
      }}
      onPress={() => openParcels(1)}
    />
  );
}
