import { View } from "react-native";
import type { GameState } from "@/game/state";
import { clashingTricks, knownTricks } from "@/game/tricks";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { PixelPanel } from "@/ui/PixelPanel";
import { PixelText } from "@/ui/PixelText";
import type { ToneName } from "@/ui/tones";
import { TrickPicture } from "./TrickPicture";
import { namesOf } from "./words";

const wornNow = ({ life }: GameState) => knownTricks(life.tricks).join();
const wornNext = ({ forever }: GameState) => knownTricks(forever.worn).join();

function Outfit({ title, tone, worn }: { title: string; tone: ToneName; worn: (state: GameState) => string }) {
  const t = useT();
  const tricks = useGame(worn).split(",");
  const names = namesOf(tricks, t);
  return (
    <PixelPanel
      accessible
      accessibilityLabel={`${title}: ${names || t.tricks.nothing}`}
      tone={tone}
      style={{ flex: 1 }}
      className="gap-1 px-2.5 pb-3 pt-1.5"
    >
      <PixelText>{title}</PixelText>
      {knownTricks(tricks).map((trick) => (
        <View key={trick} className="flex-row items-center gap-1.5">
          <TrickPicture trick={trick} size={24} />
          <PixelText className="flex-1">{t.tricks.each[trick].name}</PixelText>
        </View>
      ))}
      {names === "" && <PixelText>{t.tricks.nothing}</PixelText>}
    </PixelPanel>
  );
}

export function Outfits() {
  const { tricks } = useT();
  const differs = useGame((state) => wornNow(state) !== wornNext(state));
  const clashes = useGame(({ life, forever }) =>
    [life.tricks, forever.worn].some((each) => clashingTricks(each) !== null),
  );
  return (
    <>
      <View className="flex-row gap-1">
        <Outfit title={tricks.thisLife} tone="mint" worn={wornNow} />
        <Outfit title={tricks.nextLife} tone="butter" worn={wornNext} />
      </View>
      <BodyText accessibilityLiveRegion="polite" className="px-1 font-nunito-bold text-sm leading-5">
        {differs ? tricks.startsLater : tricks.changesCountLater}
      </BodyText>
      {clashes && (
        <PixelPanel className="px-3 pb-3 pt-1.5">
          <BodyText className="text-sm leading-5">{tricks.clash}</BodyText>
        </PixelPanel>
      )}
    </>
  );
}
