import { useSyncExternalStore } from "react";
import type { GameState } from "@/game/state";
import { albumOpen, buysAlone } from "@/game/systems";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "@/game/view";
import { observable } from "@/lib/observable";
import { disk } from "./disk";
import { session, useGame } from "./game";

const topicsByUrgency = ["mimi", "finds"] as const;
type Topic = (typeof topicsByUrgency)[number] | "cat" | "helpers";

const latest: Record<Topic, (state: GameState) => string | null> = {
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.stars}`;
    return canStartNextLife(state) ? `life after ${state.livesFinished}` : null;
  },
  finds: (state) => (albumOpen(state) ? `ranks ${albumRanks(state)}` : null),
  cat: () => null,
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};

const keyOf = (topic: Topic) => `seen.${topic}`;
const seenBefore = (topic: Topic) => disk.read(keyOf(topic));

const seen = observable<Record<Topic, string | null>>({
  mimi: seenBefore("mimi"),
  finds: seenBefore("finds"),
  cat: null,
  helpers: seenBefore("helpers"),
});

export function markSeen(topic: Topic) {
  const news = latest[topic](session.read().state);
  if (news === null || news === seen.read()[topic]) return;
  disk.write(keyOf(topic), news);
  seen.write({ ...seen.read(), [topic]: news });
}

const useSeen = () => useSyncExternalStore(seen.subscribe, seen.read);

export function useNews() {
  const known = useSeen();
  return useGame(
    (state) =>
      topicsByUrgency.find((topic) => {
        const news = latest[topic](state);
        return news !== null && news !== known[topic];
      }) ?? null,
  );
}

export function useHelpersAreNew() {
  const { helpers } = useSeen();
  return useGame(buysAlone) && helpers === null;
}
