import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId, FormId, PairId, PlaceId } from "@/game/config";
import type { Reset } from "@/scene/reset";

export type Notice =
  | { about: "follower"; id: FollowerId }
  | { about: "pair"; id: PairId }
  | { about: "form"; id: FormId }
  | { about: "place"; id: PlaceId }
  | { about: "parcel" }
  | { about: "tricks" }
  | { about: "reset"; id: Reset };

const SHOWN_MS = 5000;

const notice = observable<Notice | null>(null);
let leaving: ReturnType<typeof setTimeout> | undefined;

export function announce(next: Notice) {
  clearTimeout(leaving);
  notice.write(next);
  leaving = setTimeout(() => notice.write(null), SHOWN_MS);
}

export const noticeShown = () => notice.read() !== null;

export const useNotice = () => useSyncExternalStore(notice.subscribe, notice.read);
