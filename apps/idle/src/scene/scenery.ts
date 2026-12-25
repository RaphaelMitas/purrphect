import { config, type FormId, formIds, type PlaceId } from "@/game/config";
import data from "../../assets/places/places.json";

interface Spot {
  x: number;
  y: number;
}

export interface Lane {
  y: number;
  from: number;
  stop: number;
}

interface Layout {
  cat: { small: Spot; large: Spot };
  lanes: { small: Lane[]; large: Lane[] };
}

const LAYOUTS: Record<PlaceId, Layout> = data.places;

export const VIEW = {
  width: data.width,
  height: data.height,
  originX: data.originX,
  bottom: data.viewBottom,
  camera: data.camera,
};

const BESIDE_HER: Record<FormId, Spot> = {
  kitten: { x: 33, y: 20 },
  loaf: { x: 41, y: 20 },
  scruff: { x: 38, y: 20 },
  oracle: { x: 30, y: 20 },
  duvet: { x: 50, y: 5 },
  lynx: { x: 52, y: 5 },
  comet: { x: 50, y: 5 },
  household: { x: 14, y: 5 },
  firemane: { x: 40, y: 5 },
  eclipse: { x: 28, y: -5 },
};

const AROUND_PARCELS = { y: 219, stop: -10 };

const LARGE_FORMS = formIds.filter((form) => config.forms[form].stage >= 2);

export function sizeOf(form: FormId): "small" | "large" {
  "worklet";
  return LARGE_FORMS.includes(form) ? "large" : "small";
}

export function catSpot(place: PlaceId, form: FormId): Spot {
  "worklet";
  return LAYOUTS[place].cat[sizeOf(form)];
}

export function openLanes(place: PlaceId, form: FormId, parcelsWait: boolean): Lane[] {
  "worklet";
  const lanes = LAYOUTS[place].lanes[sizeOf(form)];
  if (!parcelsWait) return lanes;
  return lanes.map((lane) => (lane.from < 0 ? { ...lane, ...AROUND_PARCELS } : lane));
}

export function laneBesideHer(place: PlaceId, form: FormId): Lane {
  "worklet";
  const cat = catSpot(place, form);
  const { x, y } = BESIDE_HER[form];
  return { y: cat.y + y, from: 88, stop: cat.x + x };
}
