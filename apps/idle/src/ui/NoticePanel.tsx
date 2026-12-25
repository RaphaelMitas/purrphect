import { Text } from "@purrphect/ui/text";
import { type Notice, useNotice } from "@/feel/notices";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/language";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";

function wording(notice: Notice, t: Messages) {
  if (notice.about === "reset") return t[notice.id].begun;
  if (notice.about === "form") return t.forms[notice.id];
  return notice.about === "place" ? t.places[notice.id] : t.followers[notice.id];
}

export function NoticePanel() {
  const t = useT();
  const notice = useNotice();
  if (!notice) return null;
  const { name, line } = wording(notice, t);
  return (
    <PixelPanel
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={`${name}. ${line}`}
      className="flex-none px-3 pb-2.5 pt-1.5"
    >
      <PixelText className="text-level">{name}</PixelText>
      <Text className="text-sm leading-5">{line}</Text>
    </PixelPanel>
  );
}
