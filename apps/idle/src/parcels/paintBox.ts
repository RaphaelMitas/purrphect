import { Skia } from "react-native-skia";
import { cosmicColours } from "@/scene/cosmic";
import { clipFrame, frameNamed } from "./artwork";
import { type Brush, put, type Show, shadow } from "./brush";
import { between, bump } from "./easing";
import type { Opening } from "./opening";
import { BOX_DIMMED } from "./paintParcel";
import { veiled } from "./paintPlace";

const BOX_BELOW_CAT = 14;

export function drawBox(brush: Brush, { clock }: Opening, { layout, timetable, form, isCosmic, still }: Show) {
  "worklet";
  const { climbsAt, frameMs, landsAt } = timetable.box;
  const { parcel } = layout;
  const { points } = parcel;
  shadow(brush, parcel, 1);
  if (clock < climbsAt) {
    veiled(brush, BOX_DIMMED * (1 - between(clock, 0, climbsAt)), () => {
      "worklet";
      put(brush, frameNamed("parcel/empty"), parcel);
    });
    return;
  }
  const time = still ? Number.MAX_SAFE_INTEGER : clock - climbsAt;
  const lands = still ? 0 : bump(between(clock, landsAt, 170)) * 0.07;
  const at = { ...parcel, y: parcel.y - BOX_BELOW_CAT * points * (1 - lands) };
  const way = { sx: 1 + lands, sy: 1 - lands };
  put(brush, clipFrame(`cat/${form}/climb`, time, frameMs), at, way);
  if (!isCosmic) return;
  brush.paint.setColorFilter(Skia.ColorFilter.MakeMatrix(cosmicColours(form)));
  put(brush, clipFrame(`cat/${form}/coat`, time, frameMs), at, way);
  brush.paint.setColorFilter(null);
}
