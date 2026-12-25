import { Text } from "@purrphect/ui/text";
import type { PathId } from "@/game/config";
import { formatBig } from "@/game/format";
import { useT } from "@/i18n/language";
import { collect } from "@/play";
import { session, useAbsence, useTrouble } from "@/store/game";
import { PathChoices } from "./PathChoices";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}

export function OpenSheet({ choosing, onChoose }: { choosing: boolean; onChoose: (path?: PathId) => void }) {
  const t = useT();
  const trouble = useTrouble();
  const absence = useAbsence();

  if (trouble === "damaged") {
    return (
      <Sheet title={t.trouble.damaged.title} onClose={session.acceptFreshStart}>
        <Text>{t.trouble.damaged.line}</Text>
        <TextButton text={t.trouble.startAgain} style={{ height: 48 }} onPress={session.acceptFreshStart} />
      </Sheet>
    );
  }
  if (absence) {
    return (
      <Sheet title={t.away.title} onClose={collect}>
        <Text>{t.away.line(t.away.time(duration(absence.seconds)))}</Text>
        <Text className="font-nunito-bold">{t.away.brought(formatBig(absence.earned, t.locale))}</Text>
        <TextButton text={t.away.collect} style={{ height: 48 }} onPress={collect} />
      </Sheet>
    );
  }
  if (choosing) {
    return (
      <Sheet title={t.evolution.chooseTitle} onClose={() => onChoose()}>
        <PathChoices onChoose={onChoose} />
      </Sheet>
    );
  }
  return null;
}
