import { type FindsSide, useFindsSide } from "@/feel/findsSide";
import { parcelsSeen } from "@/game/parcels";
import { albumOpen } from "@/game/systems";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { chooseFindsSide } from "@/store/news";
import { AlbumSection } from "./AlbumSection";
import { Choices } from "./Choices";
import { CollectionSection } from "./CollectionSection";
import { HomeSection } from "./HomeSection";
import { ParcelRow } from "./ParcelRow";

export function FindsSection({ scrollTo }: { scrollTo: (y: number) => void }) {
  const { collection } = useT();
  const hasForms = useGame(albumOpen);
  const hasParcels = useGame((state) => parcelsSeen(state) > 0);
  const wanted = useFindsSide();
  const sides: FindsSide[] = [
    ...(hasForms ? (["forms"] as const) : []),
    ...(hasParcels ? (["finds", "home"] as const) : []),
  ];
  const side = sides.find((each) => each === wanted) ?? sides[0];
  return (
    <>
      {sides.length > 1 && side && (
        <Choices
          label={collection.sides}
          choices={sides.map((choice) => ({ choice, text: collection[choice] }))}
          chosen={side}
          onChoose={chooseFindsSide}
        />
      )}
      {side === "forms" && <AlbumSection />}
      {side === "home" && <HomeSection scrollTo={scrollTo} />}
      {side === "finds" && (
        <>
          <ParcelRow />
          <CollectionSection />
        </>
      )}
    </>
  );
}
