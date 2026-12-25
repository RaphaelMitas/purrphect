import { View } from "react-native";
import type { FormId } from "@/game/config";
import { frameNamed } from "@/scene/atlas";
import { cosmicColours } from "@/scene/cosmic";
import { fitted } from "./fitting";
import { Picture } from "./Picture";

export function CatPicture({
  form,
  cosmic,
  width,
  height,
}: {
  form: FormId;
  cosmic: boolean;
  width: number;
  height: number;
}) {
  const name = `cat/${form}/idle/0`;
  const { points, size } = fitted(frameNamed(name), width, height);
  return (
    <View className="items-center justify-end" style={{ width, height }}>
      <Picture name={name} points={points} matrix={cosmic ? cosmicColours(form) : undefined} style={size} />
    </View>
  );
}
