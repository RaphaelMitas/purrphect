import { View } from "react-native";
import type { FormId } from "@/game/config";
import { cosmicColours } from "@/scene/cosmic";
import { pointsToFit } from "./fitting";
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
  return (
    <View className="items-center justify-end" style={{ width, height }}>
      <Picture
        name={name}
        points={pointsToFit(name, width, height)}
        matrix={cosmic ? cosmicColours(form) : undefined}
      />
    </View>
  );
}
