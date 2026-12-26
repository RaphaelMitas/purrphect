import { Modal } from "react-native";
import { useReveal } from "@/feel/reveal";
import { followerIds } from "@/game/config";
import { currentPlace, isCosmic, works } from "@/game/view";
import { ParcelOpening } from "@/parcels/ParcelOpening";
import { finishReveal } from "@/play";
import { session } from "@/store/game";

export function ParcelScene() {
  const reveal = useReveal();
  if (!reveal) return null;
  const { state } = session.read();
  const { form } = state.life;
  return (
    <Modal statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={finishReveal}>
      <ParcelOpening
        {...reveal}
        form={form}
        isCosmic={isCosmic(state, form)}
        place={currentPlace(state)}
        others={followerIds.filter((id) => works(state, id))}
        onDone={finishReveal}
      />
    </Modal>
  );
}
