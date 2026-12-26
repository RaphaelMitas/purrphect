import { type FindsSide, showFindsSide, useFindsSide } from "@/feel/findsSide";
import { parcelsSeen } from "@/game/parcels";
import { albumOpen } from "@/game/systems";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { AlbumSection } from "./AlbumSection";
import { Choices } from "./Choices";
import { CollectionSection } from "./CollectionSection";
import { ParcelRow } from "./ParcelRow";

const SIDES: FindsSide[] = ["forms", "finds"];

export function FindsSection() {
  const { collection } = useT();
  const hasForms = useGame(albumOpen);
  const hasParcels = useGame((state) => parcelsSeen(state) > 0);
  const wanted = useFindsSide() ?? "finds";
  const side = hasForms && hasParcels ? wanted : hasForms ? "forms" : "finds";
  return (
    <>
      {hasForms && hasParcels && (
        <Choices
          label={collection.sides}
          choices={SIDES.map((choice) => ({ choice, text: collection[choice] }))}
          chosen={side}
          onChoose={showFindsSide}
        />
      )}
      {side === "forms" ? (
        <AlbumSection />
      ) : (
        <>
          <ParcelRow />
          <CollectionSection />
        </>
      )}
    </>
  );
}
