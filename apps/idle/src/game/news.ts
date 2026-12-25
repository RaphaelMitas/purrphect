import { parcelsSeen } from "./parcels";
import type { GameState } from "./state";
import { buysAlone, findsOpen } from "./systems";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "./view";

export type Topic = "team" | "mimi" | "finds" | "helpers";

export const latestNews: Record<Topic, (state: GameState) => string | null> = {
  team: ({ life, forever }) =>
    forever.livesFinished > 0 && life.form === "kitten" ? `life ${forever.livesFinished}` : null,
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.forever.livesFinished}`;
    return canStartNextLife(state) ? `life after ${state.forever.livesFinished}` : null;
  },
  finds: (state) => (findsOpen(state) ? `ranks ${albumRanks(state)} parcels ${parcelsSeen(state)}` : null),
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};
