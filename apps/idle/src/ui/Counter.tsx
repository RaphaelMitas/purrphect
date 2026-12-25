import { View } from "react-native";
import { formatBig } from "@/game/format";
import { income } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { Outlined } from "./Outlined";
import { Picture } from "./Picture";

export function Counter() {
  const t = useT();
  const treats = useGame((state) => formatBig(state.treats, t.locale));
  const perSecond = useGame((state) => formatBig(income(state), t.locale));
  return (
    <View pointerEvents="none" className="items-center gap-1">
      <View className="flex-row items-center gap-2">
        <Picture name="icon/treat" />
        <Outlined big text={treats} label={t.treats(treats)} testID="treats" />
      </View>
      <Outlined text={t.perSecond(perSecond)} label={t.perSecond(perSecond)} className="text-glow" />
    </View>
  );
}
