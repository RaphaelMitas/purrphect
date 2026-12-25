import { fromLog10, gte } from "./big";
import { config } from "./config";
import type { GameState } from "./state";
import { canStartNextLife } from "./view";

export const albumOpen = (state: GameState) =>
  Object.entries(state.livesAsForm).some(([form, lives]) => form !== "kitten" && lives > 0);

export const nextLifeOpen = (state: GameState) => state.livesFinished > 0 || canStartNextLife(state);

export const tabsOpen = (state: GameState) => albumOpen(state) || nextLifeOpen(state);

export const newUniverseOpen = (state: GameState) =>
  state.stars > 0 ||
  (state.livesFinished > 0 && gte(state.treatsThisUniverse, fromLog10(config.universe.firstStarDigits)));

export const buysAlone = (state: GameState) => state.livesFinished >= config.autoBuy.lives;
