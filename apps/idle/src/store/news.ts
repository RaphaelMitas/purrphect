import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { type FindsSide, showFindsSide, shownFindsSide, visitRoom } from "@/feel/findsSide";
import { type MimiSide, showMimiSide, shownMimiSide } from "@/feel/mimiSide";
import { shownTab, showTab, type Tab } from "@/feel/tab";
import type { FollowerId } from "@/game/config";
import { latestNews, type Topic } from "@/game/news";
import { session, useGame } from "./game";

const storedNews = (topic: Topic) =>
  storedState(`seen.${topic}`, (raw) => (raw === null ? null : String(JSON.parse(raw))));

const seen = {
  team: storedNews("team"),
  mimi: storedNews("mimi"),
  tricks: storedNews("tricks"),
  forms: storedNews("forms"),
  finds: storedNews("finds"),
  home: storedNews("home"),
  helpers: storedNews("helpers"),
} satisfies Record<Topic, unknown>;

export const markSeen = (topic: Topic) =>
  seen[topic].update((before) => latestNews[topic](session.read().state) ?? before);

const isNews = (news: string | null, known: string | null) => news !== null && news !== known;

export function useIsNew(topic: Topic) {
  const known = useStored(seen[topic]);
  return useGame((state) => isNews(latestNews[topic](state), known));
}

export const isNew = (topic: Topic) => isNews(latestNews[topic](session.read().state), seen[topic].read());

const TOPICS = { nextLife: "mimi", tricks: "tricks" } satisfies Record<MimiSide, Topic>;

const shownTopic = {
  team: () => "team",
  mimi: () => TOPICS[shownMimiSide()],
  finds: shownFindsSide,
} satisfies Record<Tab, () => Topic>;

const visit = {
  team: () => markSeen("team"),
  mimi: () => chooseMimiSide((["nextLife", "tricks"] as const).find((side) => isNew(TOPICS[side])) ?? shownMimiSide()),
  finds: () => chooseFindsSide((["home", "finds", "forms"] as const).find(isNew) ?? shownFindsSide()),
} satisfies Record<Tab, () => void>;

const leaveTab = () => markSeen(shownTopic[shownTab()]());

export function openTab(next: Tab) {
  leaveTab();
  visit[next]();
  visitRoom(null);
  showTab(next);
}

export function openRoom(id: FollowerId) {
  leaveTab();
  chooseFindsSide("home");
  visitRoom(id);
  showTab("finds");
}

export function openNextLife() {
  leaveTab();
  chooseMimiSide("nextLife");
  showTab("mimi");
}

export function chooseFindsSide(side: FindsSide) {
  showFindsSide(side);
  visitRoom(null);
  markSeen(side);
}

export function chooseMimiSide(side: MimiSide) {
  showMimiSide(side);
  markSeen(TOPICS[side]);
}
