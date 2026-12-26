import type { FormId, Rarity } from "@/game/config";
import { atlasFrom } from "@/scene/atlas";
import data from "../../assets/parcels/atlas.json";

const atlas = atlasFrom(data);

export const { frameNamed, clipLength, frameOnce, frameAt } = atlas;

export const climbMs = (form: FormId) => atlas.timesOf(`cat/${form}/climb`);

export const HIGHEST_RANK = 4;

const pictureOfRank = (name: string, rank: number) => {
  if (rank === HIGHEST_RANK) return `${name}/gilded`;
  return atlas.hasFrame(`${name}/${rank}`) ? `${name}/${rank}` : name;
};

export function cardFront(rarity: Rarity, rank: number): string {
  "worklet";
  return rank === HIGHEST_RANK ? `card/front/${rarity}/gilded` : `card/front/${rarity}`;
}

export const findPicture = (id: string, rank: number) => pictureOfRank(`find/${id}`, Math.max(1, rank));

export const standPicture = (id: string, rank: number) => pictureOfRank(`stand/${id}`, Math.max(1, rank));
