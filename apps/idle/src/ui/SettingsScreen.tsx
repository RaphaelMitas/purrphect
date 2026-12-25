import { LANGUAGE_OPTIONS, type LanguagePreference } from "@purrphect/ui/lib/language";
import { useStored } from "@purrphect/ui/lib/stored-state";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { preference, useT } from "@/i18n/language";
import { switches } from "@/store/settings";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { TextButton } from "./TextButton";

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
          <TextButton
            key={value}
            role="radio"
            text={label}
            label={`${title}: ${label}`}
            selected={value === chosen}
            tone={value === chosen ? "pink" : "paper"}
            style={{ flexGrow: 1, minWidth: 80, height: 44 }}
            onPress={() => onChoose(value)}
          />
        ))}
      </View>
    </PixelPanel>
  );
}

function SwitchChoices({ name }: { name: keyof typeof switches }) {
  const { settings } = useT();
  return (
    <Choices
      title={settings[name]}
      options={[
        { value: "on", label: settings.on },
        { value: "off", label: settings.off },
      ]}
      chosen={useStored(switches[name]) ? "on" : "off"}
      onChoose={(value) => switches[name].update(() => value === "on")}
    />
  );
}

export function SettingsScreen() {
  const { settings, back } = useT();
  return (
    <SafeAreaView className="flex-1 bg-page">
      <View className="flex-row items-center gap-3 px-2.5 py-2">
        <TextButton
          text={back}
          tone="paper"
          style={{ height: 44 }}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />
        <PixelText big accessibilityRole="header">
          {settings.title}
        </PixelText>
      </View>
      <ScrollView contentContainerClassName="mx-auto w-full max-w-xl gap-2 px-2.5 pb-6">
        <SwitchChoices name="sound" />
        <SwitchChoices name="haptics" />
        <Choices<LanguagePreference>
          title={settings.language}
          options={[{ value: "system", label: settings.system }, ...LANGUAGE_OPTIONS]}
          chosen={useStored(preference)}
          onChoose={(next) => preference.update(() => next)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
