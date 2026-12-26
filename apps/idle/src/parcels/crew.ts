import type { FollowerId } from "@/game/config";
import { frameNamed } from "@/scene/atlas";
import type { Layout } from "./layout";

export interface Bystander {
  picture: string;
  x: number;
  y: number;
  restsAt: number;
  side: -1 | 1;
  arrives: boolean;
}

const SIGHT = 20;
const GROUND = 6;
const BESIDE_PARCEL = 27;
const HEAD = 18;
const BEHIND = [
  { side: 1, back: 14, outward: 20 },
  { side: -1, back: 14, outward: 20 },
  { side: 1, back: 26, outward: 48 },
  { side: -1, back: 26, outward: 48 },
] as const;
const OVER_PLATE = [-1, 1] as const;
const PEEKS_FROM = 24;
const RESTS_BEHIND = 12;

const pictureOf = (id: FollowerId) => `follower/${id}/leave/0`;
const tallness = (id: FollowerId) => frameNamed(pictureOf(id)).h;

export const spaceBeside = ({ width, parcel: { points } }: Layout) =>
  Math.min(BESIDE_PARCEL, width / 2 / points - SIGHT);

export function bystandersFor(broughtBy: FollowerId, others: readonly FollowerId[], layout: Layout): Bystander[] {
  const { width, height, labels } = layout;
  const { points } = layout.parcel;
  const reach = spaceBeside(layout);
  const isNarrow = reach < BESIDE_PARCEL;
  const inSight = width / 2 / points - SIGHT;
  const placed = (id: FollowerId, side: -1 | 1, from: number, restsAt: number, arrives: boolean, y = restsAt) => {
    const { w, anchorX } = frameNamed(pictureOf(id));
    return { picture: pictureOf(id), x: width / 2 + side * (from + w - anchorX) * points, y, restsAt, side, arrives };
  };
  const ground = height - GROUND * points;
  const [first, ...rest] = others.filter((id) => id !== broughtBy).sort((a, b) => tallness(a) - tallness(b));
  const plateTop = labels[labels.length - 1]?.top ?? height;
  const behind = isNarrow
    ? rest.reverse().flatMap((id, i) => {
        const side = OVER_PLATE[i];
        if (!side || labels.length > 3) return [];
        const peeking = plateTop + (tallness(id) - HEAD) * points;
        return [placed(id, side, PEEKS_FROM, ground - RESTS_BEHIND * points, true, peeking)];
      })
    : rest.flatMap((id, i) => {
        const place = BEHIND[i];
        return place
          ? [
              placed(
                id,
                place.side,
                reach + Math.min(place.outward, inSight - reach),
                ground - place.back * points,
                true,
              ),
            ]
          : [];
      });
  return [
    ...behind.sort((a, b) => a.y - b.y),
    ...(first ? [placed(first, -1, reach, ground, true)] : []),
    placed(broughtBy, 1, reach, ground, false),
  ];
}
