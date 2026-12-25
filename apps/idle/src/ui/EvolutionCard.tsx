import { useState } from "react";
import { View } from "react-native";
import { log10 } from "@/game/big";
import { config, formIds } from "@/game/config";
import { formatBig } from "@/game/format";
import type { GameState } from "@/game/state";
import { canEvolve, currentPath, evolutionGoal } from "@/game/view";
import { useT } from "@/i18n/language";
import { evolveMimi } from "@/play";
import { useGame } from "@/store/game";
import { PathSheet } from "./PathSheet";
import { PixelBar } from "./PixelBar";
import { PixelButton } from "./PixelButton";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { Silhouette } from "./Silhouette";
import { TONES } from "./tones";

const SHAPES_WIDTH = 186;

function progress(state: GameState) {
  const goal = evolutionGoal(state);
  if (!goal) return 1;
  const share = 10 ** (log10(state.treatsThisLife) - log10(goal));
  return Math.floor(share * 100) / 100;
}

export function EvolutionCard() {
  const t = useT();
  const [choosing, setChoosing] = useState(false);
  const form = useGame((state) => state.form);
  const path = useGame(currentPath);
  const ready = useGame(canEvolve);
  const part = useGame(progress);
  const goal = useGame((state) => {
    const treats = evolutionGoal(state);
    return treats && formatBig(treats, t.locale);
  });
  const stage = config.forms[form].stage + 1;
  const next = formIds.filter((id) => config.forms[id].stage === stage && (!path || config.forms[id].path === path));

  return (
    <PixelPanel tone="plum" className="min-h-[92px] flex-row items-center gap-3 px-2 pb-2 pt-1.5">
      {next.length > 0 && (
        <View className="flex-row" style={{ width: SHAPES_WIDTH }}>
          {next.map((id) => (
            <Silhouette key={id} form={id} width={SHAPES_WIDTH / next.length - 4} height={74} />
          ))}
        </View>
      )}
      <View className="flex-1 gap-1">
        <PixelText className="text-white">
          {goal ? (ready ? t.evolution.ready : t.evolution.will) : t.evolution.finished}
        </PixelText>
        {ready ? (
          <PixelButton
            label={t.evolution.go}
            tone="butter"
            style={{ height: 44 }}
            className="items-center justify-center pb-1"
            onPress={() => (path ? evolveMimi() : setChoosing(true))}
          >
            <PixelText>{t.evolution.go}</PixelText>
          </PixelButton>
        ) : (
          <>
            <PixelText className="text-glow">{goal ? t.evolution.at(goal) : t.evolution.finishedLine}</PixelText>
            {goal && <PixelBar part={part} tone="butter" height={12} back={TONES.plum.lip} />}
          </>
        )}
      </View>
      {choosing && (
        <PathSheet
          onClose={() => setChoosing(false)}
          onChoose={(chosen) => {
            setChoosing(false);
            evolveMimi(chosen);
          }}
        />
      )}
    </PixelPanel>
  );
}
