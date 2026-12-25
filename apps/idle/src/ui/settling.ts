import { config } from "@/game/config";
import { secondsUntilNextLife } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import type { Condition } from "./ResetCard";

export function useSettling(): Condition[] {
  const t = useT();
  const seconds = useGame((state) => Math.ceil(secondsUntilNextLife(state)));
  if (seconds === 0) return [];
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return [{ name: "settling", text: t.reset.settling(time), part: 1 - seconds / config.nextLife.minSeconds }];
}
