import { div, toNumber } from "@/game/big";
import { formatBig, formatFactor } from "@/game/format";
import type { GameState } from "@/game/state";
import { multipliers, newUniverseGain, nextStarTreats, powerAfterUniverse } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { ResetCard } from "./ResetCard";
import { useSettling } from "./settling";

const inNewUniverse = (state: GameState) => ({
  ...state,
  stars: state.stars + Math.max(1, newUniverseGain(state)),
  purrPower: powerAfterUniverse(state),
});

export function NewUniverseCard({ onStart }: { onStart: () => void }) {
  const t = useT();
  const settling = useSettling();
  const starsOf = (state: GameState) =>
    `${t.reset.stars(String(state.stars))} ×${formatFactor(multipliers(state).stars, t.locale)}`;
  const powerOf = (state: GameState) =>
    `${t.reset.power(formatBig(state.purrPower, t.locale))} ×${formatFactor(multipliers(state).purrPower, t.locale)}`;
  const stars = useGame(starsOf);
  const power = useGame(powerOf);
  const nextStars = useGame((state) => starsOf(inNewUniverse(state)));
  const nextPower = useGame((state) => powerOf(inNewUniverse(state)));
  const isFirst = useGame((state) => state.stars === 0);
  const treats = useGame((state) => formatBig(nextStarTreats(state), t.locale));
  const part = useGame((state) => toNumber(div(state.treatsThisLife, nextStarTreats(state))));
  const treatsMissing = part < 1 ? [{ name: "treats", text: t.newUniverse.needs(treats), part }] : [];
  return (
    <ResetCard
      kind="newUniverse"
      before={[stars, power]}
      after={[nextStars, nextPower]}
      note={isFirst ? t.newUniverse.bulk : undefined}
      missing={[...treatsMissing, ...settling]}
      onStart={onStart}
    />
  );
}
