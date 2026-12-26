import { Modal, View } from "react-native";
import { type Reveal, useReveal } from "@/feel/reveal";
import { type FindId, followerIds } from "@/game/config";
import { isGreat } from "@/game/parcels";
import { parcelsToNextRoom } from "@/game/rooms";
import { currentPlace, isCosmic, works } from "@/game/view";
import { RoomOpening } from "@/home/RoomOpening";
import { useT } from "@/i18n/language";
import { findPicture } from "@/parcels/artwork";
import { findsInOrder } from "@/parcels/inOrder";
import { ParcelOpening } from "@/parcels/ParcelOpening";
import { finishReveal, finishRoom } from "@/play";
import { session, useGame } from "@/store/game";
import { BesideHerButton } from "./BesideHerButton";
import { FindPicture } from "./FindPicture";
import { PixelText } from "./PixelText";

function Offer({ id }: { id: FindId }) {
  const { collection } = useT();
  const isBesideHer = useGame((state) => state.forever.findsBesideHer.includes(id));
  return (
    <View className="flex-row items-center gap-2">
      <FindPicture name={findPicture(id, 1)} width={44} height={44} largest={1} />
      {isBesideHer ? (
        <PixelText className="shrink text-white">{collection.besideHer}</PixelText>
      ) : (
        <BesideHerButton id={id} />
      )}
    </View>
  );
}

function Parcels({ opened, broughtBy }: Extract<Reveal, { opened: unknown }>) {
  const { state } = session.read();
  const { form } = state.life;
  const newest = findsInOrder(opened)
    .filter(({ isNew, rarity }) => isNew && isGreat(rarity))
    .pop();
  return (
    <ParcelOpening
      opened={opened}
      broughtBy={broughtBy}
      form={form}
      isCosmic={isCosmic(state, form)}
      place={currentPlace(state)}
      others={followerIds.filter((id) => works(state, id))}
      offer={newest && <Offer id={newest.id} />}
      parcelsToNextRoom={parcelsToNextRoom(state)}
      onShown={session.revealSeen}
      onDone={finishReveal}
    />
  );
}

export function ParcelScene() {
  const reveal = useReveal();
  if (!reveal) return null;
  const finish = () => ("room" in reveal ? finishRoom(reveal.room) : finishReveal());
  return (
    <Modal statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={finish}>
      {"room" in reveal ? <RoomOpening key={reveal.room} id={reveal.room} onDone={finish} /> : <Parcels {...reveal} />}
    </Modal>
  );
}
