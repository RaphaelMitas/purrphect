import { type SkCanvas, type SkImage, Skia } from "react-native-skia";
import type { Show } from "./brush";
import type { Opening } from "./opening";
import { drawBox } from "./paintBox";
import { drawCards, drawCardsInside, shakeAt } from "./paintCards";
import { drawBits, drawLoosePieces, drawOpened, drawSealed } from "./paintParcel";
import { dimOf, drawCrew, drawPlace, steppedBack, veiled } from "./paintPlace";

export interface Images {
  parcels: SkImage;
  sprites: SkImage;
  place: SkImage;
}

export function paintOpening(canvas: SkCanvas, images: Images, density: number, opening: Opening, show: Show) {
  "worklet";
  const paint = Skia.Paint();
  paint.setAntiAlias(false);
  const brush = { canvas, paint, image: images.parcels, density };
  const { phase } = opening;
  canvas.save();
  canvas.translate(Math.round(shakeAt(opening, show)), 0);
  steppedBack(brush, opening, show, () => {
    "worklet";
    veiled(brush, dimOf(opening), () => {
      "worklet";
      drawPlace(brush, images.place, show);
    });
    if (phase === "sealed") drawSealed(brush, opening, show);
    else if (phase === "boxing" || phase === "done") drawBox(brush, opening, show);
    else {
      drawOpened(brush, opening, show, () => {
        "worklet";
        drawCardsInside(brush, opening, show);
      });
    }
    drawCrew({ ...brush, image: images.sprites }, opening, show);
  });
  if (phase === "opening") drawLoosePieces(brush, opening, show);
  if (phase !== "sealed" && phase !== "done") drawCards(brush, opening, show);
  drawBits(brush, opening, show.layout.parcel);
  canvas.restore();
}
