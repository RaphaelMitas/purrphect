import type { Big } from "../big";
import type { FollowerId } from "../config";
import { type Forever, type GameState, type Life, newGame } from "../state";

export const change = (state: GameState, life: Partial<Life>, forever: Partial<Forever> = {}): GameState => ({
  life: { ...state.life, ...life },
  forever: { ...state.forever, ...forever },
});

export const gameWith = (life: Partial<Life>, forever: Partial<Forever> = {}) => change(newGame(0, 1), life, forever);

export const followers = (some: Partial<Record<FollowerId, number>>) => ({ ...newGame(0, 1).life.followers, ...some });

export const lifeWorth = (treats: Big, life: Partial<Life> = {}, forever: Partial<Forever> = {}) =>
  gameWith({ treats, treatsThisLife: treats, ...life }, { treatsThisUniverse: treats, treatsEver: treats, ...forever });
