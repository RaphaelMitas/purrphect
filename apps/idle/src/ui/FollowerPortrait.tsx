import { View } from "react-native";
import type { FollowerId } from "@/game/config";
import { buysAlone } from "@/game/systems";
import { useGame } from "@/store/game";
import { AutoTag } from "./AutoTag";
import { Picture } from "./Picture";
import { TONES } from "./tones";

export function FollowerPortrait({ id }: { id: FollowerId }) {
  const auto = useGame(buysAlone);
  return (
    <View>
      <View className="h-11 w-12 items-center justify-end overflow-hidden" style={{ backgroundColor: TONES.paper.lip }}>
        <Picture name={`follower/${id}/portrait`} />
      </View>
      {auto && <AutoTag style={{ position: "absolute", left: -4, top: -4 }} />}
    </View>
  );
}
