import { Icon } from "@purrphect/ui/icon";
import { Text } from "@purrphect/ui/text";
import { Link } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Pressable } from "react-native";
import { useCloudState } from "@/cloud/cloudSaves";
import type { CloudProblem } from "@/cloud/cloudState";
import { useT } from "@/i18n/LanguageProvider";

const NEEDS_THE_PLAYER: readonly CloudProblem[] = ["full", "updateFirst", "removed", "otherAccount"];

export function CloudNotice() {
  const t = useT();
  const { enabled, problem } = useCloudState();
  if (!enabled || problem === null || !NEEDS_THE_PLAYER.includes(problem)) return null;
  return (
    <Link href="/settings" asChild>
      <Pressable
        accessibilityRole="button"
        className="flex-row items-center gap-3 rounded-2xl bg-card px-4 py-3 active:opacity-70"
      >
        <Text className="flex-1 text-sm text-muted-foreground">{t.cloud.problems[problem]}</Text>
        <Icon as={ChevronRight} className="size-4 text-muted-foreground" />
      </Pressable>
    </Link>
  );
}
