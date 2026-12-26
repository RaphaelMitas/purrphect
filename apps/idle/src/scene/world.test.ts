import { describe, expect, it } from "vitest";
import { type FollowerId, followerIds, formIds } from "@/game/config";
import { clipLength, frameNamed } from "./atlas";
import { cameraFor } from "./camera";
import { drawCat, drawEffects, drawLight, drawWalkers } from "./layout";
import { VIEW } from "./scenery";
import { drawKneading, drawPawprint, drawSunbeam, drawSunOnTheFloor } from "./wearing";
import {
  describe as describeWorld,
  invite,
  newWorld,
  petted,
  skipToBurst,
  startEvolution,
  step,
  type World,
} from "./world";

const start = () => newWorld("alley", "kitten", 7);

function run(world: World, ms: number, moment: "revealed" | "settled" = "revealed") {
  let times = 0;
  for (let time = 0; time < ms; time += 16) if (step(world, 16)[moment]) times++;
  return times;
}

describe("the evolution", () => {
  const moment = clipLength("cat/loaf/evolve");

  it("reveals the new form exactly once and then ends", () => {
    const world = start();
    startEvolution(world, "loaf");
    expect(run(world, moment + 200)).toBe(1);
    expect(world.form).toBe("loaf");
    expect(world.evolving).toBeNull();
  });

  it("settles once, also after a tap skipped to the burst", () => {
    const world = start();
    startEvolution(world, "loaf");
    run(world, 100);
    skipToBurst(world);
    expect(run(world, moment, "settled")).toBe(1);
  });

  it("shows the light behind her only while it lasts", () => {
    const world = start();
    startEvolution(world, "loaf");
    run(world, 500);
    expect(drawLight(world)).toHaveLength(1);
    run(world, moment);
    expect(drawLight(world)).toHaveLength(0);
  });

  it.each(formIds)("draws %s in every pose", (form) => {
    const world = newWorld("moon", form, 7);
    for (const action of ["idle", "pet", "habit"] as const) expect(drawCat({ ...world, action })).toHaveLength(1);
  });

  it("keeps glowing afterwards when the next goal is already reached", () => {
    const world = start();
    describeWorld(world, {
      place: "alley",
      crew: [],
      pairs: [],
      delivery: "",
      zoomies: false,
      ready: true,
      cosmic: [],
      waiting: 0,
      courier: null,
      shelf: [],
      sunny: false,
      kneads: false,
    });
    startEvolution(world, "loaf");
    run(world, moment + 200);
    expect(world.ready).toBe(true);
  });

  it("jumps to the burst when tapped", () => {
    const world = start();
    startEvolution(world, "loaf");
    run(world, 100);
    skipToBurst(world);
    expect(run(world, 200)).toBe(1);
  });

  it("is a short fade with reduced motion", () => {
    const world = { ...start(), still: true };
    startEvolution(world, "loaf");
    expect(run(world, 400)).toBe(1);
    expect(world.evolving).toBeNull();
  });
});

describe("what she wears", () => {
  it("kneads without starting over for as long as she is petted, and then stops", () => {
    const world = { ...start(), kneads: true };
    for (let i = 0; i < 8; i++) {
      petted(world, "+1");
      run(world, 900);
      expect(world.action).toBe("knead");
    }
    expect(world.actionTime).toBeGreaterThan(7000);
    run(world, 1000);
    expect(world.action).toBe("idle");
  });

  it("holds still while kneading with reduced motion", () => {
    const world = { ...start(), kneads: true, still: true };
    petted(world, "+1");
    const first = drawKneading(world);
    run(world, 500);
    expect(first).toHaveLength(1);
    expect(drawKneading(world)).toEqual(first);
  });

  it.each(formIds)("shows %s once, kneading or not, with pawprints where her own paws hardly show", (form) => {
    const world = { ...newWorld("hall", form, 7), kneads: true };
    expect([drawCat(world).length, drawKneading(world).length]).toEqual([1, 0]);
    petted(world, "+1");
    expect([drawCat(world).length, drawKneading(world).length]).toEqual([0, 1]);
    expect(drawPawprint(world)).toHaveLength(form === "loaf" || form === "household" ? 1 : 0);
  });

  it("has no sunbeam on her while she changes", () => {
    const world = { ...start(), sunny: true };
    const sun = () => [...drawSunbeam(world), ...drawSunOnTheFloor(world)];
    expect(sun()).toHaveLength(2);
    startEvolution(world, "loaf");
    expect(sun()).toEqual([]);
  });
});

describe("followers", () => {
  it("walk in, hand over what they carry, and leave", () => {
    const world = start();
    world.crew = ["mouse"];
    world.delivery = "+12";
    const seen = new Set<string>();
    let popups = 0;
    for (let time = 0; time < 15_000; time += 16) {
      step(world, 16);
      for (const { phase } of world.walkers) seen.add(phase);
      popups = Math.max(popups, world.popups.length);
    }
    expect([...seen].toSorted()).toEqual(["in", "out", "waiting"]);
    expect(popups).toBe(1);
  });

  it.each(followerIds.filter((id) => id !== "human"))("%s faces the way it walks, in and out", (id) => {
    const world = start();
    world.crew = [id];
    while (world.walkers.length === 0) step(world, 16);
    const inwards = (world.walkers[0]?.from ?? 0) < 0 ? 1 : -1;
    const outwards = inwards === 1 ? -1 : 1;
    expect(drawWalkers(world, inwards)).toHaveLength(1);
    expect(drawWalkers(world, outwards)).toHaveLength(0);
    while (world.walkers[0]?.phase !== "out") step(world, 16);
    expect(drawWalkers(world, inwards)).toHaveLength(0);
    expect(drawWalkers(world, outwards)).toHaveLength(1);
  });

  it.each(formIds)("lets the human walk up to %s, stay, and pat her without any numbers or hearts", (form) => {
    const world = newWorld("hall", form, 7);
    world.crew = ["human"];
    run(world, 6000);
    const resting = drawCat(world)[0]?.frame;
    const poses = new Set([resting]);
    for (let time = 0; time < 3000; time += 16) {
      step(world, 16);
      poses.add(drawCat(world)[0]?.frame);
      expect(world.popups).toHaveLength(0);
      expect(world.particles).toHaveLength(0);
    }
    expect(world.walkers).toHaveLength(1);
    expect(poses).toContain(frameNamed(`cat/${form}/pet/0`));
  });

  it("bring invited guests first, and friends are glad to see each other", () => {
    const world = start();
    world.crew = [...followerIds];
    world.pairs = ["chase"];
    invite(world, ["dog", "rabbit"]);
    const arrivals: FollowerId[] = [];
    let hearts = 0;
    for (let time = 0; time < 9000; time += 16) {
      step(world, 16);
      for (const { id } of world.walkers) if (id !== "human" && !arrivals.includes(id)) arrivals.push(id);
      hearts = Math.max(hearts, world.particles.filter(({ sprite }) => sprite === "fx/heart").length);
    }
    expect(arrivals.slice(0, 2)).toEqual(["dog", "rabbit"]);
    expect(hearts).toBeGreaterThan(0);
  });

  it("let invited guests take over the lanes when nobody may walk", () => {
    const world = { ...start(), still: true };
    world.crew = ["mouse", "pigeon", "raccoon", "human", "dog", "rabbit"];
    run(world, 20_000);
    invite(world, ["dog", "rabbit"]);
    run(world, 20_000);
    expect(world.walkers.map(({ id }) => id)).toEqual(expect.arrayContaining(["human", "dog", "rabbit"]));
  });

  it("stand still with reduced motion", () => {
    const world = { ...start(), still: true };
    world.crew = ["mouse"];
    run(world, 3000);
    const before = world.walkers[0]?.x;
    run(world, 3000);
    expect(before).toBeDefined();
    expect(world.walkers[0]?.x).toBe(before);
  });
});

it("never shows more than eight popups however fast she is petted", () => {
  const world = start();
  for (let i = 0; i < 30; i++) petted(world, "+1");
  expect(world.popups).toHaveLength(8);
  expect(drawEffects(world, 50).length).toBeLessThanOrEqual(120);
});

it("keeps long popups between the edges of the screen", () => {
  const world = start();
  petted(world, "+7.8e3092");
  const reach = 50;
  for (const { frame, left } of drawEffects(world, reach).filter(({ frame }) => frame.h < 20)) {
    expect(left).toBeGreaterThanOrEqual(-reach);
    expect(left + frame.w).toBeLessThanOrEqual(reach);
  }
});

it.each([1, 1.5, 2, 2.625, 3, 3.5])("lands on whole physical pixels at density %s", (density) => {
  for (const [width, height] of [
    [390, 458],
    [411, 520],
    [320, 308],
    [1024, 742],
    [683, 1024],
    [1366, 556],
  ] as const) {
    for (const form of ["kitten", "eclipse"] as const) {
      const { scale, x, y } = cameraFor(form, width, height, density);
      for (const value of [scale, x, y]) expect(value * density).toBeCloseTo(Math.round(value * density), 6);
      expect(VIEW.width * scale).toBeGreaterThanOrEqual(width);
      expect(VIEW.bottom * scale).toBeGreaterThanOrEqual(height);
    }
  }
});
