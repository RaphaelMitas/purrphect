import { View } from "react-native";
import { config, type FormId } from "@/game/config";
import type { GameState } from "@/game/state";
import { formRank, isCosmic } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { CatPicture } from "./CatPicture";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { RankStars } from "./RankStars";
import { Silhouette } from "./Silhouette";
import { TONES } from "./tones";

const PICTURE = { width: 122, height: 84 };

function livesToNextRank(state: GameState, form: FormId) {
  const lives = state.livesAsForm[form];
  const next = config.album.livesForRank.find((needed) => needed > lives);
  return next === undefined ? 0 : next - lives;
}

export function AlbumRow({ form }: { form: FormId }) {
  const t = useT();
  const rank = useGame((state) => formRank(state, form));
  const cosmic = useGame((state) => isCosmic(state, form));
  const livesLeft = useGame((state) => livesToNextRank(state, form));
  const { path, stage } = config.forms[form];
  const shown = rank > 0 || stage === 1;
  const { name, line } = t.forms[form];

  return (
    <PixelPanel className="flex-row gap-3 p-2 pb-3">
      <View
        className="justify-center self-stretch py-1"
        style={{ backgroundColor: cosmic || !shown ? TONES.plum.fill : TONES.paper.lip }}
      >
        {shown ? <CatPicture form={form} cosmic={cosmic} {...PICTURE} /> : <Silhouette form={form} {...PICTURE} />}
      </View>
      <View className="flex-1 justify-center gap-0.5">
        {path && <PixelText className="text-level">{t.evolution.paths[path]}</PixelText>}
        <PixelText>{shown ? name : t.album.unknown}</PixelText>
        {shown && <BodyText className="text-sm leading-5 text-faded">{line}</BodyText>}
        {rank > 0 && <RankStars rank={rank} />}
        <BodyText className="font-nunito-bold text-sm leading-5">
          {rank === 0 && path && t.album.hint(t.evolution.paths[path], stage)}
          {rank > 0 && (cosmic ? t.album.cosmic : t.album.livesLeft(livesLeft))}
        </BodyText>
      </View>
    </PixelPanel>
  );
}
