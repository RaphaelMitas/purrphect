import { createHash, randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { SQLiteDatabase } from "expo-sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_RULES } from "@/game/rules";
import type { Landing } from "@/game/segments";
import type { CloudState } from "./cloudState";

vi.mock("expo-crypto", () => ({
  randomUUID,
  CryptoDigestAlgorithm: { SHA256: "sha256" },
  digestStringAsync: async (algorithm: string, text: string) => createHash(algorithm).update(text).digest("hex"),
}));

const { migrate } = await import("@/db/schema");
const repo = await import("@/db/repo");
const { answerPersonQuestion, COPY_FORMAT, exportCopy, matchesOnScreen, nextPersonQuestion } = await import(
  "@/db/copy"
);
const { parseCloudState, startOver } = await import("./cloudState");
const { syncDevice } = await import("./syncDevice");

function openDatabase(): SQLiteDatabase {
  const db = new DatabaseSync(":memory:");
  const inTransaction = async (work: () => Promise<void>) => {
    db.exec("BEGIN");
    try {
      await work();
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  };
  const fake = {
    execAsync: async (sql: string) => db.exec(sql),
    runAsync: async (sql: string, ...values: (string | number | null)[]) => db.prepare(sql).run(...values),
    getAllAsync: async (sql: string, ...values: (string | number | null)[]) => db.prepare(sql).all(...values),
    getFirstAsync: async (sql: string, ...values: (string | number | null)[]) => db.prepare(sql).get(...values) ?? null,
    withTransactionAsync: inTransaction,
    withExclusiveTransactionAsync: (work: (tx: unknown) => Promise<void>) => inTransaction(() => work(fake)),
  };
  return fake as unknown as SQLiteDatabase;
}

class FakeCloud {
  account: string | null = "ruffy";
  failure: string | null = null;
  copies = new Map<string, { tag: string; format: number; text: string }>();
  hasZone = false;
  writes = 0;

  private request() {
    if (this.failure) throw Object.assign(new Error(this.failure), { code: this.failure });
  }

  onList = async () => {};

  api = {
    account: async () => this.account,
    list: async () => {
      await this.onList();
      if (this.failure !== "full") this.request();
      return [...this.copies].map(([id, { tag, format, text }]) => ({ id, tag, format, bytes: text.length }));
    },
    read: async (id: string) => {
      const copy = this.copies.get(id);
      if (!copy) throw Object.assign(new Error("gone"), { code: "removed" });
      return copy.text;
    },
    createZone: async () => {
      this.hasZone = true;
    },
    write: async (account: string, id: string, format: number, text: string) => {
      this.request();
      if (account !== this.account) throw Object.assign(new Error("other"), { code: "otherAccount" });
      if (!this.hasZone) throw Object.assign(new Error("gone"), { code: "removed" });
      this.writes++;
      const tag = `tag-${this.writes}`;
      this.copies.set(id, { tag, format, text });
      return { id, tag, format, bytes: text.length };
    },
    deleteAll: async () => {
      this.copies.clear();
      this.hasZone = false;
    },
  };
}

const T20: Landing = { segment: "T20", half: null };
const S5: Landing = { segment: "S5", half: "outer" };

class Device {
  state = parseCloudState(null, randomUUID);
  constructor(
    readonly cloud: FakeCloud,
    readonly db: SQLiteDatabase,
  ) {}

  read = () => this.state;
  update = (change: (state: CloudState) => CloudState) => {
    this.state = change(this.state);
  };

  static async create(cloud: FakeCloud) {
    const db = openDatabase();
    await migrate(db);
    return new Device(cloud, db);
  }

  async sync() {
    await syncDevice(this.db, this.cloud.api, this);
    return this.state.problem;
  }

  addPlayer = (name: string) => repo.addPlayer(this.db, name, "#FF6FA3");

  async play(players: string[], darts: Landing[] = [T20, S5]) {
    const id = await repo.createMatch(this.db, DEFAULT_RULES, players);
    await repo.saveDarts(this.db, id, darts, true);
    return id;
  }

  matches = async () => (await repo.loadPlayersAndMatches(this.db)).matches;
  regulars = async () => (await repo.listPlayers(this.db)).filter(repo.isRegular);
}

async function settle(...devices: Device[]) {
  for (let round = 0; round < 3; round++) for (const device of devices) await device.sync();
}

async function expectSameContent(...devices: Device[]) {
  const [first, ...others] = await Promise.all(devices.map((d) => exportCopy(d.db)));
  for (const other of others) expect(other).toBe(first);
}

let cloud: FakeCloud;
let ipad: Device;
let iphone: Device;

beforeEach(async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  cloud = new FakeCloud();
  ipad = await Device.create(cloud);
  iphone = await Device.create(cloud);
});

describe("matches", () => {
  it("shows a match from the iPad on the iPhone, dart for dart", async () => {
    const mia = await ipad.addPlayer("Mia");
    await ipad.play([mia.id]);
    await ipad.sync();
    await iphone.sync();
    expect(await iphone.matches()).toEqual(await ipad.matches());
    expect((await iphone.matches())[0]?.darts).toEqual([T20, S5]);
    expect((await iphone.regulars()).map((p) => p.name)).toEqual(["Mia"]);
  });

  it("keeps what both devices played while apart", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    await iphone.play([(await iphone.addPlayer("Leo")).id]);
    await settle(ipad, iphone);
    expect(await ipad.matches()).toHaveLength(2);
    await expectSameContent(ipad, iphone);
  });

  it("stops uploading once every device has everything", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    await settle(ipad, iphone);
    const { writes } = cloud;
    await settle(ipad, iphone);
    expect(cloud.writes).toBe(writes);
  });

  it("leaves an open match on its device", async () => {
    const mia = await ipad.addPlayer("Mia");
    const open = await repo.createMatch(ipad.db, DEFAULT_RULES, [mia.id]);
    await repo.saveDarts(ipad.db, open, [T20], false);
    const finished = await ipad.play([mia.id]);
    await settle(ipad, iphone);
    expect((await iphone.matches()).map((m) => m.id)).toEqual([finished]);
    expect(await repo.latestOpenMatch(iphone.db)).toBeNull();
    expect((await repo.latestOpenMatch(ipad.db))?.darts).toEqual([T20]);
  });

  it("brings everything back after the app was deleted", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    const [setup] = await repo.listSetups(ipad.db);
    await repo.setFavorite(ipad.db, setup?.id ?? "", true);
    await repo.renameSetup(ipad.db, setup?.id ?? "", "Thursday crew");
    await ipad.sync();
    const reinstalled = await Device.create(cloud);
    await reinstalled.sync();
    await expectSameContent(ipad, reinstalled);
    expect(await repo.listSetups(reinstalled.db)).toMatchObject([{ name: "Thursday crew", favorite: true }]);
  });

  it("loses nothing when a restored backup shares the device's copy", async () => {
    const mia = await ipad.addPlayer("Mia");
    const open = await repo.createMatch(ipad.db, DEFAULT_RULES, [mia.id]);
    await ipad.sync();
    const restored = await Device.create(cloud);
    restored.state = { ...restored.state, device: ipad.state.device };
    await restored.sync();
    await restored.db.runAsync(
      "INSERT INTO matches (id, rules, player_ids, started_at) SELECT ?, ?, ?, ?",
      open,
      JSON.stringify(DEFAULT_RULES),
      JSON.stringify([mia.id]),
      1,
    );
    await repo.saveDarts(ipad.db, open, [T20], true);
    await restored.play([mia.id], [S5]);
    await settle(ipad, restored);
    expect(await ipad.matches()).toHaveLength(2);
    await expectSameContent(ipad, restored);
    const { writes } = cloud;
    await settle(ipad, restored);
    expect(cloud.writes).toBe(writes);
  });
});

it("uploads again when an older copy replaced its own", async () => {
  const mia = await ipad.addPlayer("Mia");
  await ipad.sync();
  const older = cloud.copies.get(ipad.state.device);
  if (!older) throw new Error("Expected a copy");
  await ipad.play([mia.id]);
  await ipad.sync();
  cloud.copies.set(ipad.state.device, { ...older, tag: "older" });
  await settle(ipad, iphone);
  expect(await iphone.matches()).toHaveLength(1);
});

it("keeps the real result when a match ends, is undone and goes on during a sync", async () => {
  const mia = await ipad.addPlayer("Mia");
  await settle(ipad, iphone);
  const id = await repo.createMatch(ipad.db, DEFAULT_RULES, [mia.id]);
  cloud.onList = async () => {
    matchesOnScreen.add(id);
    await repo.saveDarts(ipad.db, id, [T20], true);
  };
  await ipad.sync();
  cloud.onList = async () => {};
  matchesOnScreen.delete(id);
  await iphone.sync();
  expect(await iphone.matches()).toEqual([]);
  await repo.saveDarts(ipad.db, id, [T20, S5, T20], true);
  await settle(ipad, iphone);
  expect((await iphone.matches())[0]?.darts).toEqual([T20, S5, T20]);
  await expectSameContent(ipad, iphone);
});

it("fetches a finished match later when the same match is on screen", async () => {
  const mia = await ipad.addPlayer("Mia");
  await settle(ipad, iphone);
  const id = await repo.createMatch(ipad.db, DEFAULT_RULES, [mia.id]);
  await iphone.db.runAsync(
    "INSERT INTO matches (id, rules, player_ids, started_at) VALUES (?, ?, ?, 1)",
    id,
    JSON.stringify(DEFAULT_RULES),
    JSON.stringify([mia.id]),
  );
  iphone.update((state) => ({ ...state, device: ipad.state.device }));
  await repo.saveDarts(ipad.db, id, [T20, S5], true);
  await ipad.sync();
  matchesOnScreen.add(id);
  await iphone.sync();
  expect((await repo.latestOpenMatch(iphone.db))?.id).toBe(id);
  matchesOnScreen.delete(id);
  await settle(iphone, ipad);
  expect((await iphone.matches())[0]?.darts).toEqual([T20, S5]);
  await expectSameContent(ipad, iphone);
});

it("doesn't publish an undone finish when the match is left at that moment", async () => {
  const mia = await ipad.addPlayer("Mia");
  const id = await repo.createMatch(ipad.db, DEFAULT_RULES, [mia.id]);
  await repo.saveDarts(ipad.db, id, [T20], true);
  matchesOnScreen.add(id);
  const copy = exportCopy(ipad.db);
  void repo.saveDarts(ipad.db, id, [], false);
  matchesOnScreen.delete(id);
  expect(await copy).not.toContain(id);
});

describe("setups", () => {
  it("keeps a name when another device stars the setup later", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    await settle(ipad, iphone);
    const [here] = await repo.listSetups(ipad.db);
    const [there] = await repo.listSetups(iphone.db);
    await repo.renameSetup(ipad.db, here?.id ?? "", "Thursday crew");
    await repo.setFavorite(iphone.db, there?.id ?? "", true);
    await settle(ipad, iphone);
    expect(await repo.listSetups(ipad.db)).toMatchObject([{ name: "Thursday crew", favorite: true }]);
    await expectSameContent(ipad, iphone);
  });

  it("keeps a change made on a device whose clock is behind", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    const [here] = await repo.listSetups(ipad.db);
    await repo.setFavorite(ipad.db, here?.id ?? "", true);
    await settle(ipad, iphone);
    const [there] = await repo.listSetups(iphone.db);
    vi.spyOn(Date, "now").mockReturnValue(1000);
    await repo.setFavorite(iphone.db, there?.id ?? "", false);
    vi.mocked(Date.now).mockRestore();
    await settle(ipad, iphone);
    expect(await repo.listSetups(ipad.db)).toMatchObject([{ favorite: false }]);
  });
});

describe("players", () => {
  it("never brings a deleted player back, and keeps their matches", async () => {
    const mia = await ipad.addPlayer("Mia");
    await ipad.play([mia.id]);
    await settle(ipad, iphone);
    await repo.deletePlayer(iphone.db, mia.id);
    await repo.setPlayerColor(ipad.db, mia.id, "#5DB7F0");
    await settle(ipad, iphone);
    expect(await ipad.regulars()).toEqual([]);
    expect(await repo.listSetups(ipad.db)).toEqual([]);
    expect(await ipad.matches()).toHaveLength(1);
    await expectSameContent(ipad, iphone);
  });

  it("asks once whether a name on both devices is one person, and joins them everywhere", async () => {
    const here = await ipad.addPlayer("Mia");
    const there = await iphone.addPlayer("mia ");
    await ipad.play([here.id]);
    await iphone.play([there.id]);
    await settle(ipad, iphone);
    expect(await ipad.regulars()).toHaveLength(2);
    const question = await nextPersonQuestion(ipad.db);
    if (!question) throw new Error("Expected a question");
    expect(await nextPersonQuestion(iphone.db)).toEqual(question);

    await answerPersonQuestion(ipad.db, question, true);
    await settle(ipad, iphone);
    for (const device of [ipad, iphone]) {
      expect(await device.regulars()).toHaveLength(1);
      expect(await nextPersonQuestion(device.db)).toBeNull();
      expect(new Set((await device.matches()).flatMap((m) => m.playerIds)).size).toBe(1);
      expect(await repo.listSetups(device.db)).toHaveLength(1);
    }
    await expectSameContent(ipad, iphone);
  });

  it("keeps two people with one name apart and doesn't ask again", async () => {
    await ipad.addPlayer("Tom");
    await iphone.addPlayer("Tom");
    await settle(ipad, iphone);
    const question = await nextPersonQuestion(iphone.db);
    if (!question) throw new Error("Expected a question");
    await answerPersonQuestion(iphone.db, question, false);
    await settle(ipad, iphone);
    expect(await ipad.regulars()).toHaveLength(2);
    expect(await nextPersonQuestion(ipad.db)).toBeNull();
  });

  it("agrees when the devices answer differently", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    await iphone.play([(await iphone.addPlayer("Mia")).id]);
    await settle(ipad, iphone);
    const question = await nextPersonQuestion(ipad.db);
    if (!question) throw new Error("Expected a question");
    await answerPersonQuestion(ipad.db, question, true);
    await answerPersonQuestion(iphone.db, question, false);
    await settle(ipad, iphone);
    expect(await iphone.regulars()).toHaveLength(1);
    await expectSameContent(ipad, iphone);
  });

  it("keeps the person when one device deletes the duplicate while the other joins them", async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    await iphone.play([(await iphone.addPlayer("Mia")).id]);
    await settle(ipad, iphone);
    const question = await nextPersonQuestion(ipad.db);
    if (!question) throw new Error("Expected a question");
    await repo.deletePlayer(iphone.db, question.olderId);
    await answerPersonQuestion(ipad.db, question, true);
    await settle(ipad, iphone);
    expect((await ipad.regulars()).map((p) => p.id)).toEqual([question.newerId]);
    expect((await ipad.matches()).flatMap((m) => m.playerIds)).toEqual([question.newerId, question.newerId]);
    expect(await repo.listSetups(ipad.db)).toHaveLength(1);
    await expectSameContent(ipad, iphone);
  });

  it("deletes a joined person for good", async () => {
    await ipad.addPlayer("Mia");
    await iphone.addPlayer("Mia");
    await settle(ipad, iphone);
    const question = await nextPersonQuestion(ipad.db);
    if (!question) throw new Error("Expected a question");
    await answerPersonQuestion(ipad.db, question, true);
    await settle(ipad, iphone);
    await repo.deletePlayer(iphone.db, question.olderId);
    await settle(ipad, iphone);
    expect(await ipad.regulars()).toEqual([]);
    expect(await iphone.regulars()).toEqual([]);
  });

  it("counts a match started with a player who was just joined for the right person", async () => {
    await ipad.addPlayer("Mia");
    await iphone.addPlayer("Mia");
    await settle(ipad, iphone);
    const question = await nextPersonQuestion(ipad.db);
    if (!question) throw new Error("Expected a question");
    await answerPersonQuestion(ipad.db, question, true);
    await ipad.play([question.newerId]);
    await ipad.sync();
    expect((await ipad.matches())[0]?.playerIds).toEqual([question.olderId]);
  });

  it("agrees on a match between two selves, whatever order they were joined in", async () => {
    const oldest = await ipad.addPlayer("Mia");
    const first = await iphone.addPlayer("Mia");
    const second = await iphone.addPlayer("Mia");
    await iphone.play([first.id, second.id]);
    await settle(ipad, iphone);
    for (const newer of [first, second]) {
      await answerPersonQuestion(iphone.db, { name: "Mia", olderId: oldest.id, newerId: newer.id }, true);
    }
    await settle(ipad, iphone);
    expect((await ipad.matches())[0]?.playerIds).toEqual((await iphone.matches())[0]?.playerIds);
    await expectSameContent(ipad, iphone);
  });

  it("keeps a setup editable while its player is joined", async () => {
    await ipad.addPlayer("Mia");
    await iphone.play([(await iphone.addPlayer("Mia")).id]);
    await settle(ipad, iphone);
    const [before] = await repo.listSetups(iphone.db);
    const question = await nextPersonQuestion(iphone.db);
    if (!question) throw new Error("Expected a question");
    await answerPersonQuestion(iphone.db, question, true);
    await repo.renameSetup(iphone.db, before?.id ?? "", "Solo");
    expect(await repo.listSetups(iphone.db)).toMatchObject([{ name: "Solo", playerIds: [question.olderId] }]);
  });

  it("leaves a match both namesakes played in alone", async () => {
    const here = await ipad.addPlayer("Mia");
    const there = await iphone.addPlayer("Mia");
    await settle(ipad, iphone);
    await ipad.play([here.id, there.id]);
    const question = await nextPersonQuestion(ipad.db);
    if (!question) throw new Error("Expected a question");
    await answerPersonQuestion(ipad.db, question, true);
    await settle(ipad, iphone);
    expect((await iphone.matches())[0]?.playerIds).toEqual([here.id, there.id]);
    await expectSameContent(ipad, iphone);
  });

  it("doesn't ask about guests or about namesakes one device already knows", async () => {
    await ipad.addPlayer("Tom");
    await settle(ipad, iphone);
    await ipad.addPlayer("Tom");
    await repo.addGuest(ipad.db, (n) => `Guest ${n}`);
    await repo.addGuest(iphone.db, (n) => `Guest ${n}`);
    await settle(ipad, iphone);
    expect(await nextPersonQuestion(iphone.db)).toBeNull();
  });
});

describe("when iCloud doesn't play along", () => {
  beforeEach(async () => {
    await ipad.play([(await ipad.addPlayer("Mia")).id]);
    await ipad.sync();
  });

  it.each([
    ["full", "full"],
    ["unreachable", "unreachable"],
  ])("keeps scoring through %s and catches up later", async (failure, problem) => {
    await ipad.play([(await ipad.addPlayer("Leo")).id]);
    cloud.failure = failure;
    expect(await ipad.sync()).toBe(problem);
    cloud.failure = null;
    expect(await ipad.sync()).toBeNull();
    await iphone.sync();
    expect(await iphone.matches()).toHaveLength(2);
  });

  it("still gets matches from other devices while iCloud is full", async () => {
    await iphone.play([(await iphone.addPlayer("Leo")).id]);
    cloud.failure = "full";
    expect(await iphone.sync()).toBe("full");
    expect(await iphone.matches()).toHaveLength(2);
  });

  it("doesn't upload again after the copy was deleted, until asked to", async () => {
    await iphone.sync();
    await cloud.api.deleteAll();
    expect(await ipad.sync()).toBe("removed");
    expect(cloud.copies.size).toBe(0);
    expect(ipad.state.bytes).toBe(0);
    expect(await ipad.matches()).toHaveLength(1);

    ipad.update(startOver);
    expect(await ipad.sync()).toBeNull();
    expect(await iphone.sync()).toBe("removed");
  });

  it("doesn't move games into another Apple account by itself", async () => {
    cloud.account = "someone else";
    cloud.copies.clear();
    expect(await ipad.sync()).toBe("otherAccount");
    expect(cloud.copies.size).toBe(0);
  });

  it("waits while signed out and goes on after signing in", async () => {
    cloud.account = null;
    expect(await ipad.sync()).toBe("signedOut");
    cloud.account = "ruffy";
    expect(await ipad.sync()).toBeNull();
  });

  it("neither reads nor overwrites a copy from a newer app", async () => {
    const own = cloud.copies.get(ipad.state.device);
    if (!own) throw new Error("Expected a copy");
    cloud.copies.set(ipad.state.device, { ...own, tag: "newer", format: COPY_FORMAT + 1 });
    await ipad.play([(await ipad.addPlayer("Leo")).id]);
    expect(await ipad.sync()).toBe("updateFirst");
    expect(cloud.copies.get(ipad.state.device)?.tag).toBe("newer");
  });

  it("skips a damaged copy without touching its own matches", async () => {
    cloud.copies.set("broken", { tag: "broken", format: COPY_FORMAT, text: '{"players":[{}]}' });
    expect(await ipad.sync()).toBe("updateFirst");
    expect(await ipad.matches()).toHaveLength(1);
  });

  it("doesn't upload when saving was switched off meanwhile", async () => {
    const { writes } = cloud;
    await ipad.play([(await ipad.addPlayer("Leo")).id]);
    ipad.update((state) => ({ ...state, enabled: false }));
    await ipad.sync();
    expect(cloud.writes).toBe(writes);
  });

  describe("and this device never got its own copy saved", () => {
    beforeEach(async () => {
      await iphone.play([(await iphone.addPlayer("Leo")).id]);
      cloud.failure = "full";
      await iphone.sync();
      cloud.failure = null;
    });

    it("asks before saving to another Apple account", async () => {
      cloud.account = "someone else";
      cloud.copies.clear();
      expect(await iphone.sync()).toBe("otherAccount");
      expect(cloud.copies.size).toBe(0);
    });

    it("asks before saving again after everything was deleted", async () => {
      await cloud.api.deleteAll();
      expect(await iphone.sync()).toBe("removed");
      expect(cloud.copies.size).toBe(0);
    });
  });

  it("asks about the new account even when the copy is saved again", async () => {
    await cloud.api.deleteAll();
    await ipad.sync();
    cloud.account = "someone else";
    ipad.update(startOver);
    expect(await ipad.sync()).toBe("otherAccount");
    ipad.update(startOver);
    cloud.account = "a third person";
    expect(await ipad.sync()).toBe("otherAccount");
    cloud.account = "someone else";
    expect(await ipad.sync()).toBeNull();
  });
});

it("remembers its state across restarts", async () => {
  await ipad.sync();
  expect(parseCloudState(JSON.stringify(ipad.state), () => "new device")).toEqual(ipad.state);
});
