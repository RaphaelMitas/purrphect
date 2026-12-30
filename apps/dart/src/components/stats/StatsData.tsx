import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { byId, isRegular, type loadPlayersAndMatches, type Player, playerColor } from "@/db/repo";
import { type Evening, eveningsOf, groupEvenings } from "@/game/stats";
import { useT } from "@/i18n/LanguageProvider";

interface StatsData {
  evenings: Evening[];
  players: Player[];
  crew: Player[];
  player: (id: string) => Player;
  reload: () => void;
  wide: boolean;
  columns: boolean;
}

interface Highlight {
  highlighted: string | null;
  setHighlighted: (playerId: string | null) => void;
}

const StatsContext = createContext<StatsData | null>(null);
const HighlightContext = createContext<Highlight>({ highlighted: null, setHighlighted: () => {} });

export function StatsProvider({
  data,
  reload,
  wide,
  columns,
  children,
}: {
  data: Awaited<ReturnType<typeof loadPlayersAndMatches>>;
  reload: () => void;
  wide: boolean;
  columns: boolean;
  children: ReactNode;
}) {
  const t = useT();
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const evenings = useMemo(() => groupEvenings(data.matches), [data.matches]);
  const stats = useMemo(() => {
    const known = byId(data.players);
    return {
      evenings,
      players: data.players,
      crew: data.players.filter((p) => isRegular(p) && eveningsOf(evenings, p.id).length > 0),
      player: (id: string): Player =>
        known.get(id) ?? { id, name: t.player, color: playerColor(0), guest: true, deleted: true },
      reload,
      wide,
      columns,
    };
  }, [data.players, evenings, t.player, reload, wide, columns]);
  const highlight = useMemo(() => ({ highlighted, setHighlighted }), [highlighted]);
  return (
    <StatsContext.Provider value={stats}>
      <HighlightContext.Provider value={highlight}>{children}</HighlightContext.Provider>
    </StatsContext.Provider>
  );
}

export function useStats(): StatsData {
  const stats = useContext(StatsContext);
  if (!stats) throw new Error("useStats needs a StatsProvider");
  return stats;
}

export const useHighlight = () => useContext(HighlightContext);
