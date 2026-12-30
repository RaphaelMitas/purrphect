import { AppHeader, BackButton } from "@purrphect/ui/app-header";
import { Button } from "@purrphect/ui/button";
import { Cat } from "@purrphect/ui/cat";
import { useWide } from "@purrphect/ui/hooks/use-wide";
import { Text } from "@purrphect/ui/text";
import { useNavigationState } from "expo-router/react-navigation";
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useT } from "@/i18n/LanguageProvider";

export function StatsPage({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const t = useT();
  const wide = useWide();
  const nested = useNavigationState((state) => state.index > 0);
  return (
    <View className="flex-1 bg-background">
      {!wide && <AppHeader title={title} back backLabel={t.back} right={right} />}
      <ScrollView contentContainerClassName="gap-4 p-4 pb-12">
        {wide && nested && (
          <View className="flex-row items-center gap-1">
            <BackButton label={t.back} />
            <Text className="font-nunito-black text-lg">{title}</Text>
          </View>
        )}
        {children}
      </ScrollView>
    </View>
  );
}

export function StatsEmpty({ children }: { children: string }) {
  return (
    <View className="items-center gap-3 py-16">
      <Cat size={72} />
      <Text className="text-muted-foreground">{children}</Text>
    </View>
  );
}

export function PageHero({
  color,
  title,
  subtitle,
  right,
}: {
  color?: string;
  title: string;
  subtitle: string;
  right?: ReactNode;
}) {
  return (
    <View className="flex-row items-center gap-4 px-1">
      <Cat size={64} color={color} />
      <View className="flex-1">
        <Text className="font-nunito-black text-3xl leading-9">{title}</Text>
        <Text className="text-sm text-muted-foreground">{subtitle}</Text>
      </View>
      {right}
    </View>
  );
}

export function MoreButton({ children, of, onPress }: { children: string; of: string; onPress: () => void }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      accessibilityLabel={`${children}, ${of}`}
      className="-my-1.5 -mr-2 rounded-full"
      onPress={onPress}
    >
      <Text className="font-nunito-black text-sm text-pink-ink">{children}</Text>
    </Button>
  );
}
