import { View } from "react-native";
import { shareOf } from "@/game/big";
import { formatBig } from "@/game/format";
import { canEvolve, currentPath, evolutionGoal, nextForms } from "@/game/view";
import { useT } from "@/i18n/language";
import { evolveMimi } from "@/play";
import { useMoment } from "@/scene/scene";
import { useGame } from "@/store/game";
import { NextLifeRoad } from "./NextLifeRoad";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { Silhouette } from "./Silhouette";
import { TextButton } from "./TextButton";
import { TONES } from "./tones";

const SHAPES_WIDTH = 144;

export function EvolutionCard({ onChoosePath, onNextLife }: { onChoosePath: () => void; onNextLife: () => void }) {
  const t = useT();
  const form = useGame((state) => state.life.form);
  const path = useGame(currentPath);
  const ready = useGame(canEvolve);
  const part = useGame((state) => {
    const treats = evolutionGoal(state);
    return treats && shareOf(state.life.treatsThisLife, treats);
  });
  const goal = useGame((state) => {
    const treats = evolutionGoal(state);
    return treats && formatBig(treats, t.locale);
  });
  const busy = useMoment() !== null;
  const next = nextForms(form);
  const waiting = goal !== null && part !== null && !busy;
  if (!waiting && !busy) return <NextLifeRoad onOpen={onNextLife} />;

  return (
    <PixelPanel tone="plum" className="min-h-[66px] flex-row items-center gap-3 px-2 pb-1.5 pt-1">
      {next.length > 0 && (
        <View className="flex-row" style={{ width: SHAPES_WIDTH }}>
          {next.map((id) => (
            <Silhouette key={id} form={id} width={SHAPES_WIDTH / next.length - 4} height={50} />
          ))}
        </View>
      )}
      {ready && waiting ? (
        <View className="flex-1 flex-row flex-wrap items-center gap-x-3">
          <PixelText className="text-white">{t.evolution.ready}</PixelText>
          <TextButton
            text={t.evolution.go}
            tone="butter"
            style={{ flexGrow: 1 }}
            onPress={() => (path ? evolveMimi() : onChoosePath())}
          />
        </View>
      ) : (
        <View className="flex-1 gap-0.5">
          <PixelText className="text-white">{waiting ? t.evolution.will : t.evolution.busy}</PixelText>
          <PixelText className="text-glow">{waiting ? t.evolution.at(goal) : t.evolution.busyLine}</PixelText>
          {waiting && <PixelBar part={part} tone="butter" height={8} back={TONES.plum.lip} />}
        </View>
      )}
    </PixelPanel>
  );
}
