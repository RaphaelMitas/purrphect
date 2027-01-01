import { Button } from "@purrphect/ui/button";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import { View } from "react-native";
import { syncCloud } from "@/cloud/cloudSaves";
import { answerPersonQuestion, type PersonQuestion } from "@/db/copy";
import { useT } from "@/i18n/LanguageProvider";

export function SamePersonCard({ question }: { question: PersonQuestion }) {
  const db = useSQLiteContext();
  const t = useT();
  const [answering, setAnswering] = useState(false);
  const answer = (same: boolean) => {
    setAnswering(true);
    answerPersonQuestion(db, question, same)
      .then(() => syncCloud(db))
      .catch(console.error)
      .finally(() => setAnswering(false));
  };
  return (
    <Panel title={t.cloud.samePerson(question.name)}>
      <Text className="text-sm text-muted-foreground">{t.cloud.samePersonBody(question.name)}</Text>
      <View className="flex-row gap-2">
        <Button className="flex-1" disabled={answering} onPress={() => answer(true)}>
          <Text>{t.cloud.same}</Text>
        </Button>
        <Button className="flex-1" variant="secondary" disabled={answering} onPress={() => answer(false)}>
          <Text>{t.cloud.different}</Text>
        </Button>
      </View>
    </Panel>
  );
}
