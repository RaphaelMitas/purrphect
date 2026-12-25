import { type SkCanvas, type SkImage, Skia } from "react-native-skia";
import type { Show } from "./brush";
import type { Opening } from "./opening";
import { drawBox } from "./paintBox";
import { drawCards, drawCardsInside, shakeAt } from "./paintCards";
import { drawBits, drawLoosePieces, drawOpened, drawSealed } from "./paintParcel";

export function paintOpening(canvas: SkCanvas, image: SkImage, density: number, opening: Opening, show: Show) {
  "worklet";
  const paint = Skia.Paint();
  paint.setAntiAlias(false);
  const brush = { canvas, paint, image, density };
  canvas.save();
  canvas.translate(Math.round(shakeAt(opening, show)), 0);
  if (opening.phase === "sealed") drawSealed(brush, opening, show);
  if (opening.phase === "opening") {
    drawOpened(brush, opening, show, () => {
      "worklet";
      drawCardsInside(brush, opening, show);
    });
    drawLoosePieces(brush, opening, show);
  }
  if (opening.phase === "boxing" || opening.phase === "done") drawBox(brush, opening, show);
  if (opening.phase !== "sealed" && opening.phase !== "done") drawCards(brush, opening, show);
  drawBits(brush, opening, show.layout.parcel);
  canvas.restore();
}
