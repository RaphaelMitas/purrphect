import type { Rarity } from "@/game/config";

export const RARITY_TONES: Record<Rarity, { edge: string; fill: string }> = {
  common: { edge: "#A0654F", fill: "#F5D9AC" },
  rare: { edge: "#2F9C94", fill: "#BDF0D3" },
  epic: { edge: "#7A5FD0", fill: "#DDD1FF" },
  legendary: { edge: "#C77A1E", fill: "#FFE9A8" },
};
