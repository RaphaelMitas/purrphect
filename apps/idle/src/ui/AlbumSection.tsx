import { toNumber } from "@/game/big";
import { formIds } from "@/game/config";
import { multipliers } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { AlbumRow } from "./AlbumRow";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

export function AlbumSection() {
  const t = useT();
  const percent = useGame((state) => Math.round((toNumber(multipliers(state).album) - 1) * 100));
  const found = useGame((state) => formIds.filter((form) => state.livesAsForm[form] > 0).length);
  return (
    <>
      <PixelPanel tone="plum" className="flex-none px-3 pb-3 pt-2">
        <PixelText className="text-white">{t.album.found(found, formIds.length)}</PixelText>
        <PixelText className="text-glow">{t.album.bonus(String(percent))}</PixelText>
      </PixelPanel>
      {formIds.map((form) => (
        <AlbumRow key={form} form={form} />
      ))}
    </>
  );
}
