import { followerIds } from "@/game/config";
import { followerUnlocked } from "@/game/hiring";
import type { GameState } from "@/game/state";
import type { BuyAmount } from "@/game/view";
import { useGame } from "@/store/game";
import { BuyAmounts } from "./BuyAmounts";
import { FollowerRow } from "./FollowerRow";

function followersInView(state: GameState) {
  const unlocked = followerIds.filter((id) => followerUnlocked(state, id));
  const firstMissing = unlocked.findIndex((id) => state.life.followers[id] === 0);
  return firstMissing < 0 ? unlocked.length : firstMissing + 1;
}

export function FollowerList({ amount, onAmount }: { amount: BuyAmount; onAmount: (amount: BuyAmount) => void }) {
  const count = useGame(followersInView);
  return (
    <>
      <BuyAmounts chosen={amount} onChoose={onAmount} />
      {followerIds.slice(0, count).map((id) => (
        <FollowerRow key={id} id={id} amount={amount} />
      ))}
    </>
  );
}
