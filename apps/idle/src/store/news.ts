import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { latestNews, type Topic } from "@/game/news";
import { session, useGame } from "./game";

const storedNews = (topic: Topic) =>
  storedState(`seen.${topic}`, (raw) => (raw === null ? null : String(JSON.parse(raw))));

const seen = {
  team: storedNews("team"),
  mimi: storedNews("mimi"),
  finds: storedNews("finds"),
  helpers: storedNews("helpers"),
} satisfies Record<Topic, unknown>;

export const markSeen = (topic: Topic) =>
  seen[topic].update((before) => latestNews[topic](session.read().state) ?? before);

export function useIsNew(topic: Topic) {
  const known = useStored(seen[topic]);
  return useGame((state) => {
    const news = latestNews[topic](state);
    return news !== null && news !== known;
  });
}
