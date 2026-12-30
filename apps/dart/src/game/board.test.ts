import { describe, expect, it } from "vitest";
import { hitTest, segmentCenter } from "./board";
import type { Segment } from "./segments";

describe("board hit test", () => {
  it("maps finger positions to segments", () => {
    expect(hitTest(0, 0).segment).toBe("Bull");
    expect(hitTest(0, -20).segment).toBe("25");
    expect(hitTest(0, -115).segment).toBe("T20");
    expect(hitTest(0, -185).segment).toBe("D20");
    expect(hitTest(0, -60).segment).toBe("S20");
    expect(hitTest(0, -215).segment).toBe("Miss");
    expect(hitTest(115, 0).segment).toBe("T6");
    expect(hitTest(0, 185).segment).toBe("D3");
  });

  it("knows which half of a single was hit, and that nothing else has halves", () => {
    expect(hitTest(0, -60)).toEqual({ segment: "S20", half: "inner" });
    expect(hitTest(0, -150)).toEqual({ segment: "S20", half: "outer" });
    for (const y of [0, -20, -115, -185, -215]) expect(hitTest(0, y).half).toBeNull();
  });

  it("round-trips segment centers", () => {
    const segments: Segment[] = ["T19", "D12", "S5", "D16", "25", "Bull"];
    for (const s of segments) expect(hitTest(...segmentCenter(s)).segment).toBe(s);
  });
});
