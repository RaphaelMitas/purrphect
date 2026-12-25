import { Image, type ImageStyle, type StyleProp } from "react-native";
import { pictureOf, useArtwork } from "@/scene/artwork";
import { frameNamed } from "@/scene/atlas";

export function Picture({
  name,
  points = 2,
  color,
  matrix,
  style,
}: {
  name: string;
  points?: number;
  color?: string;
  matrix?: number[];
  style?: StyleProp<ImageStyle>;
}) {
  const { atlas } = useArtwork();
  const { uri, width, height } = pictureOf(atlas, name, frameNamed(name), points, color, matrix);
  return <Image accessible={false} source={{ uri }} style={[{ width, height }, style]} fadeDuration={0} />;
}
