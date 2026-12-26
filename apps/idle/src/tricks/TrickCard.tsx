import { View } from "react-native";
import { ask } from "@/feel/question";
import type { TrickId } from "@/game/config";
import { canLearn, hasRoomForTrick, knownTricks, nextTrickPrice, ranksToSpend } from "@/game/tricks";
import { wears } from "@/game/view";
import { useT } from "@/i18n/language";
import { teach } from "@/play";
import { session, useGame } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { PixelPanel } from "@/ui/PixelPanel";
import { PixelText } from "@/ui/PixelText";
import { TextButton } from "@/ui/TextButton";
import { TONES, type ToneName } from "@/ui/tones";
import { TrickPicture } from "./TrickPicture";
import { howItStands, whatItDoes } from "./words";

const wearNext = (change: (worn: TrickId[]) => TrickId[]) =>
  session.wearTricks(change(knownTricks(session.read().state.forever.worn)));

function Sign({ text, tone }: { text: string; tone: ToneName }) {
  return (
    <View className="px-1.5" style={{ backgroundColor: TONES[tone].fill }}>
      <PixelText>{text}</PixelText>
    </View>
  );
}

function LearnButton({ trick, name }: { trick: TrickId; name: string }) {
  const { tricks } = useT();
  const price = useGame(nextTrickPrice) ?? 0;
  const missing = useGame((state) => price - ranksToSpend(state));
  const affordable = useGame(canLearn);
  const text = affordable ? tricks.teach(price) : tricks.ranksMissing(price, missing);
  return <TextButton text={text} label={`${name}. ${text}`} disabled={!affordable} onPress={() => teach(trick)} />;
}

function WearButton({ trick, name }: { trick: TrickId; name: string }) {
  const { tricks } = useT();
  const isNext = useGame((state) => state.forever.worn.includes(trick));
  const hasRoom = useGame(hasRoomForTrick);
  const text = isNext ? tricks.takeOff : tricks.wear;
  const toggle = () => {
    if (isNext) wearNext((worn) => worn.filter((other) => other !== trick));
    else if (hasRoom) wearNext((worn) => [...worn, trick]);
    else ask({ trick });
  };
  return <TextButton text={text} label={`${name}. ${text}`} tone={isNext ? "paper" : "butter"} onPress={toggle} />;
}

export function TrickCard({ trick }: { trick: TrickId }) {
  const t = useT();
  const isLearned = useGame((state) => state.forever.learned.includes(trick));
  const isWorn = useGame((state) => wears(state, trick));
  const isNext = useGame((state) => state.forever.worn.includes(trick));
  const effect = useGame((state) => whatItDoes(state, trick, t));
  const standing = useGame((state) => howItStands(state, trick, t));
  const { name, line } = t.tricks.each[trick];
  return (
    <PixelPanel className="gap-2 px-2.5 pb-3.5 pt-2">
      <View className="flex-row gap-3">
        <View className="self-start p-1" style={{ backgroundColor: TONES.paper.lip }}>
          <TrickPicture trick={trick} size={48} quiet={!isLearned} />
        </View>
        <View className="flex-1 gap-0.5">
          <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
            <PixelText accessibilityRole="header" className="text-level">
              {name}
            </PixelText>
            {isWorn && <Sign text={t.tricks.thisLife} tone="mint" />}
            {isNext && <Sign text={t.tricks.nextLife} tone="butter" />}
          </View>
          <BodyText className="text-sm leading-5 text-faded">{line}</BodyText>
          <BodyText className="font-nunito-bold text-sm leading-5">{effect}</BodyText>
          {isLearned && standing && <BodyText className="text-sm leading-5">{standing}</BodyText>}
        </View>
      </View>
      {isLearned && trick === "favourite" && (
        <TextButton text={t.tricks.favourite.choose} onPress={() => ask("favourite")} />
      )}
      {isLearned ? <WearButton trick={trick} name={name} /> : <LearnButton trick={trick} name={name} />}
    </PixelPanel>
  );
}
