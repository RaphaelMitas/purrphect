import { Modal } from "react-native";
import { useReveal } from "@/feel/reveal";
import { type FindId, followerIds } from "@/game/config";
import { isGreat } from "@/game/parcels";
import { currentPlace, isCosmic, works } from "@/game/view";
import { useT } from "@/i18n/language";
import { findsInOrder } from "@/parcels/inOrder";
import { ParcelOpening } from "@/parcels/ParcelOpening";
import { finishReveal } from "@/play";
import { session, useGame } from "@/store/game";
import { BesideHerButton } from "./BesideHerButton";
import { PixelText } from "./PixelText";

function Offer({ id }: { id: FindId }) {
  const { collection } = useT();
  const isBesideHer = useGame((state) => state.forever.findsBesideHer.includes(id));
  if (!isBesideHer) return <BesideHerButton id={id} />;
  return <PixelText className="py-3 text-center text-white">{collection.besideHer}</PixelText>;
}

export function ParcelScene() {
  const reveal = useReveal();
  if (!reveal) return null;
  const { state } = session.read();
  const { form } = state.life;
  const newest = findsInOrder(reveal.opened)
    .filter(({ isNew, rarity }) => isNew && isGreat(rarity))
    .pop();
  return (
    <Modal statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={finishReveal}>
      <ParcelOpening
        {...reveal}
        form={form}
        isCosmic={isCosmic(state, form)}
        place={currentPlace(state)}
        others={followerIds.filter((id) => works(state, id))}
        offer={newest && <Offer id={newest.id} />}
        onShown={session.revealSeen}
        onDone={finishReveal}
      />
    </Modal>
  );
}
