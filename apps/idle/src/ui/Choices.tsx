import { View } from "react-native";
import { TextButton } from "./TextButton";

export function Choices<Choice extends string | number>({
  label,
  choices,
  chosen,
  onChoose,
}: {
  label: string;
  choices: { choice: Choice; text: string }[];
  chosen: Choice;
  onChoose: (choice: Choice) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row gap-1">
      {choices.map(({ choice, text }) => {
        const selected = choice === chosen;
        return (
          <TextButton
            key={choice}
            role="radio"
            text={text}
            selected={selected}
            tone={selected ? "pink" : "paper"}
            style={{ flex: 1 }}
            onPress={() => onChoose(choice)}
          />
        );
      })}
    </View>
  );
}
