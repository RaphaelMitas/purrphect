import { useT } from "@/i18n/language";
import { startOver } from "@/play";
import type { Reset } from "@/scene/reset";
import { useMoment } from "@/scene/scene";
import { TricksOfNextLife } from "@/tricks/TricksOfNextLife";
import { BodyText } from "./BodyText";
import { Sheet } from "./Sheet";
import { StaysAndGoes } from "./StaysAndGoes";
import { TextButton } from "./TextButton";
import { useAfterOpening } from "./useAfterOpening";

export function ResetSheet({ kind, onStart, onClose }: { kind: Reset; onStart: () => void; onClose: () => void }) {
  const t = useT();
  const busy = useMoment() !== null;
  const afterOpening = useAfterOpening();
  return (
    <Sheet
      title={t[kind].title}
      closesOutside
      onClose={onClose}
      actions={
        <>
          <TextButton
            text={busy ? t.evolution.busy : t.reset.yes}
            tone="butter"
            disabled={busy}
            onPress={afterOpening(() => {
              onStart();
              startOver(kind);
            })}
          />
          <TextButton text={t.reset.notYet} tone="paper" onPress={afterOpening(onClose)} />
        </>
      }
    >
      <BodyText>{t.reset.sure}</BodyText>
      <TricksOfNextLife />
      <StaysAndGoes kind={kind} />
    </Sheet>
  );
}
