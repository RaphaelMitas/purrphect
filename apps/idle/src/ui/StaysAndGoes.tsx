import { View } from "react-native";
import { followerIds, formIds, placeIds } from "@/game/config";
import { formatBig } from "@/game/format";
import { currentPlace } from "@/game/view";
import { useT } from "@/i18n/language";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { Picture } from "./Picture";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

function Things({ title, icon, things }: { title: string; icon: string; things: string[] }) {
  return (
    <PixelPanel style={{ flex: 1 }} className="flex-none gap-0.5 px-2.5 pb-3 pt-2">
      <View className="flex-row items-center gap-1.5">
        <Picture name={icon} points={1.5} />
        <PixelText className="text-level">{title}</PixelText>
      </View>
      {things.map((thing) => (
        <PixelText key={thing}>{thing}</PixelText>
      ))}
    </PixelPanel>
  );
}

export function StaysAndGoes({ kind }: { kind: Reset }) {
  const t = useT();
  const forms = useGame((state) => formIds.filter((id) => state.livesAsForm[id] > 0).length);
  const places = useGame((state) => placeIds.indexOf(currentPlace(state)) + 1);
  const stars = useGame((state) => state.stars);
  const treats = useGame((state) => formatBig(state.treats, t.locale));
  const levels = useGame((state) => followerIds.reduce((sum, id) => sum + state.followers[id], 0));
  const demands = useGame((state) => state.demands);
  const form = useGame((state) => state.form);

  const stays = [t.reset.album(forms), t.reset.places(places)];
  const goes = [t.treats(treats), t.reset.levels(String(levels)), t.reset.demands(String(demands)), t.forms[form].name];
  const starsKept = stars > 0 ? [t.reset.stars(String(stars))] : [];
  return (
    <View className="flex-row gap-1">
      <Things
        title={t.reset.stays}
        icon="icon/check"
        things={[...stays, ...(kind === "nextLife" ? [t.reset.allPower] : []), ...starsKept]}
      />
      <Things
        title={t.reset.goes}
        icon="icon/close"
        things={kind === "newUniverse" ? [...goes, t.reset.mostPower] : goes}
      />
    </View>
  );
}
