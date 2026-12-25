import { memo } from "react";
import { View } from "react-native";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

const OFFSETS = [
  { left: -2, top: -2 },
  { left: 2, top: -2 },
  { left: -2, top: 2 },
  { left: 2, top: 2 },
  { left: -2, top: 4 },
  { left: 2, top: 4 },
];

const Glyph = memo(function Glyph({ char, big, className }: { char: string; big: boolean; className: string }) {
  return (
    <View>
      {OFFSETS.map((offset) => (
        <PixelText
          key={`${offset.left} ${offset.top}`}
          big={big}
          className="absolute"
          style={[offset, { color: TONES.plum.edge }]}
        >
          {char}
        </PixelText>
      ))}
      <PixelText big={big} className={className}>
        {char}
      </PixelText>
    </View>
  );
});

export function Outlined({
  text,
  label,
  big = false,
  testID,
  className = "text-white",
}: {
  text: string;
  label: string;
  big?: boolean;
  testID?: string;
  className?: string;
}) {
  const glyphs = (big ? [...text] : [text]).map((char, i, all) => ({ char, fromRight: all.length - i }));
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={label} testID={testID}>
      <View importantForAccessibility="no-hide-descendants" className="flex-row">
        {glyphs.map(({ char, fromRight }) => (
          <Glyph key={fromRight} char={char} big={big} className={className} />
        ))}
      </View>
    </View>
  );
}
