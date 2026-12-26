import { useState } from "react";
import { View } from "react-native";
import type { FindId } from "@/game/config";
import { allFinds, type Find, findProgress, isFullBesideHer } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { findPicture } from "@/parcels/artwork";
import { session, useGame } from "@/store/game";
import { FindPicture } from "./FindPicture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

function Neighbour({ find, onChoose }: { find: Find; onChoose: () => void }) {
  const t = useT();
  const rank = useGame((state) => findProgress(state, find).rank);
  const [name] = t.finds[find.id];
  return (
    <PixelButton label={name} tone="paper" className="flex-row items-center gap-3 px-3 pb-2 pt-1" onPress={onChoose}>
      <FindPicture name={findPicture(find.id, rank)} width={64} height={56} largest={1} />
      <PixelText className="flex-1">{name}</PixelText>
    </PixelButton>
  );
}

function WhoMakesRoom({ onChoose, onClose }: { onChoose: (id: FindId) => void; onClose: () => void }) {
  const { collection } = useT();
  const beside = session.read().state.forever.findsBesideHer;
  return (
    <Sheet
      title={collection.whoMakesRoom}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={collection.nobody} tone="paper" onPress={onClose} />}
    >
      <View className="gap-2">
        {allFinds
          .filter(({ id }) => beside.includes(id))
          .map((find) => (
            <Neighbour key={find.id} find={find} onChoose={() => onChoose(find.id)} />
          ))}
      </View>
    </Sheet>
  );
}

export function BesideHerButton({ id, onPlaced }: { id: FindId; onPlaced?: () => void }) {
  const { collection, finds } = useT();
  const [name] = finds[id];
  const isFull = useGame(isFullBesideHer);
  const [asks, setAsks] = useState(false);
  const put = (insteadOf?: FindId) => {
    session.putBesideHer(id, insteadOf);
    setAsks(false);
    onPlaced?.();
  };
  return (
    <>
      <TextButton
        text={collection.putBesideHer}
        label={`${name}. ${collection.putBesideHer}`}
        onPress={() => (isFull ? setAsks(true) : put())}
      />
      {asks && <WhoMakesRoom onChoose={put} onClose={() => setAsks(false)} />}
    </>
  );
}
