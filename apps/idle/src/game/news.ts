import type { GameState } from "./state";
import { albumOpen, buysAlone } from "./systems";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "./view";

export type Topic = "team" | "mimi" | "finds" | "helpers";

export const latestNews: Record<Topic, (state: GameState) => string | null> = {
  team: ({ livesFinished, form }) => (livesFinished > 0 && form === "kitten" ? `life ${livesFinished}` : null),
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.livesFinished}`;
    return canStartNextLife(state) ? `life after ${state.livesFinished}` : null;
  },
  finds: (state) => (albumOpen(state) ? `ranks ${albumRanks(state)}` : null),
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};
