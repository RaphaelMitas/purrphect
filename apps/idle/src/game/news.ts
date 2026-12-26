import { parcelsSeen } from "./parcels";
import { openRooms } from "./rooms";
import type { GameState } from "./state";
import { albumOpen, buysAlone } from "./systems";
import { canLearn, learnedCount } from "./tricks";
import { albumRanks, canStartNewUniverse, canStartNextLife } from "./view";

export type Topic = "team" | "mimi" | "tricks" | "forms" | "finds" | "home" | "helpers";

export const latestNews: Record<Topic, (state: GameState) => string | null> = {
  team: ({ life, forever }) =>
    forever.livesFinished > 0 && life.form === "kitten" ? `life ${forever.livesFinished}` : null,
  mimi: (state) => {
    if (canStartNewUniverse(state)) return `universe after ${state.forever.livesFinished}`;
    return canStartNextLife(state) ? `life after ${state.forever.livesFinished}` : null;
  },
  tricks: (state) => (canLearn(state) ? `trick ${learnedCount(state) + 1}` : null),
  forms: (state) => (albumOpen(state) ? `ranks ${albumRanks(state)}` : null),
  finds: (state) => (parcelsSeen(state) > 0 ? `parcels ${parcelsSeen(state)}` : null),
  home: (state) => {
    const open = openRooms(state).length;
    return open > 0 ? `rooms ${open}` : null;
  },
  helpers: (state) => (buysAlone(state) ? "learned" : null),
};
