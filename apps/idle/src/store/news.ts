import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import type { GameState } from "@/game/state";
import { albumOpen, buysAlone } from "@/game/systems";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "@/game/view";
import { session, useGame } from "./game";

const tabsByUrgency = ["mimi", "finds"] as const;
type Topic = (typeof tabsByUrgency)[number] | "helpers";

const latest: Record<Topic, (state: GameState) => string | null> = {
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.stars}`;
    return canStartNextLife(state) ? `life after ${state.livesFinished}` : null;
  },
  finds: (state) => (albumOpen(state) ? `ranks ${albumRanks(state)}` : null),
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};

const storedNews = (topic: Topic) =>
  storedState(`seen.${topic}`, (raw) => (raw === null ? null : String(JSON.parse(raw))));

const seen = { mimi: storedNews("mimi"), finds: storedNews("finds"), helpers: storedNews("helpers") };

export const markSeen = (topic: Topic) => seen[topic].update((before) => latest[topic](session.read().state) ?? before);

export function useNews() {
  const known = { mimi: useStored(seen.mimi), finds: useStored(seen.finds) };
  return useGame(
    (state) =>
      tabsByUrgency.find((tab) => {
        const news = latest[tab](state);
        return news !== null && news !== known[tab];
      }) ?? null,
  );
}

export function useHelpersAreNew() {
  const known = useStored(seen.helpers);
  return useGame(buysAlone) && known === null;
}
