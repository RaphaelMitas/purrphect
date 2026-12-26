import { type Show, timeOf } from "./brush";
import { between, bump, outCubic } from "./easing";
import { CARD, type Slot } from "./layout";
import type { Opening } from "./opening";
import { type CardTimes, forwardAt, SLIDE_MS } from "./timing";

const HEARTBEATS = 3;

export function towards(from: Slot, to: Slot, way: number): Slot {
  "worklet";
  return {
    x: from.x + (to.x - from.x) * way,
    y: from.y + (to.y - from.y) * way,
    points: from.points + (to.points - from.points) * way,
  };
}

export function forwardness({ moment }: CardTimes, time: number, { parcels, still }: Show): number {
  "worklet";
  if (parcels === 1 || !moment) return 0;
  const way = forwardAt(moment, time);
  return still && way > 0 ? 1 : way;
}

export function cardPose(card: CardTimes, home: Slot, i: number, opening: Opening, show: Show) {
  "worklet";
  const { layout, timetable, still } = show;
  const { slideAt, hintAt, turnAt, turnMs, rarity } = card;
  const time = timeOf(opening, timetable);
  const slot = towards(home, layout.forward, forwardness(card, time, show));
  const slid = between(time, slideAt, SLIDE_MS);
  const { parcel } = layout;
  const starts = { x: parcel.x, y: parcel.y - 3 * parcel.points, points: parcel.points * 0.6 };
  const across = still ? 1 : outCubic(slid);
  const swings = still ? 0 : bump(between(slid, 0.5, 0.5)) * 5;
  const turned = between(time, turnAt, turnMs);
  const waits = turnAt > hintAt ? between(time, hintAt, turnAt - hintAt) : 0;
  const isWaiting = waits > 0 && turned <= 0;
  const trembles = still || !isWaiting ? 0 : Math.round(Math.sin(time * 0.09) * (0.5 + waits));
  const beats = still || rarity === "rare" ? 0 : bump((waits * HEARTBEATS) % 1);
  const lands = still ? 0 : bump(between(time, turnAt + turnMs, 160)) * 0.07;
  const rises = still ? 0 : bump(turned) * 4 + (turned < 1 ? waits * 2 * (1 - turned) : 0);
  const leaves = opening.phase === "boxing" ? between(opening.clock, i * 18, timetable.box.cardsLeaveMs - i * 14) : 0;
  const points =
    (starts.points + (slot.points - starts.points) * across) *
    (1 + lands + (isWaiting ? waits * (0.04 + beats * 0.05) : 0));
  const at = {
    x: starts.x + (slot.x - starts.x) * across + trembles * slot.points,
    y:
      starts.y +
      (slot.y - starts.y) * across -
      (swings + rises) * slot.points -
      (still ? 0 : leaves * leaves * layout.height * 0.4) +
      lands * CARD.height * 0.5 * slot.points,
    points,
  };
  return { at, slid, turned, waits, alpha: (still ? slid : 1) * (1 - leaves) };
}
