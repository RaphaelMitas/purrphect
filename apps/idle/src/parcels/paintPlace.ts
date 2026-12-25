import { BlendMode, FilterMode, MipmapMode, type SkImage, Skia } from "react-native-skia";
import { frameNamed } from "@/scene/atlas";
import { VIEW } from "@/scene/scenery";
import { type Brush, put, type Show, timeOf } from "./brush";
import { between, bump, outBack } from "./easing";
import { LANDS_AFTER_MS, type Opening } from "./opening";

const DIMMED = { sealed: 0.42, open: 0.75, boxing: 0.38 };
const CREW_DIMMED = 0.45;
const CHEER_MS = 3400;
const HOP_MS = 330;
const ARRIVES_MS = 260;
const WIDEST_CLIMB = 122;

export function dimOf({ phase, age, clock }: Opening): number {
  "worklet";
  if (phase === "sealed") return DIMMED.sealed * between(age, 0, LANDS_AFTER_MS);
  if (phase === "opening") return DIMMED.sealed + (DIMMED.open - DIMMED.sealed) * between(clock, 120, 420);
  if (phase === "shown") return DIMMED.open;
  return DIMMED.open + (DIMMED.boxing - DIMMED.open) * between(clock, 0, 300);
}

export function veiled(brush: Brush, dim: number, draw: () => void) {
  "worklet";
  if (dim > 0) {
    brush.paint.setColorFilter(
      Skia.ColorFilter.MakeBlend(Skia.Color(`rgba(20, 12, 40, ${dim.toFixed(3)})`), BlendMode.SrcATop),
    );
  }
  draw();
  brush.paint.setColorFilter(null);
}

export function steppedBack({ canvas }: Brush, { phase, clock }: Opening, { layout }: Show, draw: () => void) {
  "worklet";
  const { width, height, parcel } = layout;
  const furthest = Math.max(width / VIEW.width, height / VIEW.bottom) / parcel.points;
  const wanted = Math.max(furthest, Math.min(1, width / (WIDEST_CLIMB * parcel.points)));
  const back = phase === "boxing" || phase === "done" ? between(clock, 0, 300) : 0;
  const scale = 1 + (Math.min(1, wanted) - 1) * back;
  canvas.save();
  canvas.translate(width / 2, height);
  canvas.scale(scale, scale);
  canvas.translate(-width / 2, -height);
  draw();
  canvas.restore();
}

export function drawPlace({ canvas, paint }: Brush, place: SkImage, { layout }: Show) {
  "worklet";
  const { width, height, parcel } = layout;
  const { points } = parcel;
  paint.setAlphaf(1);
  canvas.drawImageRectOptions(
    place,
    Skia.XYWHRect(0, 0, VIEW.width, VIEW.height),
    Skia.XYWHRect(
      width / 2 - VIEW.originX * points,
      height - VIEW.bottom * points,
      VIEW.width * points,
      VIEW.height * points,
    ),
    FilterMode.Nearest,
    MipmapMode.None,
    paint,
  );
}

function hopOf(time: number, hops: number): number {
  "worklet";
  return time < 0 || time > hops * HOP_MS ? 0 : bump((time % HOP_MS) / HOP_MS);
}

export function drawCrew(brush: Brush, opening: Opening, show: Show) {
  "worklet";
  const { crew, layout, timetable, still } = show;
  const { points } = layout.parcel;
  const time = timeOf(opening, timetable);
  const since = time - timetable.facesAt;
  const greeting = opening.phase === "sealed" ? opening.age - LANDS_AFTER_MS : -1;
  const drops = opening.phase === "boxing" || opening.phase === "done" ? between(opening.clock, 0, 260) ** 2 : 0;
  veiled(brush, dimOf(opening) * CREW_DIMMED, () => {
    "worklet";
    for (const [i, { picture, x, y, restsAt, side, arrives }] of crew.entries()) {
      const here = arrives ? between(since + 80, 0, ARRIVES_MS) : 1;
      if ((arrives && !timetable.cheers) || here <= 0) continue;
      const hops = timetable.cheers ? Math.floor(CHEER_MS / HOP_MS) : timetable.hops;
      const hop = still ? 0 : Math.max(hopOf(greeting, 1) * 0.5, hopOf(since - i * 70, hops));
      const ground = Math.round(y + (restsAt - y) * drops);
      const away = still ? 0 : (1 - outBack(here)) * 34 * points;
      brush.canvas.save();
      brush.canvas.translate(x + side * away, 0);
      brush.canvas.scale(-side, 1);
      put(
        brush,
        frameNamed(picture),
        { x: 0, y: ground - Math.round(hop * 6) * points, points },
        { alpha: still ? here : 1 },
      );
      brush.canvas.restore();
      if (still || !timetable.cheers || since < 0 || since > CHEER_MS) continue;
      const rises = ((since + i * 230) % 900) / 900;
      put(
        brush,
        frameNamed(i % 2 === 0 ? "fx/heart" : "fx/star"),
        { x: x + Math.sin(rises * 5 + i) * 3 * points, y: y - (30 + rises * 22) * points, points },
        { alpha: rises > 0.75 ? 0.5 : 1 },
      );
    }
  });
}
