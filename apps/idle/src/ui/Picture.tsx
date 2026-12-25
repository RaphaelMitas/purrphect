import { Image, type ImageStyle, type StyleProp } from "react-native";
import { pictureOf, useArtwork } from "@/scene/artwork";

export function Picture({
  name,
  points = 2,
  color,
  style,
}: {
  name: string;
  points?: number;
  color?: string;
  style?: StyleProp<ImageStyle>;
}) {
  const { atlas } = useArtwork();
  const { uri, width, height } = pictureOf(atlas, name, points, color);
  return <Image accessible={false} source={{ uri }} style={[{ width, height }, style]} fadeDuration={0} />;
}
