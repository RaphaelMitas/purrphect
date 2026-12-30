import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";
import { Button } from "./button";
import { Cat } from "./cat";
import { Icon } from "./icon";
import { Text } from "./text";

export function BackButton({ label = "Back", onPress }: { label?: string; onPress?: () => void }) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));
  return (
    <Button
      variant="ghost"
      size="icon"
      accessibilityLabel={label}
      className="-ml-2 rounded-full"
      onPress={onPress ?? goBack}
    >
      <Icon as={ChevronLeft} className="size-6 text-foreground" />
    </Button>
  );
}

export function AppHeader({
  title,
  back,
  backLabel,
  onBack,
  right,
}: {
  title: string;
  back?: boolean;
  backLabel?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <View className="h-14 flex-row items-center gap-2 border-b-2 border-border px-4">
      {back && <BackButton label={backLabel} onPress={onBack} />}
      <Cat size={26} />
      <Text className="flex-1 font-nunito-black text-lg" numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}
