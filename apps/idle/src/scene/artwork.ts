import { use } from "react";
import { PixelRatio } from "react-native";
import { BlendMode, FilterMode, loadData, MipmapMode, type SkImage, Skia } from "react-native-skia";
import { type PlaceId, placeIds } from "@/game/config";
import parcelsSource from "../../assets/parcels/atlas.png";
import alleyBack from "../../assets/places/alley-back.png";
import alleyFront from "../../assets/places/alley-front.png";
import galaxyBack from "../../assets/places/galaxy-back.png";
import galaxyFront from "../../assets/places/galaxy-front.png";
import hallBack from "../../assets/places/hall-back.png";
import hallFront from "../../assets/places/hall-front.png";
import livingRoomBack from "../../assets/places/livingRoom-back.png";
import livingRoomFront from "../../assets/places/livingRoom-front.png";
import moonBack from "../../assets/places/moon-back.png";
import moonFront from "../../assets/places/moon-front.png";
import rooftopBack from "../../assets/places/rooftop-back.png";
import rooftopFront from "../../assets/places/rooftop-front.png";
import roomsSource from "../../assets/rooms/atlas.png";
import atlasSource from "../../assets/sprites/atlas.png";
import tricksSource from "../../assets/tricks/atlas.png";
import type { Frame } from "./atlas";

export const NEAREST = { filter: FilterMode.Nearest, mipmap: MipmapMode.None };

async function decoded(source: number): Promise<SkImage> {
  const image = await loadData(source, (data) => Skia.Image.MakeImageFromEncoded(data));
  if (!image) throw new Error("An image of the game could not be decoded");
  return image;
}

const PLACES: Record<PlaceId, { back: number; front: number }> = {
  alley: { back: alleyBack, front: alleyFront },
  livingRoom: { back: livingRoomBack, front: livingRoomFront },
  rooftop: { back: rooftopBack, front: rooftopFront },
  hall: { back: hallBack, front: hallFront },
  moon: { back: moonBack, front: moonFront },
  galaxy: { back: galaxyBack, front: galaxyFront },
};

async function layersOf(id: PlaceId) {
  const [back, front] = await Promise.all([decoded(PLACES[id].back), decoded(PLACES[id].front)]);
  return { id, back, front };
}

async function load() {
  const [atlas, parcels, rooms, tricks, ...places] = await Promise.all([
    decoded(atlasSource),
    decoded(parcelsSource),
    decoded(roomsSource),
    decoded(tricksSource),
    ...placeIds.map(layersOf),
  ]);
  return { atlas, parcels, rooms, tricks, places };
}

const artwork = load();

export const useArtwork = () => use(artwork);

const pictures = new Map<string, { uri: string; width: number; height: number }>();

export function pictureOf(
  atlas: SkImage,
  name: string,
  { x, y, w, h }: Frame,
  points: number,
  color?: string,
  matrix?: number[],
) {
  const pixels = Math.max(1, Math.round(points * PixelRatio.get()));
  const key = `${name} ${pixels} ${color} ${matrix}`;
  const known = pictures.get(key);
  if (known) return known;
  const surface = Skia.Surface.Make(w * pixels, h * pixels);
  if (!surface) throw new Error(`No surface for ${name}`);
  const paint = Skia.Paint();
  if (color) paint.setColorFilter(Skia.ColorFilter.MakeBlend(Skia.Color(color), BlendMode.SrcIn));
  if (matrix) paint.setColorFilter(Skia.ColorFilter.MakeMatrix(matrix));
  surface
    .getCanvas()
    .drawImageRectOptions(
      atlas,
      Skia.XYWHRect(x, y, w, h),
      Skia.XYWHRect(0, 0, w * pixels, h * pixels),
      NEAREST.filter,
      NEAREST.mipmap,
      paint,
    );
  const picture = {
    uri: `data:image/png;base64,${surface.makeImageSnapshot().encodeToBase64()}`,
    width: (w * pixels) / PixelRatio.get(),
    height: (h * pixels) / PixelRatio.get(),
  };
  pictures.set(key, picture);
  return picture;
}
