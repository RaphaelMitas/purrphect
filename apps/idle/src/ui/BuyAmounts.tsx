import type { BuyAmount } from "@/game/view";
import { useT } from "@/i18n/language";
import { Choices } from "./Choices";

const AMOUNTS: BuyAmount[] = [1, 10, "milestone", "max"];

export function BuyAmounts({ chosen, onChoose }: { chosen: BuyAmount; onChoose: (amount: BuyAmount) => void }) {
  const { buy } = useT();
  return (
    <Choices
      label={buy.amount}
      choices={AMOUNTS.map((amount) => ({
        choice: amount,
        text: typeof amount === "number" ? buy.levels(String(amount)) : buy[amount],
      }))}
      chosen={chosen}
      onChoose={onChoose}
    />
  );
}
