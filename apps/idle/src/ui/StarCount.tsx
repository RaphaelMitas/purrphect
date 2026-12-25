import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { Picture } from "./Picture";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

export function StarCount({ top }: { top: number }) {
  const t = useT();
  const stars = useGame((state) => state.forever.stars);
  if (stars === 0) return null;
  return (
    <PixelPanel
      accessible
      accessibilityLabel={t.reset.stars(String(stars))}
      pointerEvents="none"
      tone="plum"
      style={{ position: "absolute", left: 8, top }}
      className="flex-row items-center gap-1.5 px-2 pb-1.5 pt-1"
    >
      <Picture name="icon/star" points={1.5} />
      <PixelText className="text-white">{stars}</PixelText>
    </PixelPanel>
  );
}
