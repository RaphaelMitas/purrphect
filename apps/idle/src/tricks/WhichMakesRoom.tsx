import type { TrickId } from "@/game/config";
import { knownTricks } from "@/game/tricks";
import { useT } from "@/i18n/language";
import { session } from "@/store/game";
import { BodyText } from "@/ui/BodyText";
import { WhoMakesRoom } from "@/ui/WhoMakesRoom";
import { TrickPicture } from "./TrickPicture";

export function WhichMakesRoom({ trick, onClose }: { trick: TrickId; onClose: () => void }) {
  const { tricks } = useT();
  const worn = knownTricks(session.read().state.forever.worn);
  const replace = (leaving: TrickId) => {
    session.wearTricks(worn.map((other) => (other === leaving ? trick : other)));
    onClose();
  };
  const rows = worn.map((id) => ({ id, name: tricks.each[id].name, picture: <TrickPicture trick={id} size={48} /> }));
  return (
    <WhoMakesRoom rows={rows} onChoose={replace} onClose={onClose}>
      <BodyText>{tricks.onlySoMany(worn.length)}</BodyText>
    </WhoMakesRoom>
  );
}
