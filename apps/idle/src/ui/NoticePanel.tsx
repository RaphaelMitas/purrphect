import { type Notice, useNotice } from "@/feel/notices";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { roleOf } from "./roles";

function wording(notice: Notice, t: Messages): { name: string; line: string } {
  if (notice.about === "reset") return t[notice.id].begun;
  if (notice.about === "form") return t.forms[notice.id];
  if (notice.about === "pair") return t.pairs[notice.id];
  return notice.about === "place" ? t.places[notice.id] : t.followers[notice.id];
}

export function NoticePanel() {
  const t = useT();
  const notice = useNotice();
  const role = useGame((state) => notice?.about === "follower" && `${roleOf(state, notice.id, t)}.`);
  if (!notice) return null;
  const { name, line } = wording(notice, t);
  return (
    <PixelPanel
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={[`${name}.`, line, role].filter(Boolean).join(" ")}
      className="px-3 pb-2.5 pt-1.5"
    >
      <PixelText className="text-level">{name}</PixelText>
      <BodyText className="text-sm leading-5">{line}</BodyText>
      {role && <BodyText className="font-nunito-bold text-sm leading-5">{role}</BodyText>}
    </PixelPanel>
  );
}
