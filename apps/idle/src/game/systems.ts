import { big, fromLog10, gte } from "./big";
import { config } from "./config";
import { parcelsSeen } from "./parcels";
import type { GameState } from "./state";
import { canStartNextLife, evolutionGoal, formsFound } from "./view";

const SHARE_OF_PRICE_THAT_OPENS_DEMANDS = 0.025;
const DIGITS_BEFORE_THE_FIRST_STAR = 2;

export const demandsOpen = (state: GameState) =>
  gte(state.forever.treatsEver, big(config.demand.cost * SHARE_OF_PRICE_THAT_OPENS_DEMANDS));

export const albumOpen = (state: GameState) => formsFound(state) > 1;

export const findsOpen = (state: GameState) => albumOpen(state) || parcelsSeen(state) > 0;

export const nextLifeOpen = (state: GameState) =>
  state.forever.livesFinished > 0 || evolutionGoal(state) === null || canStartNextLife(state);

export const tabsOpen = (state: GameState) => findsOpen(state) || nextLifeOpen(state);

export const tricksOpen = (state: GameState) => state.forever.livesFinished >= config.tricks.opensAfterLives;

export const newUniverseOpen = (state: GameState) =>
  state.forever.stars > 0 ||
  (state.forever.livesFinished > 0 &&
    gte(state.forever.treatsThisUniverse, fromLog10(config.universe.firstStarDigits - DIGITS_BEFORE_THE_FIRST_STAR)));

export const buysAlone = (state: GameState) => state.forever.livesFinished >= config.autoBuy.lives;
