import { clipFrame, frameNamed } from "./artwork";
import { type Brush, floor, put, type Show } from "./brush";
import { between, bump, outBack } from "./easing";
import type { Opening } from "./opening";

const BOX_BELOW_CAT = 14;
const RISES_AT = 60;

export function drawBox(brush: Brush, { clock }: Opening, { layout, timetable, form, still }: Show) {
  "worklet";
  const { climbsAt, frameMs, landsAt } = timetable.box;
  const { parcel, height } = layout;
  const { points } = parcel;
  const seen = between(clock, RISES_AT, 120);
  const rises = still ? 1 : outBack(between(clock, RISES_AT, climbsAt - RISES_AT));
  floor(brush, parcel, seen, seen);
  if (clock < climbsAt) {
    const y = parcel.y + (1 - rises) * (height - parcel.y + 50 * points);
    put(brush, frameNamed("parcel/empty"), { ...parcel, y }, { alpha: still ? seen : 1 });
    return;
  }
  const time = still ? Number.MAX_SAFE_INTEGER : clock - climbsAt;
  const lands = still ? 0 : bump(between(clock, landsAt, 170)) * 0.07;
  put(
    brush,
    clipFrame(`cat/${form}/climb`, time, frameMs),
    { ...parcel, y: parcel.y - BOX_BELOW_CAT * points * (1 - lands) },
    { sx: 1 + lands, sy: 1 - lands },
  );
}
