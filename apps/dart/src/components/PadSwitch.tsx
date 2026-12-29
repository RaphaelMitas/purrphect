import { Button } from "@purrphect/ui/button";
import { Icon } from "@purrphect/ui/icon";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { LayoutGrid, Target } from "lucide-react-native";
import type { InputMode } from "@/db/repo";
import { useT } from "@/i18n/LanguageProvider";

const ICON = { board: Target, tiles: LayoutGrid };

export function PadSwitch({ to, onPress, className }: { to: InputMode; onPress: () => void; className?: string }) {
  const t = useT();
  return (
    <Button variant="ghost" className={cn("h-12 rounded-2xl bg-muted sm:h-12", className)} onPress={onPress}>
      <Icon as={ICON[to]} size={18} />
      <Text className="text-base">{t.match[to]}</Text>
    </Button>
  );
}
