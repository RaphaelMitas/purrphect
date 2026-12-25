import { View } from "react-native";
import { log10 } from "@/game/big";
import { formatBig } from "@/game/format";
import type { GameState } from "@/game/state";
import { canEvolve, currentPath, evolutionGoal, nextForms } from "@/game/view";
import { useT } from "@/i18n/language";
import { evolveMimi } from "@/play";
import { useEvolving } from "@/scene/scene";
import { useGame } from "@/store/game";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { Silhouette } from "./Silhouette";
import { TextButton } from "./TextButton";
import { TONES } from "./tones";

const SHAPES_WIDTH = 144;

function progress(state: GameState) {
  const goal = evolutionGoal(state);
  if (!goal) return 1;
  const share = 10 ** (log10(state.treatsThisLife) - log10(goal));
  return Math.floor(share * 100) / 100;
}

export function EvolutionCard({ onChoosePath }: { onChoosePath: () => void }) {
  const t = useT();
  const form = useGame((state) => state.form);
  const path = useGame(currentPath);
  const ready = useGame(canEvolve);
  const part = useGame(progress);
  const goal = useGame((state) => {
    const treats = evolutionGoal(state);
    return treats && formatBig(treats, t.locale);
  });
  const evolving = useEvolving();
  const next = nextForms(form);
  const waiting = goal
    ? { heading: t.evolution.will, line: t.evolution.at(goal) }
    : { heading: t.evolution.finished, line: t.evolution.finishedLine };
  const { heading, line } = evolving ? { heading: t.evolution.busy, line: t.evolution.busyLine } : waiting;

  return (
    <PixelPanel tone="plum" className="min-h-[66px] flex-row items-center gap-3 px-2 pb-1.5 pt-1">
      {next.length > 0 && (
        <View className="flex-row" style={{ width: SHAPES_WIDTH }}>
          {next.map((id) => (
            <Silhouette key={id} form={id} width={SHAPES_WIDTH / next.length - 4} height={50} />
          ))}
        </View>
      )}
      {ready && !evolving ? (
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
          <PixelText className="text-white">{heading}</PixelText>
          <PixelText className="text-glow">{line}</PixelText>
          {goal && !evolving && <PixelBar part={part} tone="butter" height={8} back={TONES.plum.lip} />}
        </View>
      )}
    </PixelPanel>
  );
}
