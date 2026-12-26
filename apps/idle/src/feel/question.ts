import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId, TrickId } from "@/game/config";
import type { Find } from "@/game/parcels";
import type { Reset } from "@/scene/reset";

export type Question =
  | { about: "path" | "odds" | "favourite" }
  | { about: "find"; find: Find }
  | { about: "room"; room: FollowerId }
  | { about: "trick"; trick: TrickId }
  | { about: "reset"; kind: Reset };

const question = observable<Question | null>(null);

export const ask = question.write;

export const questionOpen = () => question.read() !== null;

export const useQuestion = () => useSyncExternalStore(question.subscribe, question.read);
