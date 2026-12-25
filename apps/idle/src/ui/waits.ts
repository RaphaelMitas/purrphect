import { type Big, shareOf } from "@/game/big";
import { config } from "@/game/config";
import { formatBig } from "@/game/format";
import type { GameState } from "@/game/state";
import { secondsUntilNextLife } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";

export interface Wait {
  text: string;
  part: number;
}

export function useLifeGoal(
  treatsNeeded: (state: GameState) => Big,
  describe: (earned: string, goal: string) => string,
): Wait {
  const { locale } = useT();
  const earned = useGame((state) => formatBig(state.life.treatsThisLife, locale));
  const goal = useGame((state) => formatBig(treatsNeeded(state), locale));
  const part = useGame((state) =>
    shareOf(state.life.treatsThisLife, treatsNeeded(state), config.nextLife.powerExponent),
  );
  return { text: describe(earned, goal), part };
}

export function useWaits(goal: Wait): Wait[] {
  const t = useT();
  const seconds = useGame((state) => Math.ceil(secondsUntilNextLife(state)));
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const settling = { text: t.reset.settling(time), part: 1 - seconds / config.nextLife.minSeconds };
  return [goal, settling].filter(({ part }) => part < 1);
}
