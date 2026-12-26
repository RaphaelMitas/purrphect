import { useVisitedRoom } from "@/feel/findsSide";
import { openRooms, parcelsToNextRoom, roomIds } from "@/game/rooms";
import { House } from "@/home/House";
import { placesSheIsIn } from "@/home/pieces";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

export function HomeSection({ scrollTo }: { scrollTo: (y: number) => void }) {
  const { home } = useT();
  const parcels = useGame(({ forever }) => forever.parcelsOpened);
  const open = useGame((state) => openRooms(state).length);
  const left = useGame(parcelsToNextRoom);
  const places = useGame(placesSheIsIn);
  const visited = useVisitedRoom();
  return (
    <>
      <PixelPanel tone="plum" className="px-3 pb-3 pt-2">
        <PixelText className="text-white">{home.open(open, roomIds.length)}</PixelText>
        <PixelText className="text-glow">{left === null ? home.all : home.next(left)}</PixelText>
        {places > 1 && <PixelText className="text-white">{home.inPlaces(places)}</PixelText>}
      </PixelPanel>
      <House key={`${parcels} ${visited}`} visited={visited} scrollTo={scrollTo} />
    </>
  );
}
