import { expect, it } from "vitest";
import { followerIds } from "@/game/config";
import { frameNamed } from "@/scene/atlas";
import { bystandersFor } from "./crew";
import { arrange, TAPE } from "./layout";

const SCREENS = [
  { width: 402, height: 874, top: 62, bottom: 34, density: 3 },
  { width: 375, height: 667, top: 20, bottom: 0, density: 2 },
  { width: 1024, height: 1366, top: 24, bottom: 20, density: 2 },
  { width: 1366, height: 1024, top: 24, bottom: 20, density: 2 },
];

it.each(followerIds)("leaves the tape free and stays in sight when the %s brought the parcel", (broughtBy) => {
  for (const area of SCREENS) {
    const layout = arrange(area, [72, 72, 120], 90, area.density, ["common", "rare", "common"]);
    const [courier] = bystandersFor(broughtBy, [], layout);
    if (!courier) throw new Error("Nobody brought it");
    const { points, x } = layout.parcel;
    const { w, anchorX } = frameNamed(courier.picture);
    const nose = courier.x - (w - anchorX) * points;
    expect(nose).toBeGreaterThanOrEqual(x + (TAPE.from + TAPE.length - 1) * points);
    expect(nose).toBeLessThan(area.width - 10 * points);
  }
});
