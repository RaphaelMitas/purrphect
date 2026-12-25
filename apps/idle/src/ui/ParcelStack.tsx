import { PixelRatio, Pressable } from "react-native";
import { waitingParcels } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { openParcels } from "@/play";
import { roomBeside } from "@/scene/belongings";
import { cameraFor } from "@/scene/camera";
import { useGame } from "@/store/game";

const REACH = { left: 24, right: 24, up: 46, down: 8 };

export function ParcelStack({ width, height }: { width: number; height: number }) {
  const t = useT();
  const waiting = useGame(waitingParcels);
  const form = useGame((state) => state.life.form);
  if (waiting === 0 || width === 0) return null;
  const { scale, x, y } = cameraFor(form, width, height, PixelRatio.get());
  const { parcels } = roomBeside(form);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.parcels.waiting(waiting)}. ${t.parcels.open}`}
      testID="parcels"
      style={{
        position: "absolute",
        left: x + (parcels.x - REACH.left) * scale,
        top: y + (parcels.y - REACH.up) * scale,
        width: (REACH.left + REACH.right) * scale,
        height: (REACH.up + REACH.down) * scale,
      }}
      onPress={() => openParcels(1)}
    />
  );
}
