import type { GameState } from "./state";
import { albumOpen, buysAlone } from "./systems";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "./view";

export type Topic = "team" | "mimi" | "finds" | "helpers";

export const latestNews: Record<Topic, (state: GameState) => string | null> = {
  team: ({ life, forever }) =>
    forever.livesFinished > 0 && life.form === "kitten" ? `life ${forever.livesFinished}` : null,
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.forever.livesFinished}`;
    return canStartNextLife(state) ? `life after ${state.forever.livesFinished}` : null;
  },
  finds: (state) => (albumOpen(state) ? `ranks ${albumRanks(state)}` : null),
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};
