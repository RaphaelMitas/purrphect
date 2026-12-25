import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { Reset } from "@/scene/reset";

export type Question = "path" | Reset;

const question = observable<Question | null>(null);

export const ask = question.write;

export const questionOpen = () => question.read() !== null;

export const useQuestion = () => useSyncExternalStore(question.subscribe, question.read);
