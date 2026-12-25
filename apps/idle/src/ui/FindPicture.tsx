import { Image, View } from "react-native";
import { frameNamed } from "@/parcels/artwork";
import { pictureOf, useArtwork } from "@/scene/artwork";
import { fitted } from "./fitting";

export function FindPicture({
  name,
  width,
  height,
  largest,
  color,
}: {
  name: string;
  width: number;
  height: number;
  largest?: number;
  color?: string;
}) {
  const { parcels } = useArtwork();
  const frame = frameNamed(name);
  const { points, size } = fitted(frame, width, height, largest);
  const { uri } = pictureOf(parcels, name, frame, points, color);
  return (
    <View className="items-center justify-end" style={{ width, height }}>
      <Image accessible={false} source={{ uri }} style={size} fadeDuration={0} />
    </View>
  );
}
