import { describe, expect, it, vi } from "vitest";
import { div, toNumber, ZERO } from "@/game/big";
import { config } from "@/game/config";
import { decode, encode } from "@/game/save";
import { newGame } from "@/game/state";
import { change, followers } from "@/game/testing/gameWith";
import { createSession } from "./session";

const HOUR = 3_600_000;

function world(files: Record<string, string> = {}) {
  const clock = { now: 1_800_000_000_000 };
  const disk = {
    read: (key: string) => files[key] ?? null,
    write: (key: string, text: string) => {
      files[key] = text;
    },
  };
  return { files, clock, open: () => createSession({ disk, now: () => clock.now }) };
}

function played(minutes = 1) {
  const all = world();
  const session = all.open();
  for (let i = 0; i < 20; i++) {
    session.pet();
    session.tick(1);
  }
  session.buyFollower("mouse", 1);
  session.tick(minutes * 60);
  session.save();
  return { ...all, state: session.read().state };
}

describe("saving", () => {
  it("continues where the last session stopped", () => {
    const { open, clock, state } = played();
    clock.now = state.forever.seenAt;
    expect(open().read().state).toEqual(state);
  });

  it("alternates between two slots and falls back to the older one", () => {
    const { files, open, clock } = played();
    const session = open();
    session.tick(5);
    session.save();
    const newest = Object.entries(files)
      .filter(([key]) => key === "save.a" || key === "save.b")
      .toSorted(([, a], [, b]) => JSON.parse(b).order - JSON.parse(a).order)[0]?.[0];
    expect(newest).toBeDefined();
    files[newest ?? ""] = "half a sa";
    clock.now = 0;
    const recovered = open().read();
    expect(recovered.trouble).toBeNull();
    expect(recovered.state.life.followers.mouse).toBe(1);
  });

  it("uses the backups when both slots are damaged", () => {
    const { files, open } = played();
    files["save.a"] = "";
    files["save.b"] = "{}";
    const { state, trouble } = open().read();
    expect(trouble).toBeNull();
    expect(state.forever.treatsEver.m).toBeGreaterThan(0);
  });

  it("starts fresh with new backups but keeps a copy when nothing can be read", () => {
    const { files, open } = played();
    for (const [key, text] of Object.entries(files))
      files[key] = JSON.stringify({ ...JSON.parse(text), save: "broken" });
    const damaged = { ...files };
    const session = open();
    expect(session.read().trouble).toBe("damaged");
    session.save();
    for (const key of ["save.hourly", "save.daily"]) {
      expect(decode(JSON.parse(files[key] ?? "").save).status).toBe("ok");
      expect(files[`${key}.damaged`]).toBe(damaged[key]);
    }
  });

  it("never writes when a save comes from a newer version", () => {
    const { files, open } = played();
    const slot = JSON.parse(files["save.a"] ?? "");
    files["save.a"] = JSON.stringify({ ...slot, save: JSON.stringify({ ...JSON.parse(slot.save), version: 99 }) });
    const before = { ...files };
    const session = open();
    session.pet();
    session.tick(60);
    session.save();
    session.returnFromAbsence();
    expect(session.read().trouble).toBe("newer");
    expect(files).toEqual(before);
  });

  it("never writes when the saves cannot be reached at launch", () => {
    const report = vi.spyOn(console, "error").mockReturnValue();
    const write = vi.fn();
    const read = vi.fn<() => string | null>().mockReturnValue(null);
    read.mockImplementationOnce(() => {
      throw new Error("The database cannot be opened");
    });
    const session = createSession({ disk: { read, write }, now: () => 1_800_000_000_000 });
    session.pet();
    session.tick(60);
    session.save();
    expect(session.read().trouble).toBe("unreachable");
    expect(write).not.toHaveBeenCalled();
    report.mockRestore();
  });

  it("refreshes the hourly backup after an hour and the daily one after a day", () => {
    const { files, clock, open } = world();
    const session = open();
    session.save();
    const first = files["save.hourly"];
    clock.now += HOUR / 2;
    session.save();
    expect(files["save.hourly"]).toBe(first);
    clock.now += HOUR;
    session.save();
    expect(files["save.hourly"]).not.toBe(first);
    expect(files["save.daily"]).toBe(first);
  });

  it("keeps playing when the disk refuses to write", () => {
    const report = vi.spyOn(console, "error").mockReturnValue();
    const refuse = () => {
      throw new Error("The disk is full");
    };
    const session = createSession({ disk: { read: () => null, write: refuse }, now: () => 1_800_000_000_000 });
    session.pet();
    session.save();
    expect(report).toHaveBeenCalledOnce();
    expect(session.read().state.life.treats.m).toBeGreaterThan(0);
    report.mockRestore();
  });

  it("saves by itself while playing", () => {
    const { files, open } = world();
    const session = open();
    for (let i = 0; i < 110; i++) session.tick(0.1);
    expect(Object.keys(files)).toContain("save.b");
  });
});

describe("coming back", () => {
  it("reports what the followers brought after a minute or more", () => {
    const { open, clock, state } = played();
    clock.now = state.forever.seenAt + HOUR;
    const session = open();
    expect(session.read().absence?.seconds).toBe(3600);
    session.welcomeBack();
    expect(session.read().absence).toBeNull();
  });

  it("knows what the raccoons brought, also when an absence was not collected yet", () => {
    const { files, open, clock } = world();
    const team = followers({ mouse: 1, raccoon: 1 });
    const state = change(newGame(clock.now), { followers: team });
    files["save.a"] = JSON.stringify({ order: 1, at: clock.now, save: encode(state) });
    clock.now += HOUR;
    const session = open();
    clock.now += HOUR;
    session.returnFromAbsence();
    const { earned = ZERO, byRaccoons = ZERO } = session.read().absence ?? {};
    const { raccoon, mouse } = config.followers;
    const atNight = raccoon.treatsPerSecond * config.roles.raccoonAway;
    const byMice = mouse.treatsPerSecond * config.roles.mousePerOtherKind;
    expect(toNumber(div(byRaccoons, earned))).toBeCloseTo(atNight / (atNight + byMice), 9);
  });

  it("adds a second absence to one that was not collected yet", () => {
    const { open, clock, state } = played();
    clock.now = state.forever.seenAt + HOUR;
    const session = open();
    const first = session.read().absence;
    clock.now += HOUR / 100;
    session.returnFromAbsence();
    const both = session.read().absence;
    expect(both?.seconds).toBe(3636);
    expect(toNumber(both?.earned ?? ZERO)).toBeCloseTo(1.01 * toNumber(first?.earned ?? ZERO), 6);
  });

  it("stays quiet after a short look at another app", () => {
    const { open, clock, state } = played();
    clock.now = state.forever.seenAt + 20_000;
    expect(open().read().absence).toBeNull();
  });
});

it("opens a save written by the game core", () => {
  const { files, clock, open } = world();
  const state = change(newGame(clock.now), { demands: 3 });
  files["save.a"] = JSON.stringify({ order: 7, at: clock.now, save: encode(state) });
  expect(open().read().state.life.demands).toBe(3);
});
