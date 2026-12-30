import { EditPlayer } from "@/components/stats/EditPlayer";
import { PlayerDetail } from "@/components/stats/PlayerDetail";
import { PlayerPage } from "@/components/stats/PlayerPage";
import { useT } from "@/i18n/LanguageProvider";

export default function PlayerOverview() {
  const t = useT();
  return (
    <PlayerPage title={() => t.player} right={(player) => <EditPlayer player={player} />}>
      {(player) => <PlayerDetail player={player} />}
    </PlayerPage>
  );
}
