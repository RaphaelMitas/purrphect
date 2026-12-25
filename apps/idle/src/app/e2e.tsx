import { Redirect, router } from "expo-router";
import { session } from "@/store/game";
import { TextButton } from "@/ui/TextButton";

const TWO_DAYS = 172_800;

function SkipTime() {
  return (
    <TextButton
      text="Skip two days"
      style={{ height: 88, margin: 80 }}
      onPress={() => {
        session.tick(TWO_DAYS);
        router.replace("/");
      }}
    />
  );
}

export default function E2e() {
  if (process.env.EXPO_PUBLIC_E2E !== "1") return <Redirect href="/" />;
  return <SkipTime />;
}
