import { useState } from "react";
import { followerIds } from "@/game/config";
import type { GameState } from "@/game/state";
import { type BuyAmount, followerUnlocked } from "@/game/view";
import { useGame } from "@/store/game";
import { BuyAmounts } from "./BuyAmounts";
import { FollowerRow } from "./FollowerRow";

function followersInView(state: GameState) {
  const unlocked = followerIds.filter((id) => followerUnlocked(state, id));
  const firstMissing = unlocked.findIndex((id) => state.followers[id] === 0);
  return firstMissing < 0 ? unlocked.length : firstMissing + 1;
}

export function FollowerList() {
  const [amount, setAmount] = useState<BuyAmount>(1);
  const count = useGame(followersInView);
  return (
    <>
      <BuyAmounts chosen={amount} onChoose={setAmount} />
      {followerIds.slice(0, count).map((id) => (
        <FollowerRow key={id} id={id} amount={amount} />
      ))}
    </>
  );
}
