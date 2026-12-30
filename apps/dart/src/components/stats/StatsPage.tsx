import { AppHeader } from "@purrphect/ui/app-header";
import { Button } from "@purrphect/ui/button";
import { Cat } from "@purrphect/ui/cat";
import { Icon } from "@purrphect/ui/icon";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { useNavigationState } from "expo-router/react-navigation";
import { ChevronLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useT } from "@/i18n/LanguageProvider";
import { useStats } from "./StatsData";

export function StatsPage({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const t = useT();
  const { wide } = useStats();
  const nested = useNavigationState((state) => state.index > 0);
  return (
    <View className="flex-1 bg-background">
      {!wide && <AppHeader title={title} back backLabel={t.back} right={right} />}
      <ScrollView contentContainerClassName="gap-4 p-4 pb-12">
        {wide && nested && (
          <View className="flex-row items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              accessibilityLabel={t.back}
              className="-ml-2 rounded-full"
              onPress={() => router.back()}
            >
              <Icon as={ChevronLeft} className="size-6 text-foreground" />
            </Button>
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

export function MoreButton({ children, onPress }: { children: string; onPress: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="-my-1.5 -mr-2 rounded-full" onPress={onPress}>
      <Text className="font-nunito-black text-sm text-pink-ink">{children}</Text>
    </Button>
  );
}
