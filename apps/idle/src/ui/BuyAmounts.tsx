import { View } from "react-native";
import type { BuyAmount } from "@/game/view";
import { useT } from "@/i18n/language";
import { TextButton } from "./TextButton";

const AMOUNTS: BuyAmount[] = [1, 10, "milestone", "max"];

export function BuyAmounts({ chosen, onChoose }: { chosen: BuyAmount; onChoose: (amount: BuyAmount) => void }) {
  const t = useT();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.buy.amount} className="flex-row gap-1">
      {AMOUNTS.map((amount) => {
        const text = typeof amount === "number" ? t.buy.levels(String(amount)) : t.buy[amount];
        const selected = amount === chosen;
        return (
          <TextButton
            key={amount}
            role="radio"
            text={text}
            selected={selected}
            tone={selected ? "pink" : "paper"}
            style={{ flex: 1, height: 44 }}
            onPress={() => onChoose(amount)}
          />
        );
      })}
    </View>
  );
}
