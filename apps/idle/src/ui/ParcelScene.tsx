import { Modal } from "react-native";
import { useOpening } from "@/feel/opening";
import { followerIds } from "@/game/config";
import { currentPlace, isCosmic, works } from "@/game/view";
import { ParcelOpening } from "@/parcels/ParcelOpening";
import { finishOpening } from "@/play";
import { session } from "@/store/game";

export function ParcelScene() {
  const opening = useOpening();
  if (!opening) return null;
  const { state } = session.read();
  const { form } = state.life;
  return (
    <Modal statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={finishOpening}>
      <ParcelOpening
        {...opening}
        form={form}
        isCosmic={isCosmic(state, form)}
        place={currentPlace(state)}
        others={followerIds.filter((id) => works(state, id))}
        onDone={finishOpening}
      />
    </Modal>
  );
}
