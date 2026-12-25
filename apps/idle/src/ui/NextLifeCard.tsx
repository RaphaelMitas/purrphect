import { add, div, toNumber } from "@/game/big";
import { formatBig, formatFactor } from "@/game/format";
import type { GameState } from "@/game/state";
import { multipliers, nextLifeGain, nextLifePower } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { ResetCard } from "./ResetCard";
import { useSettling } from "./settling";

const inNextLife = (state: GameState) => ({ ...state, purrPower: add(state.purrPower, nextLifeGain(state)) });

export function NextLifeCard({ onStart }: { onStart: () => void }) {
  const t = useT();
  const settling = useSettling();
  const powerOf = (state: GameState) => formatBig(state.purrPower, t.locale);
  const factorOf = (state: GameState) => formatFactor(multipliers(state).purrPower, t.locale);
  const power = useGame(powerOf);
  const factor = useGame(factorOf);
  const nextPower = useGame((state) => powerOf(inNextLife(state)));
  const nextFactor = useGame((state) => factorOf(inNextLife(state)));
  const needed = useGame((state) => formatBig(nextLifePower(state), t.locale));
  const part = useGame((state) => toNumber(div(inNextLife(state).purrPower, nextLifePower(state))));
  const powerMissing = part < 1 ? [{ name: "power", text: t.nextLife.needs(nextPower, needed), part }] : [];
  return (
    <ResetCard
      kind="nextLife"
      before={[t.reset.power(power), t.reset.income(factor)]}
      after={[t.reset.power(nextPower), t.reset.income(nextFactor)]}
      missing={[...powerMissing, ...settling]}
      onStart={onStart}
    />
  );
}
