import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { Segment } from "@/game/segments";
import { BoardPad } from "./BoardPad";

const WIDTH = 400;
const HEIGHT = 232;
const PAD_LEFT = 12;
const PAD_TOP = 300;
const TREBLE_20 = [0, -57.5] as const;
const DOUBLE_20 = [0, -92.5] as const;
const NUMBER_RING = [0, -110] as const;
const MARGIN = [-190, 0] as const;
const BELOW_PAD = [0, HEIGHT] as const;

async function renderBoard() {
  const onDart = jest.fn<(segment: Segment) => void>();
  await render(<BoardPad plan={[]} last={undefined} onDart={onDart} onUndo={() => {}} />);
  const board = screen.getByTestId("board");
  await fireEvent(board, "layout", { nativeEvent: { layout: { x: 0, y: 0, width: WIDTH, height: HEIGHT } } });
  const finger =
    (identifier: number) =>
    (name: string, [dx, dy]: readonly [number, number], viewUnderFinger = { left: PAD_LEFT, top: PAD_TOP }) => {
      const pageX = PAD_LEFT + WIDTH / 2 + dx;
      const pageY = PAD_TOP + HEIGHT / 2 + dy;
      const locationX = pageX - viewUnderFinger.left;
      const locationY = pageY - viewUnderFinger.top;
      return fireEvent(board, name, {
        nativeEvent: { changedTouches: [{ identifier, pageX, pageY, locationX, locationY }] },
      });
    };
  return { onDart, finger };
}

describe("BoardPad touch", () => {
  it("scores the segment under the finger on release, scaled to the board size", async () => {
    const { onDart, finger } = await renderBoard();
    const touch = finger(0);

    await touch("touchStart", TREBLE_20);
    expect(onDart).not.toHaveBeenCalled();
    await touch("touchEnd", TREBLE_20);

    expect(onDart.mock.calls).toEqual([["T20"]]);
  });

  it("scores where the finger lifts after sliding", async () => {
    const { onDart, finger } = await renderBoard();
    const touch = finger(0);

    await touch("touchStart", TREBLE_20);
    await touch("touchMove", DOUBLE_20);
    await touch("touchEnd", DOUBLE_20);

    expect(onDart.mock.calls).toEqual([["D20"]]);
  });

  it("throws a miss anywhere around the board", async () => {
    const { onDart, finger } = await renderBoard();
    const touch = finger(0);

    for (const spot of [NUMBER_RING, MARGIN]) {
      await touch("touchStart", spot);
      await touch("touchEnd", spot);
    }

    expect(onDart.mock.calls).toEqual([["Miss"], ["Miss"]]);
  });

  it("throws nothing when the finger lifts over another control, whose own coordinates Android reports", async () => {
    const { onDart, finger } = await renderBoard();
    const touch = finger(0);
    const undoKey = { left: PAD_LEFT, top: PAD_TOP + HEIGHT + 8 };

    await touch("touchStart", TREBLE_20);
    await touch("touchMove", BELOW_PAD, undoKey);
    await touch("touchEnd", BELOW_PAD, undoKey);

    expect(onDart).not.toHaveBeenCalled();
  });

  it("throws nothing when the touch is taken away", async () => {
    const { onDart, finger } = await renderBoard();
    const touch = finger(0);

    await touch("touchStart", TREBLE_20);
    await touch("touchCancel", TREBLE_20);

    expect(onDart).not.toHaveBeenCalled();
  });

  it("scores taps while a thumb rests beside the board, and nothing for the thumb", async () => {
    const { onDart, finger } = await renderBoard();
    const thumb = finger(0);
    const tap = finger(1);

    await thumb("touchStart", MARGIN);
    await tap("touchStart", TREBLE_20);
    await thumb("touchMove", MARGIN);
    await tap("touchEnd", TREBLE_20);
    await thumb("touchEnd", MARGIN);

    expect(onDart.mock.calls).toEqual([["T20"]]);
  });
});
