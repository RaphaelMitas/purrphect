import { AppHeader } from "@purrphect/ui/app-header";
import { Button } from "@purrphect/ui/button";
import { Cat } from "@purrphect/ui/cat";
import { useWide } from "@purrphect/ui/hooks/use-wide";
import { Icon } from "@purrphect/ui/icon";
import { cn } from "@purrphect/ui/lib/utils";
import { NameDialog } from "@purrphect/ui/name-dialog";
import { Panel } from "@purrphect/ui/panel";
import { RankRow } from "@purrphect/ui/rank-row";
import { Segmented } from "@purrphect/ui/segmented";
import { Text } from "@purrphect/ui/text";
import { router, useLocalSearchParams } from "expo-router";
import { type SQLiteDatabase, useSQLiteContext } from "expo-sqlite";
import { ChevronDown, ChevronUp, Plus, Shuffle, X } from "lucide-react-native";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ColorSwatches } from "@/components/ColorSwatches";
import {
  addGuest,
  addPlayer,
  byId,
  colorUses,
  createMatch,
  isRegular,
  leastUsedColor,
  listPlayers,
  listSetups,
  PLAYER_COLORS,
  type Player,
} from "@/db/repo";
import { DEFAULT_RULES, type FinishMode, type RingRule, type Rules } from "@/game/rules";
import { useFocusData } from "@/hooks/useFocusData";
import { useT } from "@/i18n/LanguageProvider";
import { shuffled } from "@/lib/shuffle";

const START_OPTIONS = ["301", "501", "701", "custom"] as const;
const RING_OPTIONS = [
  { value: "double", label: "Double" },
  { value: "master", label: "Master" },
  { value: "straight", label: "Straight" },
] as const;
const LEG_OPTIONS = ["1", "3", "5", "custom"] as const;
const NO_LIMIT = "∞";
const ROUND_OPTIONS = [NO_LIMIT, "10", "15", "20", "custom"] as const;

type StartOption = (typeof START_OPTIONS)[number];
type LegOption = (typeof LEG_OPTIONS)[number];
type RoundOption = (typeof ROUND_OPTIONS)[number];

const MAX_PLAYERS = 12;

function pick<T extends string>(options: readonly T[], value: number | string, fallback: T): [T, string] {
  const found = options.find((o) => o === String(value));
  return found ? [found, ""] : [fallback, String(value)];
}

const isCount = (n: number) => Number.isInteger(n) && n >= 1 && n <= 99;

function withCustom<T extends string>(options: readonly T[], custom: string) {
  return options.map((value) => ({ value, label: value === "custom" ? custom : value }));
}

async function loadLobby(db: SQLiteDatabase) {
  const [players, setups] = await Promise.all([listPlayers(db), listSetups(db)]);
  return { players, setups };
}

function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1.5">
      <Text className="font-nunito-bold text-xs text-muted-foreground">{label}</Text>
      <View className="flex-row">{children}</View>
    </View>
  );
}

export default function Lobby() {
  const db = useSQLiteContext();
  const wide = useWide();
  const t = useT();
  const { setup: setupId } = useLocalSearchParams<{ setup?: string }>();
  const [data, reload] = useFocusData(loadLobby);
  const [picked, setPicked] = useState<string[]>([]);
  const [start, setStart] = useState<StartOption>("501");
  const [startCustom, setStartCustom] = useState("");
  const [inRule, setInRule] = useState<RingRule>(DEFAULT_RULES.in);
  const [out, setOut] = useState<RingRule>(DEFAULT_RULES.out);
  const [legs, setLegs] = useState<LegOption>("3");
  const [legsCustom, setLegsCustom] = useState("");
  const [finish, setFinish] = useState<FinishMode>(DEFAULT_RULES.finish);
  const [randomOrder, setRandomOrder] = useState(DEFAULT_RULES.randomOrder);
  const [rounds, setRounds] = useState<RoundOption>(NO_LIMIT);
  const [roundsCustom, setRoundsCustom] = useState("");
  const [adding, setAdding] = useState(false);
  const [newColor, setNewColor] = useState("");
  const [preloaded, setPreloaded] = useState(false);
  const [starting, setStarting] = useState(false);
  const [addingGuest, setAddingGuest] = useState(false);

  const players = useMemo(() => byId(data?.players ?? []), [data?.players]);
  const withoutGone = (ids: string[]) => ids.filter((id) => !players.get(id)?.deleted);
  const selected = withoutGone(picked);
  const changeSelected = (change: (ids: string[]) => string[]) => setPicked((cur) => change(withoutGone(cur)));

  useEffect(() => {
    if (preloaded || !data) return;
    setPreloaded(true);
    const setup = data.setups.find((s) => s.id === setupId);
    if (!setup) return;
    const [s, sc] = pick(START_OPTIONS, setup.rules.start, "custom");
    const [l, lc] = pick(LEG_OPTIONS, setup.rules.firstTo, "custom");
    const [r, rc] = pick(ROUND_OPTIONS, setup.rules.maxRounds ?? NO_LIMIT, "custom");
    setPicked(setup.playerIds.filter((id) => players.has(id)));
    setStart(s);
    setStartCustom(sc);
    setInRule(setup.rules.in);
    setOut(setup.rules.out);
    setLegs(l);
    setLegsCustom(lc);
    setFinish(setup.rules.finish);
    setRandomOrder(setup.rules.randomOrder);
    setRounds(r);
    setRoundsCustom(rc);
  }, [data, preloaded, setupId, players]);

  const startValue = start === "custom" ? Number(startCustom) : Number(start);
  const legsValue = legs === "custom" ? Number(legsCustom) : Number(legs);
  const maxRounds = rounds === NO_LIMIT ? null : Number(rounds === "custom" ? roundsCustom : rounds);
  const minStart = inRule === "straight" ? 2 : 4;
  const startValid = Number.isInteger(startValue) && startValue >= minStart && startValue <= 9999;
  const legsValid = isCount(legsValue);
  const roundsValid = maxRounds === null || isCount(maxRounds);
  const canStart = selected.length > 0 && startValid && legsValid && roundsValid;

  const toggle = (id: string) =>
    changeSelected((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX_PLAYERS ? [...cur, id] : cur,
    );
  const move = (index: number, by: -1 | 1) =>
    changeSelected((cur) => {
      const next = [...cur];
      const [item] = next.splice(index, 1);
      if (item) next.splice(index + by, 0, item);
      return next;
    });
  const shuffle = () => changeSelected((cur) => shuffled(cur));

  const openAdd = () => {
    setNewColor(leastUsedColor(data?.players ?? []));
    setAdding(true);
  };
  const added = (player: Player) => {
    reload();
    toggle(player.id);
  };

  const begin = async () => {
    if (!canStart || starting) return;
    setStarting(true);
    try {
      const rules: Rules = {
        start: startValue,
        in: inRule,
        out,
        firstTo: legsValue,
        finish,
        randomOrder,
        maxRounds,
      };
      router.replace(`/match/${await createMatch(db, rules, selected)}`);
    } catch (error) {
      console.error(error);
      setStarting(false);
    }
  };
  const full = selected.length >= MAX_PLAYERS;

  const roster = (data?.players ?? []).filter((p) => isRegular(p) || (!p.deleted && selected.includes(p.id)));

  const who = (
    <Panel title={t.lobby.whoIsPlaying} hint={`${selected.length} / ${MAX_PLAYERS}`}>
      <View className="flex-row flex-wrap gap-2">
        {roster.map((p) => {
          const index = selected.indexOf(p.id);
          return (
            <Pressable
              key={p.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: index >= 0 }}
              onPress={() => toggle(p.id)}
              className={cn(
                "w-20 items-center gap-1 rounded-2xl border-[3px] p-2",
                index >= 0 ? "bg-card" : "border-transparent bg-background",
              )}
              style={index >= 0 ? { borderColor: p.color } : undefined}
            >
              <View style={{ opacity: index >= 0 ? 1 : 0.45 }}>
                <Cat size={36} color={p.color} />
              </View>
              <Text className="font-nunito-bold text-xs" numberOfLines={1}>
                {p.name}
              </Text>
              {index >= 0 && (
                <View
                  className="absolute right-1 top-1 h-5 w-5 items-center justify-center rounded-full"
                  style={{ backgroundColor: p.color }}
                >
                  <Text className="font-nunito-black text-[10px] text-white">{index + 1}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
        {[
          { label: t.player, a11y: t.lobby.addPlayer, tint: "text-pink", onPress: openAdd },
          {
            label: t.lobby.guest,
            a11y: t.lobby.addGuest,
            tint: "text-muted-foreground",
            onPress: () => {
              setAddingGuest(true);
              void addGuest(db, t.lobby.guestName)
                .then(added)
                .catch(console.error)
                .finally(() => setAddingGuest(false));
            },
          },
        ].map((b) => (
          <Pressable
            key={b.label}
            accessibilityRole="button"
            accessibilityLabel={b.a11y}
            disabled={full || addingGuest}
            onPress={b.onPress}
            className={cn(
              "w-20 items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-border p-2",
              full && "opacity-40",
            )}
          >
            <Icon as={Plus} className={cn("size-6", b.tint)} />
            <Text className="font-nunito-bold text-xs">{b.label}</Text>
          </Pressable>
        ))}
      </View>
    </Panel>
  );

  const order = (
    <Panel
      title={t.lobby.order}
      hint={randomOrder ? t.lobby.shuffledEveryGame : undefined}
      className="gap-1"
      right={
        <Pressable onPress={shuffle} className="flex-row items-center gap-1 rounded-full bg-pink-soft px-3 py-1.5">
          <Icon as={Shuffle} className="size-3.5 text-pink-ink" />
          <Text className="font-nunito-black text-xs text-pink-ink">{t.lobby.shuffle}</Text>
        </Pressable>
      }
    >
      {selected.length === 0 && <Text className="py-2 text-sm text-muted-foreground">{t.lobby.tapPlayers}</Text>}
      {selected.map((id, i) => {
        const p = players.get(id);
        if (!p) return null;
        return (
          <RankRow key={id} rank={i + 1} color={p.color} name={p.name}>
            <Pressable
              accessibilityLabel={t.lobby.moveUp(p.name)}
              disabled={i === 0}
              onPress={() => move(i, -1)}
              className="p-1.5"
            >
              <Icon as={ChevronUp} className={cn("size-5", i === 0 ? "text-muted-foreground/30" : "text-foreground")} />
            </Pressable>
            <Pressable
              accessibilityLabel={t.lobby.moveDown(p.name)}
              disabled={i === selected.length - 1}
              onPress={() => move(i, 1)}
              className="p-1.5"
            >
              <Icon
                as={ChevronDown}
                className={cn("size-5", i === selected.length - 1 ? "text-muted-foreground/30" : "text-foreground")}
              />
            </Pressable>
            <Pressable accessibilityLabel={t.lobby.remove(p.name)} onPress={() => toggle(id)} className="p-1.5">
              <Icon as={X} className="size-5 text-muted-foreground" />
            </Pressable>
          </RankRow>
        );
      })}
    </Panel>
  );

  const startButton = (
    <Button
      size="lg"
      className={cn("h-14 rounded-3xl", !wide && "mt-1")}
      disabled={!canStart || starting}
      onPress={begin}
    >
      <Text className="text-lg">{selected.length ? t.lobby.startWith(selected.length) : t.lobby.pickPlayers}</Text>
    </Button>
  );

  const settings = (
    <Panel title={t.lobby.rules}>
      <SettingRow label={t.lobby.start}>
        <Segmented
          className="flex-1"
          options={withCustom(START_OPTIONS, t.custom)}
          value={start}
          onChange={setStart}
          custom={{
            value: "custom",
            label: t.lobby.customStart,
            text: startCustom,
            placeholder: "1001",
            onChangeText: setStartCustom,
          }}
        />
      </SettingRow>
      <SettingRow label={t.lobby.in}>
        <Segmented className="flex-1" options={RING_OPTIONS} value={inRule} onChange={setInRule} />
      </SettingRow>
      <SettingRow label={t.lobby.out}>
        <Segmented className="flex-1" options={RING_OPTIONS} value={out} onChange={setOut} />
      </SettingRow>
      <SettingRow label={t.lobby.firstToLegs}>
        <Segmented
          className="flex-1"
          options={withCustom(LEG_OPTIONS, t.custom)}
          value={legs}
          onChange={setLegs}
          custom={{
            value: "custom",
            label: t.lobby.customLegs,
            text: legsCustom,
            placeholder: "7",
            onChangeText: setLegsCustom,
          }}
        />
      </SettingRow>
      <SettingRow label={t.lobby.finish}>
        <Segmented
          className="flex-1"
          options={[
            { value: "leg", label: t.lobby.finishLeg },
            { value: "places", label: t.lobby.finishPlaces },
          ]}
          value={finish}
          onChange={setFinish}
        />
      </SettingRow>
      <SettingRow label={t.lobby.throwingOrder}>
        <Segmented
          className="flex-1"
          options={[
            { value: "listed", label: t.lobby.orderListed },
            { value: "random", label: t.lobby.orderRandom },
          ]}
          value={randomOrder ? "random" : "listed"}
          onChange={(v) => setRandomOrder(v === "random")}
        />
      </SettingRow>
      <SettingRow label={t.lobby.maxRounds}>
        <Segmented
          className="flex-1"
          options={withCustom(ROUND_OPTIONS, t.custom)}
          value={rounds}
          onChange={setRounds}
          custom={{
            value: "custom",
            label: t.lobby.customRounds,
            text: roundsCustom,
            placeholder: "25",
            onChangeText: setRoundsCustom,
          }}
        />
      </SettingRow>
      {!startValid && <Text className="text-xs text-destructive-ink">{t.lobby.startInvalid(minStart)}</Text>}
      {!legsValid && <Text className="text-xs text-destructive-ink">{t.lobby.legsInvalid}</Text>}
      {!roundsValid && <Text className="text-xs text-destructive-ink">{t.lobby.roundsInvalid}</Text>}
      {!wide && startButton}
    </Panel>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "left", "right"]}>
      <AppHeader title={t.newGame} back backLabel={t.back} />
      <ScrollView contentContainerClassName="gap-4 p-4 pb-12" keyboardShouldPersistTaps="handled">
        {wide ? (
          <View className="flex-row gap-4">
            <View className="flex-[3] gap-4">
              {who}
              {order}
            </View>
            <View className="flex-[2] gap-4">
              {startButton}
              {settings}
            </View>
          </View>
        ) : (
          <>
            {who}
            {order}
            {settings}
          </>
        )}
      </ScrollView>
      <NameDialog
        open={adding}
        title={t.lobby.newPlayer}
        placeholder={t.lobby.namePlaceholder}
        action={t.add}
        closeLabel={t.close}
        onOpenChange={setAdding}
        onSubmit={async (name) => added(await addPlayer(db, name, newColor))}
      >
        <ColorSwatches
          colors={PLAYER_COLORS}
          value={newColor}
          inUse={(color) => colorUses(data?.players ?? [], color) > 0}
          onChange={setNewColor}
        />
      </NameDialog>
    </SafeAreaView>
  );
}
