import type { ReactNode } from "react";
import { View } from "react-native";
import { useT } from "@/i18n/language";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

export function WhoMakesRoom<Id extends string>({
  rows,
  onChoose,
  onClose,
  children,
}: {
  rows: { id: Id; name: string; picture: ReactNode }[];
  onChoose: (id: Id) => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { collection } = useT();
  return (
    <Sheet
      title={collection.whoMakesRoom}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={collection.nobody} tone="paper" onPress={onClose} />}
    >
      {children}
      <View className="gap-2">
        {rows.map(({ id, name, picture }) => (
          <PixelButton
            key={id}
            label={name}
            tone="paper"
            className="flex-row items-center gap-3 px-3 pb-2 pt-1"
            onPress={() => onChoose(id)}
          >
            {picture}
            <PixelText className="flex-1">{name}</PixelText>
          </PixelButton>
        ))}
      </View>
    </Sheet>
  );
}
