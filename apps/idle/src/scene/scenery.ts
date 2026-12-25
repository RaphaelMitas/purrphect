import { config, type FormId, formIds, type PlaceId } from "@/game/config";
import data from "../../assets/places/places.json";

interface Spot {
  x: number;
  y: number;
}

interface Lane {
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

const LARGE_FORMS = formIds.filter((form) => config.forms[form].stage >= 2);

export function sizeOf(form: FormId): "small" | "large" {
  "worklet";
  return LARGE_FORMS.includes(form) ? "large" : "small";
}

export function catSpot(place: PlaceId, form: FormId): Spot {
  "worklet";
  return LAYOUTS[place].cat[sizeOf(form)];
}

export function openLanes(place: PlaceId, form: FormId): Lane[] {
  "worklet";
  return LAYOUTS[place].lanes[sizeOf(form)];
}
