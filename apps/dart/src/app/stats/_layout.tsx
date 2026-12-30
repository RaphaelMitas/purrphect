import { AppHeader } from "@purrphect/ui/app-header";
import { useWide } from "@purrphect/ui/hooks/use-wide";
import { usePalette } from "@purrphect/ui/lib/theme";
import { router, Stack } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sidebar } from "@/components/stats/Sidebar";
import { StatsProvider } from "@/components/stats/StatsData";
import { loadPlayersAndMatches } from "@/db/repo";
import { useFocusData } from "@/hooks/useFocusData";
import { useT } from "@/i18n/LanguageProvider";

export default function StatsLayout() {
  const t = useT();
  const palette = usePalette();
  const wide = useWide();
  const [data, reload] = useFocusData(loadPlayersAndMatches);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "left", "right"]}>
      {(wide || !data) && (
        <AppHeader title={t.statistics} back backLabel={t.back} onBack={() => router.dismissTo("/")} />
      )}
      {data && (
        <StatsProvider data={data} reload={reload}>
          <Stack
            screenOptions={{
              headerShown: false,
              fullScreenGestureEnabled: false,
              contentStyle: { backgroundColor: palette.background },
              animation: wide ? "none" : "default",
            }}
            layout={({ state, navigation, children }) => {
              const params = state.routes[state.index]?.params;
              const selected = params && "id" in params ? String(params.id) : undefined;
              const show = (id: string | undefined, ...pages: string[]) =>
                navigation.reset({
                  ...state,
                  index: pages.length - 1,
                  routes: pages.map((name) => ({ key: `${name} ${id}`, name, params: { id } })),
                });
              return (
                <View className="flex-1 flex-row">
                  {wide && data.matches.length > 0 && (
                    <Sidebar
                      selected={selected}
                      onPlayer={(id) => show(id, "player/[id]/index")}
                      onFinishing={(id) => show(id, "player/[id]/index", "player/[id]/finishing")}
                      onEvening={(id) => show(id, "evening/[id]")}
                      onAllEvenings={() => show(undefined, "evenings")}
                    />
                  )}
                  <View className="flex-1">{children}</View>
                </View>
              );
            }}
          />
        </StatsProvider>
      )}
    </SafeAreaView>
  );
}
