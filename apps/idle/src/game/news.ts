import { parcelsSeen } from "./parcels";
import type { GameState } from "./state";
import { albumOpen, buysAlone } from "./systems";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "./view";

export type Topic = "team" | "mimi" | "forms" | "finds" | "helpers";

export const latestNews: Record<Topic, (state: GameState) => string | null> = {
  team: ({ life, forever }) =>
    forever.livesFinished > 0 && life.form === "kitten" ? `life ${forever.livesFinished}` : null,
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.forever.livesFinished}`;
    return canStartNextLife(state) ? `life after ${state.forever.livesFinished}` : null;
  },
  forms: (state) => (albumOpen(state) ? `ranks ${albumRanks(state)}` : null),
  finds: (state) => (parcelsSeen(state) > 0 ? `parcels ${parcelsSeen(state)}` : null),
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};
