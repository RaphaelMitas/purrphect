import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { type FindsSide, showFindsSide, shownFindsSide, visitRoom } from "@/feel/findsSide";
import { shownTab, showTab, type Tab } from "@/feel/tab";
import type { FollowerId } from "@/game/config";
import { latestNews, type Topic } from "@/game/news";
import { session, useGame } from "./game";

const storedNews = (topic: Topic) =>
  storedState(`seen.${topic}`, (raw) => (raw === null ? null : String(JSON.parse(raw))));

const seen = {
  team: storedNews("team"),
  mimi: storedNews("mimi"),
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

const isNew = (topic: Topic) => isNews(latestNews[topic](session.read().state), seen[topic].read());

function visitFinds() {
  const side = (["home", "finds", "forms"] as const).find(isNew);
  if (side) showFindsSide(side);
  markSeen(shownFindsSide());
}

function leaveTab() {
  const tab = shownTab();
  markSeen(tab === "finds" ? shownFindsSide() : tab);
}

export function openRoom(id: FollowerId) {
  leaveTab();
  chooseFindsSide("home");
  visitRoom(id);
  showTab("finds");
}

export function openTab(next: Tab) {
  leaveTab();
  if (next === "finds") visitFinds();
  else markSeen(next);
  visitRoom(null);
  showTab(next);
}

export function chooseFindsSide(side: FindsSide) {
  showFindsSide(side);
  visitRoom(null);
  markSeen(side);
}
