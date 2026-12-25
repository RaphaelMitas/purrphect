import "../../global.css";
import "@/boot";

import { Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from "@expo-google-fonts/nunito";
import { Stack } from "expo-router";
import { Suspense } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Jersey10 from "../../assets/fonts/Jersey10-Regular.ttf";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Jersey10, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <Suspense fallback={null}>
        <Stack
          screenOptions={{ headerShown: false, statusBarStyle: "dark", contentStyle: { backgroundColor: "#FFF7F2" } }}
        >
          <Stack.Screen name="index" options={{ statusBarStyle: "light" }} />
        </Stack>
      </Suspense>
    </SafeAreaProvider>
  );
}
