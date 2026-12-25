import { formatBig, formatFactor } from "@/game/format";
import type { GameState } from "@/game/state";
import { buysAlone } from "@/game/systems";
import { multipliers, nextLifeTreats, powerAfterLife } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { ResetCard } from "./ResetCard";
import { useLifeGoal } from "./waits";

const inNextLife = (state: GameState): GameState => ({
  ...state,
  forever: { ...state.forever, purrPower: powerAfterLife(state) },
});

export function NextLifeCard({ onAsk }: { onAsk: () => void }) {
  const t = useT();
  const powerOf = (state: GameState) => t.reset.power(formatBig(state.forever.purrPower, t.locale));
  const incomeOf = (state: GameState) => t.reset.income(formatFactor(multipliers(state).purrPower, t.locale));
  const power = useGame(powerOf);
  const income = useGame(incomeOf);
  const nextPower = useGame((state) => powerOf(inNextLife(state)));
  const nextIncome = useGame((state) => incomeOf(inNextLife(state)));
  const helped = useGame(buysAlone);
  return (
    <ResetCard
      kind="nextLife"
      before={[power, income]}
      after={[nextPower, nextIncome]}
      goal={useLifeGoal(nextLifeTreats, t.nextLife.needs)}
      note={helped ? undefined : t.nextLife.helpers}
      onAsk={onAsk}
    />
  );
}
