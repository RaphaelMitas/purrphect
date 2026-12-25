import { View, type ViewStyle } from "react-native";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";

export function PriceButton({
  label,
  cost,
  note,
  affordable,
  style,
  onPress,
}: {
  label: string;
  cost: string;
  note?: string;
  affordable: boolean;
  style?: ViewStyle;
  onPress: () => void;
}) {
  const ink = affordable ? "text-ink" : "text-[#6B4F59]";
  return (
    <PixelButton
      label={label}
      disabled={!affordable}
      style={style}
      className="flex-row items-center justify-between gap-1 pb-1 pl-1.5 pr-2"
      onPress={onPress}
    >
      <Picture name="icon/treat" />
      <View className="items-end">
        <PixelText className={ink}>{cost}</PixelText>
        {note && <PixelText style={{ fontSize: 14, lineHeight: 14 }}>{note}</PixelText>}
      </View>
    </PixelButton>
  );
}
