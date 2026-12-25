import { describe, expect, it } from "vitest";
import { formIds } from "@/game/config";
import { drawCat, drawEffects, drawLight } from "./layout";
import { placeFall, type Reset, shakeOf, skipReset, startReset } from "./reset";
import { VIEW } from "./scenery";
import { newWorld, petted, setStill, startEvolution, step, type World } from "./world";

const FRAME = 16;
const LONG_ENOUGH = 6000;
const REACH = 60;

function run(world: World, ms: number, watch: (world: World) => void = () => {}) {
  let reveals = 0;
  for (let time = 0; time < ms; time += FRAME) {
    if (step(world, FRAME).revealed) reveals++;
    watch(world);
  }
  return reveals;
}

function resetting(kind: Reset, form: World["form"] = "household") {
  const world = newWorld("hall", form, 7);
  startReset(world, kind);
  return world;
}

describe.each(["nextLife", "newUniverse"] as const)("the start of a %s", (kind) => {
  it.each(formIds)("turns %s into a kitten exactly once and then ends", (form) => {
    const world = resetting(kind, form);
    const reveals = run(world, LONG_ENOUGH, () => {
      expect(drawCat(world)).toHaveLength(1);
      expect(drawEffects(world, REACH).length).toBeLessThanOrEqual(120);
    });
    expect(reveals).toBe(1);
    expect(world).toMatchObject({ form: "kitten", resetting: null, particles: [] });
  });

  it("clatters once, unless it was skipped before", () => {
    const clatters = (world: World) => {
      let heard = 0;
      for (let time = 0; time < LONG_ENOUGH; time += FRAME) if (step(world, FRAME).clatters) heard++;
      return heard;
    };
    const skipped = resetting(kind);
    skipReset(skipped);
    expect([clatters(resetting(kind)), clatters(skipped)]).toEqual([1, 0]);
  });

  it("can be skipped at any moment", () => {
    const world = resetting(kind);
    run(world, 100);
    skipReset(world);
    expect(run(world, FRAME)).toBe(1);
  });

  it("shows the pile and then the kitten with reduced motion", () => {
    const world = { ...resetting(kind), still: true };
    expect(drawEffects(world, REACH)).toHaveLength(1);
    const reveals = run(world, 1100, () => {
      expect([shakeOf(world), placeFall(world)]).toEqual([0, 0]);
      expect(drawLight(world)).toEqual([]);
      expect(world.particles).toEqual([]);
    });
    expect(reveals).toBe(1);
    expect(world.resetting).toBeNull();
  });
});

it.each([true, false])("still turns her into a kitten once when reduced motion becomes %s halfway", (still) => {
  const world = resetting("nextLife");
  setStill(world, !still);
  run(world, still ? 2000 : 500);
  setStill(world, still);
  expect(run(world, LONG_ENOUGH)).toBe(1);
  expect(world).toMatchObject({ form: "kitten", resetting: null });
});

it("drops the place only for a new universe and puts it back", () => {
  const lowest = (kind: Reset) => {
    let fallen = 0;
    const world = resetting(kind);
    run(world, LONG_ENOUGH, () => {
      fallen = Math.max(fallen, placeFall(world));
    });
    expect(placeFall(world)).toBe(0);
    return fallen;
  };
  expect(lowest("nextLife")).toBe(0);
  expect(lowest("newUniverse")).toBe(VIEW.height);
});

it("finishes an evolution that was still running", () => {
  const world = newWorld("hall", "duvet", 7);
  startEvolution(world, "household");
  startReset(world, "nextLife");
  expect(world).toMatchObject({ form: "household", evolving: null });
  expect(run(world, LONG_ENOUGH)).toBe(1);
});

it("ignores petting until it is over", () => {
  const world = resetting("nextLife");
  petted(world, "+1");
  expect(world.popups).toHaveLength(0);
});
