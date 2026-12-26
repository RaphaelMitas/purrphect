import { big, gte } from "./big";
import { config, type FollowerId } from "./config";
import type { GameState } from "./state";

export function followerUnlocked({ forever }: GameState, id: FollowerId) {
  const { lives, place } = config.followers[id].needs;
  return forever.livesFinished >= lives && gte(forever.treatsEver, big(config.places[place]));
}
