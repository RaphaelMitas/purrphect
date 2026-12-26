import { describe, expect, it } from "vitest";
import { type FormId, formIds, placeIds } from "@/game/config";
import { frameNamed } from "./atlas";
import { parcelsToTap, roomBeside } from "./belongings";
import { cameraFor } from "./camera";
import { drawBefore, drawBehind } from "./layout";
import { startReset } from "./reset";
import { catSpot } from "./scenery";
import { describe as describeWorld, newWorld, type Surroundings, setStill, step, type World } from "./world";

const ARMCHAIR = { picture: "stand/mouse/dollsArmchair", isLegendary: false };
const SAFE = { picture: "stand/raccoon/safe/1", isLegendary: true };

const quiet: Surroundings = {
  place: "alley",
  crew: ["mouse", "pigeon"],
  pairs: [],
  delivery: "",
  zoomies: false,
  ready: false,
  cosmic: [],
  waiting: 0,
  courier: "pigeon",
  shelf: [],
  sunny: false,
  kneads: false,
};

function start(some: Partial<Surroundings>, form: FormId = "kitten") {
  const world = newWorld("alley", form, 7);
  describeWorld(world, { ...quiet, ...some });
  return world;
}

function run(world: World, seconds: number) {
  let deliveries = 0;
  let before = world.stacked ?? 0;
  for (let time = 0; time < seconds * 1000; time += 16) {
    const { stacked } = step(world, 16);
    if (stacked > before) deliveries++;
    before = stacked;
  }
  return deliveries;
}

const shown = (world: World) => [...drawBehind(world), ...drawBefore(world)].length;

describe("a parcel", () => {
  it("that came while nobody looked is already there", () => {
    expect(shown(start({ waiting: 2 }))).toBe(2);
  });

  it("is carried in by its courier and put down once", () => {
    const world = start({});
    describeWorld(world, { ...quiet, waiting: 1 });
    expect(shown(world)).toBe(0);
    run(world, 1);
    expect(world.walkers.find(({ cargo }) => cargo)?.id).toBe("pigeon");
    expect(run(world, 25)).toBe(1);
    expect(shown(world)).toBe(1);
  });

  it("still arrives when nobody is hired, when nothing may move, and after a new place sent everyone away", () => {
    const alone = start({ crew: [] });
    describeWorld(alone, { ...quiet, crew: [], waiting: 1 });
    run(alone, 1);
    const calm = start({});
    setStill(calm, true);
    describeWorld(calm, { ...quiet, waiting: 1 });
    expect(run(calm, 1)).toBe(1);
    const moved = start({});
    describeWorld(moved, { ...quiet, waiting: 1 });
    run(moved, 2);
    describeWorld(moved, { ...quiet, waiting: 1, place: "livingRoom" });
    run(moved, 25);
    expect([alone, calm, moved].map(shown)).toEqual([1, 1, 1]);
  });
});

it("leaves her whole body to petting, however high the parcels are piled", () => {
  for (const form of formIds) {
    for (const place of placeIds) {
      const cat = catSpot(place, form);
      const { w, anchorX } = frameNamed(`cat/${form}/idle/0`);
      const { left, right, top, bottom } = parcelsToTap(place, form, 5);
      const isBesideHer = right <= cat.x - anchorX || left >= cat.x - anchorX + w;
      expect(isBesideHer || top >= cat.y).toBe(true);
      expect(bottom - top).toBeGreaterThan(5);
    }
  }
});

describe("the finds beside her", () => {
  it("fall with everything else, the legendary last, and are carried back", () => {
    const world = start({ shelf: [SAFE, ARMCHAIR], crew: ["mouse"] });
    startReset(world, "nextLife");
    const drops: string[] = [];
    const before = drawBehind(world);
    while (world.resetting && !world.resetting.revealed) {
      step(world, 16);
      drawBehind(world).forEach(({ top }, i) => {
        const name = i === 0 ? "safe" : "armchair";
        if (top > (before[i]?.top ?? 0) + 60 && !drops.includes(name)) drops.push(name);
      });
    }
    expect(drops).toEqual(["armchair", "safe"]);
    expect(shown(world)).toBe(0);
    run(world, 40);
    expect(shown(world)).toBe(2);
  });

  it("are reported as back exactly once, also when motion is reduced on the way", () => {
    for (const calmAfter of [Number.POSITIVE_INFINITY, 1, 7]) {
      const world = start({ shelf: [SAFE, ARMCHAIR], crew: ["mouse"] });
      startReset(world, "nextLife");
      let tidied = 0;
      for (let time = 0; time < 50_000; time += 16) {
        if (Math.abs(time - calmAfter * 1000) < 8) setStill(world, true);
        if (step(world, 16).tidied) tidied++;
      }
      expect(tidied).toBe(1);
    }
  });

  it("stay in sight beside every form on a phone", () => {
    for (const form of formIds) {
      const half = 402 / 2 / cameraFor(form, 402, 430, 3).scale;
      for (const { x } of roomBeside(form).finds) expect(Math.abs(x) + 7).toBeLessThan(half);
    }
  });
});
