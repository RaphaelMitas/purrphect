import { Button } from "@purrphect/ui/button";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useSQLiteContext } from "expo-sqlite";
import { Alert } from "react-native";
import {
  deleteCloudCopies,
  saveToCloudAgain,
  setCloudEnabled,
  useCloudChecking,
  useCloudState,
} from "@/cloud/cloudSaves";
import type { CloudState } from "@/cloud/cloudState";
import { OnOffRow } from "@/components/OnOffRow";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/LanguageProvider";
import { dayAndTime, decimal } from "@/lib/format";

const megabytes = (bytes: number) => Math.max(0.1, bytes / 1_000_000);

function statusText(t: Messages, state: CloudState, checking: boolean): string {
  if (!state.enabled) return t.cloud.off;
  if (checking) return t.cloud.checking;
  if (state.problem) return t.cloud.problems[state.problem];
  if (state.checkedAt === null) return t.cloud.waiting;
  return t.cloud.upToDate(dayAndTime(t, state.checkedAt), decimal(t, megabytes(state.bytes)));
}

export function CloudPanel() {
  const db = useSQLiteContext();
  const t = useT();
  const state = useCloudState();
  const checking = useCloudChecking();
  const needsConsent = state.enabled && (state.problem === "removed" || state.problem === "otherAccount");
  const hasCopies = state.bytes > 0 && state.problem !== "removed" && state.problem !== "otherAccount";

  const confirmDelete = () =>
    Alert.alert(t.cloud.deleteTitle, t.cloud.deleteBody, [
      { text: t.keep, style: "cancel" },
      {
        text: t.card.delete,
        style: "destructive",
        onPress: () => deleteCloudCopies().catch(() => Alert.alert(t.cloud.deleteFailed)),
      },
    ]);

  return (
    <Panel title={t.cloud.title}>
      <OnOffRow label={t.cloud.save} enabled={state.enabled} onChange={(enabled) => setCloudEnabled(db, enabled)} />
      <Text className="text-sm text-muted-foreground">{statusText(t, state, checking)}</Text>
      {needsConsent && (
        <Button variant="secondary" disabled={checking} onPress={() => saveToCloudAgain(db)}>
          <Text>{state.problem === "removed" ? t.cloud.saveAgain : t.cloud.useAccount}</Text>
        </Button>
      )}
      {hasCopies && (
        <Button variant="ghost" size="sm" disabled={checking} onPress={confirmDelete}>
          <Text className="text-destructive-ink">{t.cloud.delete}</Text>
        </Button>
      )}
    </Panel>
  );
}
