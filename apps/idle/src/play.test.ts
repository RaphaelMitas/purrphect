import { expect, it, vi } from "vitest";
import { big } from "@/game/big";
import { encode } from "@/game/save";
import { newGame } from "@/game/state";

const HOUR = 3_600_000;
const NOW = 1_800_000_000_000;

const scene = vi.hoisted(() => {
  let moment: string | null = null;
  return {
    describe: vi.fn(),
    moment: () => moment,
    resetting: () => (moment === "evolution" ? null : moment),
    evolve: () => {
      moment = "evolution";
    },
    reset: (kind: string) => {
      moment = kind;
    },
    settle: () => {
      moment = null;
    },
  };
});
const announce = vi.hoisted(() => vi.fn());
const disk = vi.hoisted(() => {
  const files: Record<string, string> = {};
  return {
    read: (key: string) => files[key] ?? null,
    write: (key: string, text: string) => {
      files[key] = text;
    },
  };
});

vi.mock("@/scene/scene", () => ({ scene }));
vi.mock("@/feel/notices", () => ({ announce }));
vi.mock("@/feel/sounds", () => ({ sounds: { welcome: vi.fn(), evolve: vi.fn(), nextLife: vi.fn() } }));
vi.mock("@/feel/touches", () => ({ touches: { evolve: vi.fn(), milestone: vi.fn() } }));
vi.mock("@/i18n/language", () => ({ currentMessages: () => ({ locale: "en" }) }));
vi.mock("@/store/disk", () => ({ disk }));

async function openAfterAnHourAway(treats: number) {
  vi.resetModules();
  announce.mockClear();
  scene.settle();
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  const fresh = newGame(NOW - HOUR);
  const state = {
    ...fresh,
    treats: big(treats),
    treatsThisUniverse: big(treats),
    treatsThisLife: big(treats),
    treatsEver: big(treats),
    followers: { ...fresh.followers, mouse: 25 },
  };
  disk.write("save.a", JSON.stringify({ order: 2, at: NOW - HOUR, save: encode(state) }));
  const play = await import("./play");
  const { session } = await import("@/store/game");
  return { ...play, session };
}

it("announces a place reached while away once the return sheet is closed", async () => {
  const { followTheGame, collect } = await openAfterAnHourAway(9e4);
  followTheGame();
  expect(announce).not.toHaveBeenCalled();
  collect();
  expect(announce).toHaveBeenCalledExactlyOnceWith({ about: "place", id: "livingRoom" });
});

it("evolves once at a time even when two goals are reached", async () => {
  const { evolveMimi, session } = await openAfterAnHourAway(1e10);
  evolveMimi("wild");
  evolveMimi();
  expect(session.read().state.form).toBe("scruff");
  scene.settle();
  evolveMimi();
  expect(session.read().state.form).toBe("lynx");
});

it("starts one life however often it is confirmed, and sells nothing while the pile falls", async () => {
  const { startOver, clattered, revealed, hire, fulfilDemand, session } = await openAfterAnHourAway(1e15);
  startOver("nextLife");
  startOver("nextLife");
  const before = session.read().state;
  hire("mouse", 1);
  fulfilDemand();
  expect(session.read().state).toBe(before);
  clattered();
  revealed();
  expect(session.read().state.livesFinished).toBe(1);
  scene.settle();
  startOver("nextLife");
  clattered();
  expect(session.read().state.livesFinished).toBe(1);
});

it("counts an absence during the scene for the new life", async () => {
  const { startOver, finishReset, revealed, session } = await openAfterAnHourAway(1e15);
  session.welcomeBack();
  startOver("nextLife");
  finishReset();
  vi.spyOn(Date, "now").mockReturnValue(NOW + HOUR);
  session.returnFromAbsence();
  revealed();
  const { state, absence } = session.read();
  expect(state.livesFinished).toBe(1);
  expect(absence?.earned).toEqual(state.treats);
});
