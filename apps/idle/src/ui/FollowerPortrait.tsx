import { View } from "react-native";
import type { FollowerId } from "@/game/config";
import { buysAlone } from "@/game/systems";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { AutoTag } from "./AutoTag";
import { Picture } from "./Picture";
import { pairOf } from "./roles";
import { TONES } from "./tones";

export function FollowerPortrait({ id }: { id: FollowerId }) {
  const { pairs } = useT();
  const auto = useGame(buysAlone);
  const pair = useGame((state) => pairOf(state, id));
  return (
    <View>
      <View className="h-11 w-12 items-center justify-end overflow-hidden" style={{ backgroundColor: TONES.paper.lip }}>
        <Picture name={`follower/${id}/portrait`} />
      </View>
      {pair && (
        <View accessible accessibilityLabel={pairs[pair].name} className="absolute bottom-0.5 right-0.5">
          <Picture name="fx/heart" />
        </View>
      )}
      {auto && <AutoTag style={{ position: "absolute", left: -4, top: -4 }} />}
    </View>
  );
}
