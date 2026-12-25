import { useNotice } from "@/feel/notices";
import type { PathId } from "@/game/config";
import { formatBig } from "@/game/format";
import { useT } from "@/i18n/language";
import { timeAway } from "@/i18n/timeAway";
import { collect } from "@/play";
import type { Reset } from "@/scene/reset";
import { useMoment } from "@/scene/scene";
import { session, useAbsence, useTrouble } from "@/store/game";
import { useIsNew } from "@/store/news";
import { BodyText } from "./BodyText";
import { HelpersSheet } from "./HelpersSheet";
import { PathSheet } from "./PathSheet";
import { ResetSheet } from "./ResetSheet";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

export type Question = "path" | Reset;

export function OpenSheet({
  asked,
  onChoose,
  onStartOver,
  onClose,
}: {
  asked: Question | null;
  onChoose: (path: PathId) => void;
  onStartOver: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const trouble = useTrouble();
  const absence = useAbsence();
  const helpersAreNew = useIsNew("helpers");
  const moment = useMoment();
  const notice = useNotice();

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
  if (absence && !moment) {
    return (
      <Sheet title={t.away.title} onClose={collect} actions={<TextButton text={t.away.collect} onPress={collect} />}>
        <BodyText>{t.away.line(timeAway(absence.seconds, t.away.units))}</BodyText>
        <BodyText className="font-nunito-bold">{t.away.brought(formatBig(absence.earned, t.locale))}</BodyText>
        {absence.byRaccoons.m > 0 && <BodyText>{t.away.byRaccoons(formatBig(absence.byRaccoons, t.locale))}</BodyText>}
      </Sheet>
    );
  }
  if (asked === "path") return <PathSheet onChoose={onChoose} onClose={onClose} />;
  if (asked) return <ResetSheet kind={asked} onStart={onStartOver} onClose={onClose} />;
  return helpersAreNew && !moment && !notice ? <HelpersSheet /> : null;
}
