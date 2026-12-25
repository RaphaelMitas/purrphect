import { View } from "react-native";
import { mul } from "@/game/big";
import { formatBig, formatFactor } from "@/game/format";
import { multipliers } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { markSeen, useIsNew } from "@/store/news";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";

export function WhyFaster() {
  const { reset, locale } = useT();
  const isNew = useIsNew("team");
  const factor = useGame((state) => {
    const { purrPower, stars } = multipliers(state);
    return formatFactor(mul(purrPower, stars), locale);
  });
  const stars = useGame((state) => state.forever.stars);
  const power = useGame((state) => reset.power(formatBig(state.forever.purrPower, locale)));
  if (!isNew) return null;
  const income = reset.income(factor);
  const thanks = reset.thanks(stars > 0 ? `${reset.stars(String(stars))} + ${power}` : power);
  return (
    <PixelButton
      label={`${income}. ${thanks}`}
      tone="butter"
      className="flex-row items-center gap-3 px-3 pb-2 pt-1"
      onPress={() => markSeen("team")}
    >
      <Picture name={stars > 0 ? "icon/star" : "icon/purrPower"} />
      <View className="flex-1">
        <PixelText>{income}</PixelText>
        <PixelText>{thanks}</PixelText>
      </View>
      <Picture name="icon/close" points={1.5} />
    </PixelButton>
  );
}
