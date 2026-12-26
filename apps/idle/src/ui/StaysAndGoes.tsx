import { View } from "react-native";
import { followerIds, placeIds } from "@/game/config";
import { formatBig } from "@/game/format";
import { findsOwned, waitingParcels } from "@/game/parcels";
import { openRooms } from "@/game/rooms";
import { learnedCount } from "@/game/tricks";
import { canEvolve, currentPlace, formsFound, newUniverseGain } from "@/game/view";
import { useT } from "@/i18n/language";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { Picture } from "./Picture";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

function Things({ title, icon, things }: { title: string; icon: string; things: (string | false)[] }) {
  return (
    <PixelPanel style={{ flex: 1 }} className="gap-0.5 px-2.5 pb-3 pt-2">
      <View className="flex-row items-center gap-1.5">
        <Picture name={icon} points={1.5} />
        <PixelText className="text-level">{title}</PixelText>
      </View>
      {things.map((thing) => thing && <PixelText key={thing}>{thing}</PixelText>)}
    </PixelPanel>
  );
}

export function StaysAndGoes({ kind }: { kind: Reset }) {
  const t = useT();
  const forms = useGame(formsFound);
  const finds = useGame(findsOwned);
  const rooms = useGame((state) => openRooms(state).length);
  const parcels = useGame(waitingParcels);
  const tricks = useGame(learnedCount);
  const places = useGame((state) => placeIds.indexOf(currentPlace(state)) + 1);
  const stars = useGame((state) => state.forever.stars);
  const waitingStars = useGame((state) => (state.forever.livesFinished > 0 ? newUniverseGain(state) : 0));
  const evolutionWaits = useGame(canEvolve);
  const treats = useGame((state) => formatBig(state.life.treats, t.locale));
  const levels = useGame((state) => followerIds.reduce((sum, id) => sum + state.life.followers[id], 0));
  const demands = useGame((state) => state.life.demands);
  const form = useGame((state) => state.life.form);

  const nextLife = kind === "nextLife";
  const starsAfter = nextLife ? stars : stars + waitingStars;
  const stays = [
    t.reset.album(forms),
    finds > 0 && t.reset.finds(finds),
    rooms > 0 && t.reset.rooms(rooms),
    tricks > 0 && t.tricks.learned(tricks),
    parcels > 0 && t.parcels.closed(parcels),
    t.reset.places(places),
    nextLife && t.reset.allPower,
    starsAfter > 0 && t.reset.stars(String(starsAfter)),
  ];
  const goes = [
    t.treats(treats),
    t.reset.levels(String(levels)),
    t.reset.demands(String(demands)),
    t.forms[form].name,
    evolutionWaits && t.reset.waitingEvolution,
    nextLife && waitingStars > 0 && t.reset.waitingStars(waitingStars),
    !nextLife && t.reset.mostPower,
  ];
  return (
    <View className="flex-row gap-1">
      <Things title={t.reset.stays} icon="icon/check" things={stays} />
      <Things title={t.reset.goes} icon="icon/close" things={goes} />
    </View>
  );
}
