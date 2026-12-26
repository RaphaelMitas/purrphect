import { useState } from "react";
import type { FindId } from "@/game/config";
import { allFinds, findProgress, isFullBesideHer } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { findPicture } from "@/parcels/artwork";
import { session, useGame } from "@/store/game";
import { FindPicture } from "./FindPicture";
import { TextButton } from "./TextButton";
import { WhoMakesRoom } from "./WhoMakesRoom";

function WhichFindMakesRoom({ onChoose, onClose }: { onChoose: (id: FindId) => void; onClose: () => void }) {
  const { finds } = useT();
  const { state } = session.read();
  const rows = allFinds
    .filter(({ id }) => state.forever.findsBesideHer.includes(id))
    .map((find) => ({
      id: find.id,
      name: finds[find.id][0],
      picture: (
        <FindPicture name={findPicture(find.id, findProgress(state, find).rank)} width={64} height={56} largest={1} />
      ),
    }));
  return <WhoMakesRoom rows={rows} onChoose={onChoose} onClose={onClose} />;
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
      {asks && <WhichFindMakesRoom onChoose={put} onClose={() => setAsks(false)} />}
    </>
  );
}
