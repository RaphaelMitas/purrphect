import { expect, it, vi } from "vitest";
import { big } from "@/game/big";
import { encode } from "@/game/save";
import { type Forever, type Life, newGame } from "@/game/state";
import { followers, lifeWorth } from "@/game/testing/gameWith";

const HOUR = 3_600_000;
const NOW = 1_800_000_000_000;

const scene = vi.hoisted(() => {
  let moment: string | null = null;
  let stack: number | null = null;
  return {
    stack: () => stack,
    countStack: (parcels: number | null) => {
      stack = parcels;
    },
    describe: vi.fn(),
    invite: vi.fn(),
    celebrate: vi.fn(),
    petted: vi.fn(),
    skip: vi.fn(),
    pause: vi.fn(),
    tidying: () => false,
    inFront: vi.fn(() => true),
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
const noticeShown = vi.hoisted(() => vi.fn(() => false));
const sounds = vi.hoisted(() => ({
  welcome: vi.fn(),
  evolve: vi.fn(),
  nextLife: vi.fn(),
  milestone: vi.fn(),
  zoomies: vi.fn(),
  pet: vi.fn(),
}));
const disk = vi.hoisted(() => {
  const files: Record<string, string> = { "seen.introductions": '["mouse","pigeon","parcel"]' };
  return {
    read: (key: string) => files[key] ?? null,
    write: (key: string, text: string) => {
      files[key] = text;
    },
  };
});

vi.mock("@/scene/scene", () => ({ scene }));
vi.mock("@/feel/notices", () => ({ announce, noticeShown }));
vi.mock("@/feel/sounds", () => ({ sounds }));
vi.mock("@/feel/parcelSounds", () => ({ parcelSounds: () => ({ land: vi.fn() }) }));
vi.mock("@/feel/touches", () => ({ touches: { evolve: vi.fn(), milestone: vi.fn(), pet: vi.fn() } }));
vi.mock("@/i18n/language", () => ({ currentMessages: () => ({ locale: "en" }) }));
vi.mock("@/store/disk", () => ({ disk }));
vi.mock("expo-sqlite/kv-store", () => ({ default: { getItemSync: disk.read, setItemSync: disk.write } }));

let order = 0;

async function openAfterAnHourAway(treats: number, life: Partial<Life> = {}, forever: Partial<Forever> = {}) {
  vi.resetModules();
  vi.clearAllMocks();
  scene.settle();
  scene.countStack(null);
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  const state = lifeWorth(
    big(treats),
    { followers: followers({ mouse: 25 }), ...life },
    {
      seenAt: NOW - HOUR,
      ...forever,
    },
  );
  order += 100;
  disk.write("save.a", JSON.stringify({ order, at: NOW - HOUR, save: encode(state) }));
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
  expect(session.read().state.life.form).toBe("scruff");
  scene.settle();
  evolveMimi();
  expect(session.read().state.life.form).toBe("lynx");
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
  expect(session.read().state.forever.livesFinished).toBe(1);
  scene.settle();
  startOver("nextLife");
  clattered();
  expect(session.read().state.forever.livesFinished).toBe(1);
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
  expect(state.forever.livesFinished).toBe(1);
  expect(absence?.earned).toEqual(state.life.treats);
});

it("introduces every animal and pair once, one at a time, and only while the player is looking", async () => {
  const { followTheGame, session } = await openAfterAnHourAway(1e4, {
    followers: followers({ mouse: 25, pigeon: 24 }),
  });
  session.welcomeBack();
  followTheGame();
  announce.mockClear();
  noticeShown.mockReturnValue(true);
  session.buyFollower("raccoon", 1);
  session.buyFollower("pigeon", 1);
  noticeShown.mockReturnValue(false);
  scene.inFront.mockReturnValue(false);
  session.tick(1);
  expect(announce).not.toHaveBeenCalled();
  scene.inFront.mockReturnValue(true);
  session.tick(1);
  expect(announce).toHaveBeenCalledExactlyOnceWith({ about: "follower", id: "raccoon" });
  session.tick(1);
  session.tick(1);
  expect(announce).toHaveBeenLastCalledWith({ about: "pair", id: "crumbs" });
  expect(announce).toHaveBeenCalledTimes(2);
  expect(scene.invite).toHaveBeenLastCalledWith(["mouse", "pigeon"]);
});

it("celebrates Zoomies the same way whoever started them", async () => {
  const almost = { purr: 99, followers: followers({ human: 1 }) };
  const byHuman = await openAfterAnHourAway(1e4, almost);
  byHuman.followTheGame();
  byHuman.session.tick(1);
  expect(sounds.zoomies).toHaveBeenCalledOnce();
  expect(scene.celebrate).toHaveBeenCalledOnce();
  const byPlayer = await openAfterAnHourAway(1e4, almost);
  byPlayer.followTheGame();
  byPlayer.petMimi();
  expect(sounds.zoomies).toHaveBeenCalledOnce();
  expect(scene.celebrate).toHaveBeenCalledOnce();
});

it("tells of the first parcel once, after the return sheet, and never of a later one", async () => {
  disk.write("seen.introductions", '["mouse","pigeon"]');
  const { followTheGame, collect, openParcels, finishReveal, stacked, session } = await openAfterAnHourAway(10, {
    followers: followers({ mouse: 1 }),
  });
  stacked(1);
  followTheGame();
  expect(announce).not.toHaveBeenCalled();
  collect();
  expect(announce).toHaveBeenCalledExactlyOnceWith({ about: "parcel" });
  openParcels(1);
  finishReveal();
  session.tick(7 * 3600);
  expect(session.read().state.forever.parcelsWaiting).toBe(1);
  expect(announce).toHaveBeenCalledOnce();
});

it("does not cover the animal that carries the first parcel in", async () => {
  disk.write("seen.introductions", '["mouse","pigeon"]');
  const { followTheGame, collect, stacked, session } = await openAfterAnHourAway(
    10,
    {
      followers: followers({ mouse: 1 }),
    },
    { parcelInSeconds: 3601 },
  );
  collect();
  followTheGame();
  session.tick(2);
  expect(announce).not.toHaveBeenCalled();
  stacked(1);
  session.tick(1);
  expect(announce).toHaveBeenCalledExactlyOnceWith({ about: "parcel" });
});

it("opens one parcel at a time and lets nobody speak meanwhile", async () => {
  const { followTheGame, openParcels, finishReveal, session } = await openAfterAnHourAway(1e4);
  const { revealShown } = await import("@/feel/reveal");
  session.welcomeBack();
  session.tick(7 * 3600);
  followTheGame();
  announce.mockClear();
  openParcels(1);
  openParcels(1);
  expect(session.read().state.forever.parcelsOpened).toBe(1);
  session.buyFollower("raccoon", 1);
  session.tick(1);
  expect(announce).not.toHaveBeenCalled();
  finishReveal();
  expect(revealShown()).toBe(false);
  session.tick(1);
  expect(announce).toHaveBeenCalledWith({ about: "follower", id: "raccoon" });
});

it("shows an opened parcel after a restart until it was seen, and Zoomies stay quiet meanwhile", async () => {
  const { openParcels, session } = await openAfterAnHourAway(1e4);
  openParcels(1);
  const { forever } = session.read().state;
  const again = await openAfterAnHourAway(1e4, { purr: 99, followers: followers({ human: 1 }) }, forever);
  const { revealShown } = await import("@/feel/reveal");
  again.session.welcomeBack();
  again.followTheGame();
  expect(revealShown()).toBe(true);
  again.session.tick(1);
  expect(again.session.read().state.life.zoomiesSeconds).toBeGreaterThan(0);
  expect(sounds.zoomies).not.toHaveBeenCalled();
  expect(again.session.read().state.forever.finds).toEqual(forever.finds);
  again.finishReveal();
  expect(again.session.read().state.forever.unseen).toEqual([]);
});

it("opens a room right after the parcel that brought it, and after a restart if it was never seen", async () => {
  const forever = { parcelsOpened: 11, parcelsWaiting: 1 };
  const { openParcels, finishReveal, session } = await openAfterAnHourAway(1e4, {}, forever);
  const reveal = await import("@/feel/reveal");
  session.welcomeBack();
  openParcels(1);
  finishReveal();
  expect(reveal.revealShown()).toBe(true);
  const after = session.read().state.forever;
  const again = await openAfterAnHourAway(1e4, {}, after);
  const { revealShown } = await import("@/feel/reveal");
  again.followTheGame();
  expect(revealShown()).toBe(true);
  again.finishRoom("pigeon");
  expect(revealShown()).toBe(false);
  again.followTheGame();
  expect(revealShown()).toBe(false);
});

const fiveForms = () => ({ ...newGame(0, 1).forever.livesAsForm, kitten: 5, loaf: 1, duvet: 1, household: 1 });

it("does not mention Tricks before she can learn one", async () => {
  const { followTheGame, session } = await openAfterAnHourAway(1e4, {}, { livesFinished: 1 });
  const { markSeen } = await import("@/store/news");
  session.welcomeBack();
  markSeen("helpers");
  followTheGame();
  session.tick(1);
  expect(announce).not.toHaveBeenCalledWith({ about: "tricks" });
});

it("mentions Tricks once in the second life, but not while the helpers explain themselves", async () => {
  disk.write("seen.helpers", "null");
  const { followTheGame, session } = await openAfterAnHourAway(1e4, {}, { livesFinished: 1, livesAsForm: fiveForms() });
  const { markSeen } = await import("@/store/news");
  session.welcomeBack();
  followTheGame();
  announce.mockClear();
  session.tick(1);
  expect(announce).not.toHaveBeenCalled();
  markSeen("helpers");
  session.tick(1);
  session.tick(1);
  expect(announce).toHaveBeenCalledExactlyOnceWith({ about: "tricks" });
});

it("puts a new Trick on for the next life while there is room, and never swaps one by itself", async () => {
  const livesAsForm = { ...fiveForms(), scruff: 5, oracle: 5, lynx: 5, comet: 5 };
  const { teach, session } = await openAfterAnHourAway(1e4, {}, { livesFinished: 5, livesAsForm });
  for (const trick of ["oldHabits", "sunbeam", "kneading"] as const) teach(trick);
  const { life, forever } = session.read().state;
  expect(forever.learned).toEqual(["oldHabits", "sunbeam", "kneading"]);
  expect(forever.worn).toEqual(["sunbeam", "oldHabits"]);
  expect(life.tricks).toEqual([]);
});

it("opens the Mimi tab where something is new, and keeps one marker from hiding the other", async () => {
  const forever = { livesFinished: 1, livesAsForm: fiveForms() };
  const { session } = await openAfterAnHourAway(1e4, {}, forever);
  const { isNew, openTab, chooseMimiSide } = await import("@/store/news");
  const { shownMimiSide } = await import("@/feel/mimiSide");
  openTab("mimi");
  expect(shownMimiSide()).toBe("tricks");
  expect(isNew("tricks")).toBe(false);
  chooseMimiSide("nextLife");
  openTab("mimi");
  expect(shownMimiSide()).toBe("nextLife");
  session.learnTrick("sunbeam");
  expect(isNew("tricks")).toBe(false);
});

it.each(["6", "null", '"broken"'])(
  "celebrates the first room again in a fresh start after the marker %s",
  async (marker) => {
    disk.write("seen.rooms", marker);
    const fresh = await openAfterAnHourAway(10);
    fresh.followTheGame();
    expect(Number(disk.read("seen.rooms"))).toBe(0);
    const { followTheGame, finishRoom } = await openAfterAnHourAway(10, {}, { parcelsOpened: 12 });
    const { revealShown } = await import("@/feel/reveal");
    followTheGame();
    expect(revealShown()).toBe(true);
    finishRoom("pigeon");
    expect(revealShown()).toBe(false);
  },
);

it("keeps the memory of shown rooms while the save cannot be opened", async () => {
  disk.write("seen.rooms", "3");
  await openAfterAnHourAway(10);
  disk.write("save.a", JSON.stringify({ order: order + 1, at: NOW, save: JSON.stringify({ version: 99 }) }));
  vi.resetModules();
  const { followTheGame } = await import("./play");
  followTheGame();
  expect(disk.read("seen.rooms")).toBe("3");
});

it("leads to the room that has just opened, and lets no tap of a burst fall through to the game", async () => {
  disk.write("seen.rooms", "0");
  const { followTheGame, finishRoom } = await openAfterAnHourAway(10, {}, { parcelsOpened: 12 });
  const { shownTab } = await import("@/feel/tab");
  const { shownFindsSide } = await import("@/feel/findsSide");
  const { wasMeantForReveal } = await import("@/feel/reveal");
  const tapAt = (ms: number) => {
    vi.spyOn(Date, "now").mockReturnValue(NOW + ms);
    return wasMeantForReveal();
  };
  followTheGame();
  expect([shownTab(), tapAt(0)]).toEqual(["team", false]);
  finishRoom("pigeon");
  expect([shownTab(), shownFindsSide()]).toEqual(["finds", "home"]);
  expect([300, 600, 900, 1500].map(tapAt)).toEqual([true, true, true, false]);
});

it("lets her be petted again soon after a parcel, even by someone who never stops tapping", async () => {
  await openAfterAnHourAway(10);
  const { showReveal, wasMeantForReveal } = await import("@/feel/reveal");
  showReveal({ room: "pigeon" });
  showReveal(null);
  const blocked = Array.from({ length: 40 }, (_, tap) => {
    vi.spyOn(Date, "now").mockReturnValue(NOW + tap * 125);
    return wasMeantForReveal();
  });
  expect(blocked.filter(Boolean)).toHaveLength(12);
  expect(blocked.at(-1)).toBe(false);
});
