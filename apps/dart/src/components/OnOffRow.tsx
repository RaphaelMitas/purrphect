import { Segmented } from "@purrphect/ui/segmented";
import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { useT } from "@/i18n/LanguageProvider";

export function OnOffRow({
  label,
  enabled,
  onChange,
}: {
  label: string;
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}) {
  const t = useT();
  return (
    <View className="flex-row items-center gap-3">
      <Text className="flex-1 font-nunito-bold text-base">{label}</Text>
      <Segmented
        className="w-36"
        options={[
          { value: "on", label: t.settingsScreen.on },
          { value: "off", label: t.settingsScreen.off },
        ]}
        value={enabled ? "on" : "off"}
        onChange={(value) => onChange(value === "on")}
      />
    </View>
  );
}
