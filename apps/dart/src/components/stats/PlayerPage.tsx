import { useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import type { Player } from "@/db/repo";
import { useT } from "@/i18n/LanguageProvider";
import { useStats } from "./StatsData";
import { StatsEmpty, StatsPage } from "./StatsPage";

export function PlayerPage({
  title,
  right,
  children,
}: {
  title: (name: string) => string;
  right?: (player: Player) => ReactNode;
  children: (player: Player) => ReactNode;
}) {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { players } = useStats();
  const player = players.find((p) => p.id === id);
  if (!player) {
    return (
      <StatsPage title={t.player}>
        <StatsEmpty>{t.card.gone}</StatsEmpty>
      </StatsPage>
    );
  }
  return (
    <StatsPage title={title(player.name)} right={right?.(player)}>
      {children(player)}
    </StatsPage>
  );
}
