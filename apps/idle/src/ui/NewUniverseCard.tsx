import { formatBig, formatFactor } from "@/game/format";
import type { GameState } from "@/game/state";
import { multipliers, newUniverseGain, nextStarTreats, powerAfterUniverse } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { ResetCard } from "./ResetCard";
import { useLifeGoal } from "./waits";

const inNewUniverse = (state: GameState) => ({
  ...state,
  stars: state.stars + Math.max(1, newUniverseGain(state)),
  purrPower: powerAfterUniverse(state),
});

export function NewUniverseCard({ onAsk }: { onAsk: () => void }) {
  const t = useT();
  const starsOf = (state: GameState) =>
    `${t.reset.stars(String(state.stars))} ×${formatFactor(multipliers(state).stars, t.locale)}`;
  const powerOf = (state: GameState) => t.reset.power(formatBig(state.purrPower, t.locale));
  const stars = useGame(starsOf);
  const power = useGame(powerOf);
  const nextStars = useGame((state) => starsOf(inNewUniverse(state)));
  const nextPower = useGame((state) => powerOf(inNewUniverse(state)));
  const isFirst = useGame((state) => state.stars === 0);
  return (
    <ResetCard
      kind="newUniverse"
      before={[stars, power]}
      after={[nextStars, nextPower]}
      goal={useLifeGoal(nextStarTreats, t.newUniverse.needs)}
      note={isFirst ? t.newUniverse.bulk : undefined}
      onAsk={onAsk}
    />
  );
}
