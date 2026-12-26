import { useNotice } from "@/feel/notices";
import { ask, type Question, useQuestion } from "@/feel/question";
import { useReveal } from "@/feel/reveal";
import { gte } from "@/game/big";
import type { PathId } from "@/game/config";
import { formatBig } from "@/game/format";
import { buysAlone } from "@/game/systems";
import { useT } from "@/i18n/language";
import { timeAway } from "@/i18n/timeAway";
import { collect, evolveMimi } from "@/play";
import { useMoment, useTidying } from "@/scene/scene";
import { session, useAbsence, useGame, useTrouble } from "@/store/game";
import { useIsNew } from "@/store/news";
import { FavouriteSheet } from "@/tricks/FavouriteSheet";
import { WhichMakesRoom } from "@/tricks/WhichMakesRoom";
import { BodyText } from "./BodyText";
import { FindSheet } from "./FindSheet";
import { HelpersSheet } from "./HelpersSheet";
import { OddsSheet } from "./OddsSheet";
import { PathSheet } from "./PathSheet";
import { ResetSheet } from "./ResetSheet";
import { RoomSheet } from "./RoomSheet";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

const close = () => ask(null);

function choose(path: PathId) {
  close();
  evolveMimi(path);
}

function Answer({ asked, onStartOver }: { asked: Question; onStartOver: () => void }) {
  switch (asked.about) {
    case "path":
      return <PathSheet onChoose={choose} onClose={close} />;
    case "odds":
      return <OddsSheet onClose={close} />;
    case "favourite":
      return <FavouriteSheet onClose={close} />;
    case "trick":
      return <WhichMakesRoom trick={asked.trick} onClose={close} />;
    case "room":
      return <RoomSheet id={asked.room} onClose={close} />;
    case "find":
      return <FindSheet find={asked.find} onClose={close} />;
    case "reset":
      return (
        <ResetSheet
          kind={asked.kind}
          onStart={() => {
            close();
            onStartOver();
          }}
          onClose={close}
        />
      );
  }
}

export function OpenSheet({ onStartOver }: { onStartOver: () => void }) {
  const t = useT();
  const asked = useQuestion();
  const trouble = useTrouble();
  const absence = useAbsence();
  const spentAlready = useGame(
    (state) => absence !== null && buysAlone(state) && !gte(state.life.treats, absence.earned),
  );
  const helpersAreNew = useIsNew("helpers");
  const moment = useMoment();
  const notice = useNotice();
  const tidying = useTidying();
  const reveal = useReveal();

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
  if (reveal) return null;
  if (absence && !moment) {
    return (
      <Sheet title={t.away.title} onClose={collect} actions={<TextButton text={t.away.collect} onPress={collect} />}>
        <BodyText>{t.away.line(timeAway(absence.seconds, t.away.units))}</BodyText>
        <BodyText className="font-nunito-bold">{t.away.brought(formatBig(absence.earned, t.locale))}</BodyText>
        {absence.byRaccoons.m > 0 && <BodyText>{t.away.byRaccoons(formatBig(absence.byRaccoons, t.locale))}</BodyText>}
        {spentAlready && <BodyText>{t.away.alreadySpent}</BodyText>}
      </Sheet>
    );
  }
  if (asked) return <Answer asked={asked} onStartOver={onStartOver} />;
  return helpersAreNew && !moment && !notice && !tidying ? <HelpersSheet /> : null;
}
