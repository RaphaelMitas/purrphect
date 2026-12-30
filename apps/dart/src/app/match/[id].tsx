import { AppHeader } from "@purrphect/ui/app-header";
import { Button } from "@purrphect/ui/button";
import { useShort, useTablet, useWide } from "@purrphect/ui/hooks/use-wide";
import { Text } from "@purrphect/ui/text";
import { useKeepAwake } from "expo-keep-awake";
import { router, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BoardPad } from "@/components/BoardPad";
import { CatBubble } from "@/components/match/CatBubble";
import { EventToast } from "@/components/match/EventToast";
import { MatchOver } from "@/components/match/MatchOver";
import { ThrowerCard } from "@/components/match/ThrowerCard";
import { type HistoryEntry, LegTimeline, PlayerStrip, type QueueEntry, VisitRow } from "@/components/match/UpNext";
import { TilesPad } from "@/components/TilesPad";
import {
  byId,
  createMatch,
  getInputMode,
  getMatch,
  type InputMode,
  listPlayers,
  type Match,
  type Player,
  playerColor,
  saveDarts,
  savesSettled,
  setInputMode,
  setMatchFinished,
} from "@/db/repo";
import { visitCall } from "@/game/call";
import { finishRoute } from "@/game/checkout";
import { suggest } from "@/game/predict";
import type { Landing } from "@/game/segments";
import { legAverage, type MatchEvent, matchAverage, replay, standings, upNext } from "@/game/x01";
import { useMatchSounds } from "@/hooks/useMatchSounds";
import type { Messages } from "@/i18n/en";
import { useT } from "@/i18n/LanguageProvider";
import { rulesSummary } from "@/lib/format";

function eventMessage(t: Messages, e: MatchEvent | null, players: Player[]): string | null {
  if (!e) return null;
  if (e.kind === "roundLimit") return t.match.roundLimit;
  const name = players[e.player]?.name ?? "";
  if (e.kind === "bust") return t.match.bust(name);
  if (e.kind === "180") return t.match.oneEighty;
  if (e.kind === "checkout") return t.match.finishes(name, e.place);
  if (e.kind === "leg") return t.match.gameShot(name);
  return null;
}

const replayDarts = (match: Match, darts: readonly Landing[]) =>
  replay(
    match.rules,
    match.playerIds.length,
    darts.map((dart) => dart.segment),
  );

const DOUBLE_TAP_MS = 400;

export default function MatchScreen() {
  useKeepAwake();
  const db = useSQLiteContext();
  const wide = useWide();
  const tablet = useTablet();
  const short = useShort();
  const compact = !(tablet && wide);
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [match, setMatch] = useState<Match | null>(null);
  const [known, setKnown] = useState<Map<string, Player>>(new Map());
  const [darts, setDarts] = useState<Landing[]>([]);
  const [mode, setMode] = useState<InputMode>("board");
  const [toast, setToast] = useState<{ message: string | null; stamp: number }>({ message: null, stamp: 0 });
  const [busy, setBusy] = useState(false);
  const [ended, setEnded] = useState(false);
  const switchedAt = useRef(0);
  const sounds = useMatchSounds();

  useEffect(() => {
    let active = true;
    savesSettled()
      .then(() => Promise.all([getMatch(db, id), listPlayers(db), getInputMode(db)]))
      .then(([m, all, inputMode]) => {
        if (!active) return;
        if (!m) {
          router.replace("/");
          return;
        }
        setKnown(byId(all));
        setMatch(m);
        setDarts(m.darts);
        setEnded(m.finishedAt !== null);
        setMode(inputMode);
      })
      .catch((error: unknown) => {
        console.error(error);
        router.replace("/");
      });
    return () => {
      active = false;
    };
  }, [db, id]);

  const state = useMemo(() => (match ? replayDarts(match, darts) : null), [match, darts]);
  const suggestion = useMemo(() => (state ? suggest(state) : null), [state]);
  const players = useMemo(
    () =>
      (match?.playerIds ?? []).map(
        (pid, i): Player =>
          known.get(pid) ?? { id: pid, name: t.player, color: playerColor(i), guest: true, deleted: false },
      ),
    [match, known, t.player],
  );

  if (!match || !state || !suggestion) return <SafeAreaView className="flex-1 bg-background" />;

  const won = state.winner !== null;
  const over = won || ended;

  const persist = (next: Landing[]) => {
    setDarts(next);
    setEnded(false);
    const after = replayDarts(match, next);
    void saveDarts(db, match.id, next, after.winner !== null);
    return after;
  };
  const justSwitched = () => performance.now() - switchedAt.current < DOUBLE_TAP_MS;
  const throwDart = (dart: Landing) => {
    if (over || busy || justSwitched()) return;
    const after = persist([...darts, dart]);
    sounds.dart(visitCall(state, after));
    setToast((cur) => ({ message: eventMessage(t, after.lastEvent, players), stamp: cur.stamp + 1 }));
  };
  const undo = () => {
    if (!darts.length || busy || justSwitched()) return;
    const after = persist(darts.slice(0, -1));
    if (after.visits.length < state.visits.length) sounds.cancelCall();
  };
  const switchPad = () => {
    switchedAt.current = performance.now();
    const next = mode === "board" ? "tiles" : "board";
    setMode(next);
    void setInputMode(db, next);
  };
  const setFinished = (finished: boolean) => {
    setEnded(finished);
    void setMatchFinished(db, match.id, finished);
  };
  const endGame = () =>
    Alert.alert(t.match.endTitle, t.match.endBody, [
      { text: t.match.keepPlaying, style: "cancel" },
      { text: t.match.endGame, onPress: () => setFinished(true) },
    ]);
  const leave = () => {
    if (!busy) router.dismissTo("/");
  };
  const rematch = async () => {
    if (busy) return;
    setBusy(true);
    try {
      router.replace(`/match/${await createMatch(db, match.rules, match.playerIds)}`);
    } catch (error) {
      console.error(error);
      setBusy(false);
    }
  };

  const thrower = players[state.current];
  const queue: QueueEntry[] = upNext(state).flatMap((i) => {
    const player = players[i];
    const remaining = state.remaining[i] ?? 0;
    return player
      ? [{ player, remaining, legAverage: legAverage(state, i), out: finishRoute(match.rules, remaining, 3) }]
      : [];
  });
  const history: HistoryEntry[] = state.visits.flatMap((visit, id) => {
    const player = players[visit.player];
    return player && visit.leg === state.leg ? [{ id, player, visit }] : [];
  });
  const lastVisit = history.at(-1);
  const onFinish = queue.filter((q) => q.out);
  const finalStandings = standings(state).flatMap((i) => {
    const player = players[i];
    return player
      ? [
          {
            player,
            legsWon: state.legsWon[i] ?? 0,
            left: (i === state.current && state.visit.length ? state.visitStart : state.remaining[i]) ?? 0,
            average: matchAverage(state, i),
          },
        ]
      : [];
  });
  const winningVisit = won ? state.visits.findLast((v) => v.checkout && v.player === state.winner) : undefined;

  const throwerCard = thrower && (
    <ThrowerCard
      player={thrower}
      remaining={suggestion.remaining}
      legAverage={legAverage(state, state.current)}
      matchAverage={matchAverage(state, state.current)}
      visitScore={state.visitStart - suggestion.remaining}
      legsWon={state.legsWon[state.current] ?? 0}
      thrown={state.visit}
      plan={suggestion.plan}
      compact={compact}
    />
  );
  const bubble = <CatBubble suggestion={suggestion} onFinish={onFinish} compact={compact} brief={!wide} />;
  const Pad = mode === "board" ? BoardPad : TilesPad;
  const input = (
    <Pad plan={suggestion.plan} last={darts.at(-1)?.segment} onDart={throwDart} onUndo={undo} onSwitch={switchPad} />
  );

  const leg = t.match.leg(state.leg + 1);
  const maxRounds = match.rules.maxRounds;
  const thrown = state.visitsThisLeg[state.current] ?? 0;
  const round = maxRounds === null ? null : t.match.round(Math.min(thrown + 1, maxRounds), maxRounds);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "left", "right", "bottom"]}>
      <AppHeader
        title={round ? `${leg} · ${round}` : leg}
        back
        backLabel={t.back}
        onBack={() => leave()}
        right={
          <>
            {tablet && <Text className="text-xs text-muted-foreground">{rulesSummary(t, match.rules)}</Text>}
            {darts.length > 0 && !over && (
              <Button
                variant="secondary"
                size="sm"
                className="rounded-full"
                accessibilityLabel={t.match.endGame}
                onPress={endGame}
              >
                <Text>{tablet ? t.match.endGame : t.match.end}</Text>
              </Button>
            )}
          </>
        }
      />
      {wide ? (
        <View className="flex-1 flex-row">
          <View className="flex-[1.25] gap-3 border-r-2 border-border p-4">{input}</View>
          <View className="flex-1 gap-3 p-4">
            {throwerCard}
            {bubble}
            {thrower && (
              <LegTimeline history={history} thrower={thrower} remaining={suggestion.remaining} entries={queue} />
            )}
          </View>
        </View>
      ) : (
        <View className="flex-1 gap-2 px-3 pb-2 pt-2">
          {lastVisit && <VisitRow entry={lastVisit} />}
          {throwerCard}
          <PlayerStrip entries={queue} />
          {!short && bubble}
          {input}
        </View>
      )}
      <EventToast message={toast.message} stamp={toast.stamp} />
      {over && (
        <MatchOver
          matchId={match.id}
          standings={finalStandings}
          winningVisit={winningVisit}
          ended={!won}
          busy={busy}
          onUndo={won ? undo : () => setFinished(false)}
          onRematch={rematch}
          onHome={() => leave()}
        />
      )}
    </SafeAreaView>
  );
}
