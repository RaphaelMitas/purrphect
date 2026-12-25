import { Redirect, router } from "expo-router";
import { session } from "@/store/game";
import { PixelButton } from "@/ui/PixelButton";
import { PixelText } from "@/ui/PixelText";

const TWO_DAYS = 172_800;

function SkipTime() {
  return (
    <PixelButton
      label="Skip two days"
      style={{ height: 88, margin: 80 }}
      className="items-center justify-center"
      onPress={() => {
        session.tick(TWO_DAYS);
        router.replace("/");
      }}
    >
      <PixelText>Skip two days</PixelText>
    </PixelButton>
  );
}

export default function E2e() {
  if (process.env.EXPO_PUBLIC_E2E !== "1") return <Redirect href="/" />;
  return <SkipTime />;
}
