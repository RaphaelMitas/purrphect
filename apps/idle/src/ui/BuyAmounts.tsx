import { View } from "react-native";
import type { BuyAmount } from "@/game/view";
import { useT } from "@/i18n/language";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";

const AMOUNTS: BuyAmount[] = [1, 10, "milestone", "max"];

export function BuyAmounts({ chosen, onChoose }: { chosen: BuyAmount; onChoose: (amount: BuyAmount) => void }) {
  const t = useT();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.buy.amount} className="flex-row gap-1">
      {AMOUNTS.map((amount) => {
        const label = typeof amount === "number" ? t.buy.levels(String(amount)) : t.buy[amount];
        const selected = amount === chosen;
        return (
          <PixelButton
            key={amount}
            role="radio"
            label={label}
            selected={selected}
            tone={selected ? "pink" : "paper"}
            style={{ flex: 1, height: 44 }}
            className="items-center justify-center pb-1"
            onPress={() => onChoose(amount)}
          >
            <PixelText className={selected ? "text-ink" : "text-faded"}>{label}</PixelText>
          </PixelButton>
        );
      })}
    </View>
  );
}
