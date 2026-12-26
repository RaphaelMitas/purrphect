import type { PathId } from "@/game/config";
import { formatPercent, formatShare } from "@/game/format";
import type { GameState } from "@/game/state";
import { awayMultiplier, demandDiscount, petStrength, zoomiesMultiplier } from "@/game/view";
import type { Messages } from "@/i18n/en";

export const whatPathGives = (state: GameState, path: PathId, t: Messages) =>
  t.evolution.effects[path]({
    away: formatPercent(awayMultiplier(state, "cosy") / awayMultiplier(state) - 1, t.locale),
    pets: formatShare(petStrength(state, "wild") / petStrength(state), t.locale),
    usualZoomies: zoomiesMultiplier(state),
    zoomies: zoomiesMultiplier(state, "wild"),
    cheaper: formatPercent(1 - demandDiscount(state) / demandDiscount(state, "mystic"), t.locale),
  });
