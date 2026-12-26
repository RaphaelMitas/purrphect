import { Image, View } from "react-native";
import type { TrickId } from "@/game/config";
import { pictureOf, useArtwork } from "@/scene/artwork";
import { fitted } from "@/ui/fitting";
import { frameNamed } from "./artwork";

export function TrickPicture({ trick, size, quiet = false }: { trick: TrickId; size: number; quiet?: boolean }) {
  const { tricks } = useArtwork();
  const name = quiet ? `trick/${trick}/quiet` : `trick/${trick}`;
  const frame = frameNamed(name);
  const { points, size: fitting } = fitted(frame, size, size);
  const { uri } = pictureOf(tricks, name, frame, points);
  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      <Image accessible={false} source={{ uri }} style={fitting} fadeDuration={0} />
    </View>
  );
}
