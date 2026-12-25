import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type Preference, speak, usePreference, useT } from "@/i18n/language";
import { flip, type Switch, useSwitch } from "@/store/settings";
import { PixelButton } from "./PixelButton";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

interface Choice<T> {
  value: T;
  label: string;
}

function Choices<T extends string>({
  title,
  options,
  chosen,
  onChoose,
}: {
  title: string;
  options: Choice<T>[];
  chosen: T;
  onChoose: (value: T) => void;
}) {
  return (
    <PixelPanel className="gap-2 p-3 pb-4">
      <PixelText>{title}</PixelText>
      <View accessibilityRole="radiogroup" accessibilityLabel={title} className="flex-row flex-wrap gap-1">
        {options.map(({ value, label }) => (
          <PixelButton
            key={value}
            role="radio"
            label={`${title}: ${label}`}
            selected={value === chosen}
            tone={value === chosen ? "pink" : "paper"}
            style={{ flexGrow: 1, minWidth: 80, height: 44 }}
            className="items-center justify-center px-2 pb-1"
            onPress={() => onChoose(value)}
          >
            <PixelText>{label}</PixelText>
          </PixelButton>
        ))}
      </View>
    </PixelPanel>
  );
}

function SwitchChoices({ name }: { name: Switch }) {
  const { settings } = useT();
  return (
    <Choices
      title={settings[name]}
      options={[
        { value: "on", label: settings.on },
        { value: "off", label: settings.off },
      ]}
      chosen={useSwitch(name) ? "on" : "off"}
      onChoose={(value) => flip(name, value === "on")}
    />
  );
}

export function SettingsScreen() {
  const { settings, back } = useT();
  const languages: Choice<Preference>[] = [
    { value: "system", label: settings.system },
    { value: "en", label: "English" },
    { value: "de", label: "Deutsch" },
    { value: "fr", label: "Français" },
  ];
  return (
    <SafeAreaView className="flex-1 bg-page">
      <View className="flex-row items-center gap-3 px-2.5 py-2">
        <PixelButton
          label={back}
          tone="paper"
          style={{ height: 44 }}
          className="items-center justify-center px-3 pb-1"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        >
          <PixelText>{back}</PixelText>
        </PixelButton>
        <PixelText big accessibilityRole="header">
          {settings.title}
        </PixelText>
      </View>
      <ScrollView contentContainerClassName="mx-auto w-full max-w-xl gap-2 px-2.5 pb-6">
        <SwitchChoices name="sound" />
        <SwitchChoices name="haptics" />
        <Choices title={settings.language} options={languages} chosen={usePreference()} onChoose={speak} />
      </ScrollView>
    </SafeAreaView>
  );
}
