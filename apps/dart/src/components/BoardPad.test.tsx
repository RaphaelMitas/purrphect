import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Half, Segment } from "@/game/segments";
import { BoardPad } from "./BoardPad";

const PAD = { left: 12, top: 300, width: 400, height: 232 };
const TREBLE_20 = [0, -57.5] as const;
const DOUBLE_20 = [0, -92.5] as const;
const INNER_20 = [0, -30] as const;
const OUTER_20 = [0, -75] as const;
const NUMBER_RING = [0, -110] as const;
const MARGIN = [-190, 0] as const;
const BELOW_PAD = [0, PAD.height] as const;

async function renderBoard() {
  const onDart = jest.fn<(segment: Segment, half: Half | null) => void>();
  await render(
    <BoardPad
      plan={[]}
      last="T20"
      onDart={(dart) => onDart(dart.segment, dart.half)}
      onUndo={() => {}}
      onSwitch={() => {}}
    />,
  );
  const touch = (name: string, [dx, dy]: readonly [number, number], identifier = 0) =>
    fireEvent(screen.getByTestId("board"), name, {
      currentTarget: { getBoundingClientRect: () => PAD },
      nativeEvent: {
        changedTouches: [
          {
            identifier,
            pageX: PAD.left + PAD.width / 2 + dx,
            pageY: PAD.top + PAD.height / 2 + dy,
          },
        ],
      },
    });
  return { onDart, touch };
}

describe("BoardPad touch", () => {
  it("scores the segment under the finger on release, scaled to the board size", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", TREBLE_20);
    expect(onDart).not.toHaveBeenCalled();
    await touch("touchEnd", TREBLE_20);

    expect(onDart.mock.calls).toEqual([["T20", null]]);
  });

  it("says which half of a single the finger lifted from", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", OUTER_20);
    await touch("touchEnd", OUTER_20);
    await touch("touchStart", OUTER_20);
    await touch("touchMove", INNER_20);
    await touch("touchEnd", INNER_20);

    expect(onDart.mock.calls).toEqual([
      ["S20", "outer"],
      ["S20", "inner"],
    ]);
  });

  it("scores where the finger lifts after sliding", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", TREBLE_20);
    await touch("touchMove", DOUBLE_20);
    await touch("touchEnd", DOUBLE_20);

    expect(onDart.mock.calls).toEqual([["D20", null]]);
  });

  it("throws a miss anywhere around the board", async () => {
    const { onDart, touch } = await renderBoard();

    for (const spot of [NUMBER_RING, MARGIN]) {
      await touch("touchStart", spot);
      await touch("touchEnd", spot);
    }

    expect(onDart.mock.calls).toEqual([
      ["Miss", null],
      ["Miss", null],
    ]);
  });

  it("throws nothing when the finger lifts outside the pad", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", TREBLE_20);
    await touch("touchMove", BELOW_PAD);
    await touch("touchEnd", BELOW_PAD);

    expect(onDart).not.toHaveBeenCalled();
  });

  it("drops the aim when the touch is taken away", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", TREBLE_20);
    expect(screen.getByText("60")).toBeOnTheScreen();
    await touch("touchCancel", TREBLE_20);

    expect(screen.queryByText("60")).toBeNull();
    expect(onDart).not.toHaveBeenCalled();
  });

  it("scores taps while a thumb rests beside the board, and nothing for the thumb", async () => {
    const { onDart, touch } = await renderBoard();
    const thumb = 1;

    await touch("touchStart", MARGIN, thumb);
    await touch("touchStart", TREBLE_20);
    await touch("touchMove", MARGIN, thumb);
    await touch("touchEnd", TREBLE_20);
    await touch("touchEnd", MARGIN, thumb);

    await touch("touchStart", MARGIN, thumb);
    await touch("touchStart", NUMBER_RING);
    await touch("touchEnd", NUMBER_RING);
    expect(onDart.mock.calls).toEqual([
      ["T20", null],
      ["Miss", null],
    ]);
    await touch("touchEnd", MARGIN, thumb);

    expect(onDart).toHaveBeenCalledTimes(2);
  });

  it("keeps the aim when another finger brushes the margin or lands outside the pad", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", TREBLE_20);
    await touch("touchStart", MARGIN, 1);
    await touch("touchStart", BELOW_PAD, 2);
    await touch("touchEnd", MARGIN, 1);
    expect(onDart).not.toHaveBeenCalled();
    await touch("touchEnd", TREBLE_20);

    expect(onDart.mock.calls).toEqual([["T20", null]]);
  });

  it("throws nothing for a resting thumb once another control was tapped, a touch Android sends to the pad", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", MARGIN);
    await touch("touchStart", BELOW_PAD, 1);
    await touch("touchEnd", BELOW_PAD, 1);
    await touch("touchEnd", MARGIN);

    expect(onDart).not.toHaveBeenCalled();
  });

  it("throws nothing for a resting thumb once a dart was undone", async () => {
    const { onDart, touch } = await renderBoard();

    await touch("touchStart", MARGIN);
    await fireEvent.press(screen.getByRole("button", { name: "Undo T20" }));
    await touch("touchEnd", MARGIN);

    expect(onDart).not.toHaveBeenCalled();
  });
});
