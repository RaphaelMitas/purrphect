import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { type FindsSide, showFindsSide, shownFindsSide } from "@/feel/findsSide";
import { type MimiSide, showMimiSide, shownMimiSide } from "@/feel/mimiSide";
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

export function visitFinds() {
  const side = (["home", "finds", "forms"] as const).find(isNew);
  if (side) showFindsSide(side);
  markSeen(shownFindsSide());
}

export function chooseFindsSide(side: FindsSide) {
  showFindsSide(side);
  markSeen(side);
}

const TOPICS = { nextLife: "mimi", tricks: "tricks" } satisfies Record<MimiSide, Topic>;

export const shownMimiTopic = () => TOPICS[shownMimiSide()];

export function chooseMimiSide(side: MimiSide) {
  showMimiSide(side);
  markSeen(TOPICS[side]);
}

export const visitMimi = () =>
  chooseMimiSide((["nextLife", "tricks"] as const).find((side) => isNew(TOPICS[side])) ?? shownMimiSide());
