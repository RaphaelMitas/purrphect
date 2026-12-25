import { View } from "react-native";
import { config } from "@/game/config";
import { useT } from "@/i18n/language";
import { Picture } from "./Picture";
import { TONES } from "./tones";

const RANKS = config.album.livesForRank.length;

export function Ranks({ rank }: { rank: number }) {
  const t = useT();
  return (
    <View accessible accessibilityLabel={t.album.rank(rank, RANKS)} className="flex-row gap-1">
      {config.album.livesForRank.map((lives, index) => (
        <Picture key={lives} name="icon/cat" points={1} color={index < rank ? undefined : TONES.asleep.lip} />
      ))}
    </View>
  );
}
