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
import { type CloudState, lostItsCopy, problemOf } from "@/cloud/cloudState";
import { OnOffRow } from "@/components/OnOffRow";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/LanguageProvider";
import { confirmDestructive } from "@/lib/confirmDestructive";
import { dayAndTime, decimal } from "@/lib/format";

const megabytes = (bytes: number) => Math.max(0.1, bytes / 1_000_000);

function statusLines(t: Messages, state: CloudState, checking: boolean): string[] {
  if (!state.enabled) return state.bytes > 0 ? [t.cloud.off, t.cloud.offButKept] : [t.cloud.off];
  if (checking) return [t.cloud.checking];
  const problem = state.problem ? [t.cloud.problems[state.problem]] : [];
  if (lostItsCopy(state)) return problem;
  if (state.savedAt === null) return state.problem ? problem : [t.cloud.waiting];
  return [...problem, t.cloud.saved(dayAndTime(t, state.savedAt), decimal(t, megabytes(state.bytes)))];
}

export function CloudPanel() {
  const db = useSQLiteContext();
  const t = useT();
  const state = useCloudState();
  const checking = useCloudChecking();
  const lostCopy = lostItsCopy(state);

  const confirmDelete = () =>
    confirmDestructive(t, {
      title: t.cloud.deleteTitle,
      body: t.cloud.deleteBody,
      action: t.card.delete,
      onConfirm: () =>
        void deleteCloudCopies().catch((error: unknown) => {
          const needsAccount = ["signedOut", "otherAccount"].includes(problemOf(error));
          Alert.alert(t.cloud.deleteFailed, needsAccount ? t.cloud.deleteNeedsAccount : t.cloud.deleteLater);
        }),
    });

  return (
    <Panel title={t.cloud.title}>
      <OnOffRow label={t.cloud.save} enabled={state.enabled} onChange={(enabled) => setCloudEnabled(db, enabled)} />
      {statusLines(t, state, checking).map((line) => (
        <Text key={line} className="text-sm text-muted-foreground">
          {line}
        </Text>
      ))}
      {state.enabled && lostCopy && (
        <Button variant="secondary" disabled={checking} onPress={() => saveToCloudAgain(db)}>
          <Text>{state.problem === "removed" ? t.cloud.saveAgain : t.cloud.useAccount}</Text>
        </Button>
      )}
      {state.bytes > 0 && !(state.enabled && lostCopy) && (
        <Button variant="ghost" size="sm" disabled={checking} onPress={confirmDelete}>
          <Text className="text-destructive-ink">{t.cloud.delete}</Text>
        </Button>
      )}
    </Panel>
  );
}
