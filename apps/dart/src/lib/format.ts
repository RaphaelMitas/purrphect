import type { Player, Setup } from "@/db/repo";
import type { RingRule, Rules } from "@/game/rules";
import type { Messages } from "@/i18n/en";

export const DAY = 24 * 60 * 60 * 1000;
const dayIndex = (at: number) => Math.floor((at - new Date(at).getTimezoneOffset() * 60 * 1000) / DAY);

export function rulesSummary(t: Messages, rules: Rules): string {
  const parts = [String(rules.start)];
  if (rules.in !== "straight") parts.push(t.rules.in[rules.in]);
  parts.push(t.rules.out[rules.out], t.rules.firstTo(rules.firstTo));
  if (rules.finish === "places") parts.push(t.rules.places);
  if (rules.randomOrder) parts.push(t.rules.randomOrder);
  if (rules.maxRounds !== null) parts.push(t.rules.maxRounds(rules.maxRounds));
  return parts.join(" · ");
}

export const legName = (t: Messages, start: number, out: RingRule) =>
  out === "double" ? String(start) : `${start}, ${t.rules.out[out]}`;

export function setupName(setup: Setup, players: Map<string, Player>): string {
  if (setup.name) return setup.name;
  const names = setup.playerIds.map((id) => players.get(id)?.name ?? "?");
  return names.length <= 3 ? names.join(", ") : `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
}

export function relativeDay(t: Messages, at: number, now = Date.now()): string {
  const days = dayIndex(now) - dayIndex(at);
  if (days <= 0) return t.today;
  if (days === 1) return t.yesterday;
  if (days < 7) return new Date(at).toLocaleDateString(t.locale, { weekday: "short" });
  return shortDate(t, at);
}

export function dayAndTime(t: Messages, at: number): string {
  const time = new Date(at).toLocaleTimeString(t.locale, { hour: "numeric", minute: "2-digit" });
  return `${relativeDay(t, at)} ${time}`;
}

export const shortDate = (t: Messages, at: number) =>
  new Date(at).toLocaleDateString(t.locale, { day: "numeric", month: "short" });

export const longDate = (t: Messages, at: number) =>
  new Date(at).toLocaleDateString(t.locale, { weekday: "long", day: "numeric", month: "long" });

export function month(t: Messages, at: number, now = Date.now()): string {
  const date = new Date(at);
  const thisYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString(t.locale, { month: "long", year: thisYear ? undefined : "numeric" });
}

export function percent(t: Messages, rate: number): string {
  return rate.toLocaleString(t.locale, { style: "percent", maximumFractionDigits: 0 });
}

export function decimal(t: Messages, value: number): string {
  return value.toLocaleString(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export const whole = (value: number | null) => (value === null ? "–" : String(Math.round(value)));
