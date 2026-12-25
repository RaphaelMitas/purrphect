import type { PathId } from "@/game/config";
import { formatBig } from "@/game/format";
import { useT } from "@/i18n/language";
import { timeAway } from "@/i18n/timeAway";
import { collect } from "@/play";
import { session, useAbsence, useTrouble } from "@/store/game";
import { BodyText } from "./BodyText";
import { PathSheet } from "./PathSheet";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

export function OpenSheet({ choosing, onChoose }: { choosing: boolean; onChoose: (path?: PathId) => void }) {
  const t = useT();
  const trouble = useTrouble();
  const absence = useAbsence();

  if (trouble === "damaged") {
    return (
      <Sheet
        title={t.trouble.damaged.title}
        onClose={session.acceptFreshStart}
        actions={<TextButton text={t.trouble.startAgain} onPress={session.acceptFreshStart} />}
      >
        <BodyText>{t.trouble.damaged.line}</BodyText>
      </Sheet>
    );
  }
  if (absence) {
    return (
      <Sheet title={t.away.title} onClose={collect} actions={<TextButton text={t.away.collect} onPress={collect} />}>
        <BodyText>{t.away.line(timeAway(absence.seconds, t.away.units))}</BodyText>
        <BodyText className="font-nunito-bold">{t.away.brought(formatBig(absence.earned, t.locale))}</BodyText>
      </Sheet>
    );
  }
  return choosing ? <PathSheet onChoose={onChoose} /> : null;
}
