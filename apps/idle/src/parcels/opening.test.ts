import { describe, expect, it } from "vitest";
import type { Rarity } from "@/game/config";
import type { OpenedFind, OpenedParcel } from "@/game/parcels";
import { findsInOrder } from "./inOrder";
import { goOn, type Opening, sealed, step, tearOpen, touchDown, touchMove, touchUp } from "./opening";
import { type Cue, timetableFor } from "./timing";

const FRAME = 1000 / 60;
const STRIP = 300;
const CLIMB = [420, 340, 130, 80, 100, 70, 620, 90, 260, 130, 700, 160, 1100];

const find = (rarity: Rarity): OpenedFind => ({
  id: "mouse/button",
  rarity,
  rank: 1,
  rankedUp: false,
  isNew: false,
  copies: 2,
  copiesForNextRank: 4,
});
const parcel = (last: Rarity): OpenedParcel => ({
  number: 9,
  finds: [find("common"), find("common"), find(last)],
  incomeFactor: 1.1,
  untilEpic: 5,
  untilLegendary: 20,
});
const tableOf = (last: Rarity, isFirstEver = false) =>
  timetableFor(parcel(last).finds, { many: false, isFirstEver, climb: CLIMB });

function play(opening: Opening, until: Opening["phase"], table = tableOf("rare"), act?: (elapsed: number) => void) {
  const heard: Cue[] = [];
  let elapsed = 0;
  while (opening.phase !== until && elapsed < 20_000) {
    act?.(elapsed);
    heard.push(...step(opening, FRAME, table, false));
    elapsed += FRAME;
  }
  return { elapsed, heard };
}

const rested = () => {
  const opening = sealed(7);
  opening.age = 1000;
  return opening;
};

describe("the tear", () => {
  it("ignores a tap that was still meant for her", () => {
    const opening = sealed(7);
    const table = tableOf("rare");
    for (let time = 0; time < 600; time += FRAME) {
      step(opening, FRAME, table, false);
      if (time > 100) {
        touchDown(opening, 100, time);
        touchUp(opening, table);
      }
    }
    expect(opening.tearsAlone).toBe(false);
    for (let time = 0; time < 200; time += FRAME) step(opening, FRAME, table, false);
    touchDown(opening, 100, 800);
    touchUp(opening, table);
    expect(opening.tearsAlone).toBe(true);
  });

  it("follows the finger back and forth until it gives", () => {
    const opening = rested();
    touchDown(opening, 100, 0);
    const pulledTo = (x: number, at: number) => {
      touchMove(opening, x, at, STRIP);
      for (let i = 0; i < 12; i++) step(opening, FRAME, tableOf("rare"), false);
      return opening.torn;
    };
    const far = pulledTo(220, 200);
    const back = pulledTo(150, 400);
    expect(far).toBeGreaterThan(back);
    expect(back).toBeGreaterThan(0.1);
    expect(opening.phase).toBe("sealed");
    pulledTo(320, 600);
    expect(opening.phase).toBe("opening");
  });

  it("opens by a flick to either side", () => {
    for (const to of [40, 180]) {
      const opening = rested();
      touchDown(opening, 100, 0);
      touchMove(opening, 100 + (to - 100) / 2, 16, STRIP);
      touchMove(opening, to, 32, STRIP);
      step(opening, FRAME, tableOf("rare"), false);
      touchUp(opening, tableOf("rare"));
      expect(play(opening, "opening").heard).toContain("give");
    }
  });

  it("relaxes but keeps some of the way when let go too early", () => {
    const opening = rested();
    touchDown(opening, 100, 0);
    touchMove(opening, 190, 900, STRIP);
    for (let i = 0; i < 30; i++) step(opening, FRAME, tableOf("rare"), false);
    const before = opening.torn;
    touchUp(opening, tableOf("rare"));
    for (let i = 0; i < 60; i++) step(opening, FRAME, tableOf("rare"), false);
    expect(opening.phase).toBe("sealed");
    expect(opening.torn).toBeLessThan(before);
    expect(opening.torn).toBeGreaterThan(before * 0.4);
  });

  it("opens by a tap and by a screen reader action", () => {
    const tapped = rested();
    touchDown(tapped, 100, 0);
    touchUp(tapped, tableOf("rare"));
    const activated = rested();
    tearOpen(activated);
    for (const opening of [tapped, activated]) expect(play(opening, "opening").elapsed).toBeLessThan(700);
  });
});

describe("the timing", () => {
  it.each([
    ["rare", 2100, 2700],
    ["epic", 2300, 3000],
    ["legendary", 3000, 3700],
  ] as const)("shows a %s parcel in the promised time after the paper gives", (rarity, from, to) => {
    const { endsAt } = tableOf(rarity);
    expect(endsAt).toBeGreaterThan(from);
    expect(endsAt).toBeLessThan(to);
  });

  it("takes its time only for the very first parcel", () => {
    expect(tableOf("epic", true).endsAt).toBeGreaterThan(5500);
    expect(tableOf("epic", true).endsAt).toBeLessThan(8000);
  });

  it("gives nothing away before the other cards have turned", () => {
    for (const rarity of ["rare", "epic", "legendary"] as const) {
      const { cards } = tableOf(rarity);
      const [first, second, last] = cards;
      const alike = tableOf("rare").cards;
      expect([first, second]).toEqual(alike.slice(0, 2));
      expect(last?.hintAt).toBe(alike[2]?.hintAt);
      expect(last?.hintAt).toBeGreaterThan((second?.turnAt ?? 0) + (second?.turnMs ?? 0));
    }
  });

  it.each(["rare", "epic", "legendary"] as const)(
    "finishes a %s parcel in under a second while a finger holds",
    (rarity) => {
      const opening = rested();
      touchDown(opening, 100, 0);
      const { elapsed, heard } = play(opening, "shown", tableOf(rarity));
      expect(elapsed).toBeLessThan(1000);
      expect(heard.filter((cue) => cue.startsWith("reveal"))).toHaveLength(1);
    },
  );

  it("does not rush because the finger that tore is still down", () => {
    const opening = rested();
    touchDown(opening, 100, 0);
    touchMove(opening, 380, 200, STRIP);
    expect(play(opening, "shown").elapsed).toBeGreaterThan(2000);
  });

  it("opens three parcels in about two seconds, best finds last", () => {
    const parcels = [parcel("legendary"), parcel("rare"), parcel("epic")];
    const finds = findsInOrder(parcels);
    expect(finds.map(({ rarity }) => rarity).slice(-3)).toEqual(["rare", "epic", "legendary"]);
    expect(timetableFor(finds, { many: true, isFirstEver: false, climb: CLIMB }).endsAt).toBeLessThan(2100);
  });
});

describe("a new epic or legendary", () => {
  const treasure = (rarity: Rarity): OpenedFind => ({ ...find(rarity), isNew: true, copies: 1 });
  const glowsFor = (opening: Opening, table: ReturnType<typeof tableOf>, index: number, act?: () => void) => {
    const card = table.cards[index];
    let glows = 0;
    play(opening, "shown", table, () => {
      act?.();
      if (card && opening.clock >= card.hintAt && opening.clock < card.labelAt) glows += FRAME;
    });
    return glows;
  };
  const tap = (opening: Opening, table: ReturnType<typeof tableOf>) => {
    touchDown(opening, 100, 0);
    touchUp(opening, table);
  };

  it.each(["epic", "legendary"] as const)("is seen turning, however much a finger hurries a %s parcel", (rarity) => {
    const table = timetableFor([find("common"), find("common"), treasure(rarity)], {
      many: false,
      isFirstEver: false,
      climb: CLIMB,
    });
    const held = rested();
    touchDown(held, 100, 0);
    expect(glowsFor(held, table, 2)).toBeGreaterThan(500);
    const tapped = rested();
    expect(glowsFor(tapped, table, 2, () => tap(tapped, table))).toBeGreaterThan(500);
  });

  it("steps forward when three parcels are opened together, each one on its own", () => {
    const finds = [
      ...Array.from({ length: 6 }, () => find("common")),
      treasure("epic"),
      treasure("epic"),
      treasure("legendary"),
    ];
    const table = timetableFor(finds, { many: true, isFirstEver: false, climb: CLIMB });
    const moments = table.cards.flatMap(({ moment }) => (moment ? [moment] : []));
    expect(moments).toHaveLength(3);
    for (const [i, { from }] of moments.entries()) expect(from).toBeGreaterThan(moments[i - 1]?.until ?? 0);
    for (const index of [6, 7, 8]) {
      const held = rested();
      touchDown(held, 100, 0);
      expect(glowsFor(held, table, index)).toBeGreaterThan(1200);
    }
  });
});

describe("the result", () => {
  it("stays until it is tapped, and not by a tap that came too early", () => {
    const table = tableOf("rare");
    const opening = rested();
    tearOpen(opening);
    play(opening, "shown", table);
    touchDown(opening, 100, 0);
    touchUp(opening, table);
    expect(opening.phase).toBe("shown");
    play(opening, "boxing", table, (elapsed) => {
      if (elapsed < 10_000) return;
      touchDown(opening, 100, 0);
      touchUp(opening, table);
    });
    expect(play(opening, "done", table).heard).toEqual(["hop", "done"]);
    expect(opening.clock, "the labels stay gone").toBeGreaterThanOrEqual(table.box.endsAt);
  });

  it("lets her climb into the box, longer the first time", () => {
    const lasts = (isFirstEver: boolean) => {
      const opening = { ...rested(), phase: "shown" as const };
      goOn(opening);
      return play(opening, "done", tableOf("rare", isFirstEver)).elapsed;
    };
    expect(lasts(false)).toBeLessThan(1800);
    expect(lasts(true)).toBeGreaterThan(3500);
  });
});

it("says when she starts to climb into the box, so that nothing stays in front of her", () => {
  const opening = rested();
  tearOpen(opening);
  play(opening, "shown");
  goOn(opening);
  expect(play(opening, "done").heard).toEqual(["boxing", "hop", "done"]);
});
