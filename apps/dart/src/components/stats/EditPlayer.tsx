import { Button } from "@purrphect/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@purrphect/ui/dialog";
import { Icon } from "@purrphect/ui/icon";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Pencil } from "lucide-react-native";
import { useState } from "react";
import { Alert } from "react-native";
import { ColorSwatches } from "@/components/ColorSwatches";
import {
  colorUses,
  deletePlayer,
  isRegular,
  PLAYER_COLORS,
  type Player,
  savesSettled,
  setPlayerColor,
} from "@/db/repo";
import { useT } from "@/i18n/LanguageProvider";
import { useStats } from "./StatsData";

export function EditPlayer({ player }: { player: Player }) {
  const db = useSQLiteContext();
  const t = useT();
  const { players, reload } = useStats();
  const [open, setOpen] = useState(false);
  if (!isRegular(player)) return null;

  const remove = () =>
    Alert.alert(t.card.deleteTitle(player.name), t.card.deleteBody, [
      { text: t.keep, style: "cancel" },
      {
        text: t.card.delete,
        style: "destructive",
        onPress: async () => {
          setOpen(false);
          await savesSettled();
          await deletePlayer(db, player.id);
          router.dismissTo("/");
        },
      },
    ]);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full"
        accessibilityLabel={t.stats.edit}
        onPress={() => setOpen(true)}
      >
        <Icon as={Pencil} className="size-5 text-foreground" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-80" closeLabel={t.close}>
          <DialogHeader>
            <DialogTitle className="font-nunito-black">{player.name}</DialogTitle>
          </DialogHeader>
          <ColorSwatches
            colors={PLAYER_COLORS}
            value={player.color}
            inUse={(color) =>
              colorUses(
                players.filter((p) => p.id !== player.id),
                color,
              ) > 0
            }
            onChange={(color) => setPlayerColor(db, player.id, color).then(reload, console.error)}
          />
          <Button variant="ghost" size="sm" onPress={remove}>
            <Text className="text-destructive-ink">{t.card.deletePlayer}</Text>
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
