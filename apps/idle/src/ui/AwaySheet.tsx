import { Text } from "@purrphect/ui/text";
import { formatBig } from "@/game/format";
import { useT } from "@/i18n/language";
import { collect } from "@/play";
import { useAbsence } from "@/store/game";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}

export function AwaySheet() {
  const t = useT();
  const absence = useAbsence();
  if (!absence) return null;
  return (
    <Sheet onClose={collect}>
      <PixelText big accessibilityRole="header">
        {t.away.title}
      </PixelText>
      <Text>{t.away.line(t.away.time(duration(absence.seconds)))}</Text>
      <Text className="font-nunito-bold">{t.away.brought(formatBig(absence.earned, t.locale))}</Text>
      <PixelButton
        label={t.away.collect}
        style={{ height: 48 }}
        className="items-center justify-center pb-1"
        onPress={collect}
      >
        <PixelText>{t.away.collect}</PixelText>
      </PixelButton>
    </Sheet>
  );
}
