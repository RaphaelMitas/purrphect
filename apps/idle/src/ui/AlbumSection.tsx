import { formIds } from "@/game/config";
import { albumOpen } from "@/game/systems";
import { formsFound } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { AlbumRow } from "./AlbumRow";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

export function AlbumSection() {
  const t = useT();
  const found = useGame(formsFound);
  const open = useGame(albumOpen);
  if (!open) return null;
  return (
    <>
      <PixelPanel tone="plum" className="px-3 pb-3 pt-2">
        <PixelText className="text-white">{t.album.found(found, formIds.length)}</PixelText>
      </PixelPanel>
      {formIds.map((form) => (
        <AlbumRow key={form} form={form} />
      ))}
    </>
  );
}
