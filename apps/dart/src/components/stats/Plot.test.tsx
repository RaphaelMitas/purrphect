import "react-native-gesture-handler/jestSetup";
import { expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { createGestureController } from "react-native-gesture-handler/jest-utils";
import { Plot } from "./Plot";

async function renderPlot(onPick?: (index: number) => void, selected?: number) {
  await render(
    <Plot
      label="Legs"
      height={100}
      positions={(width) => [0, width / 2, width]}
      legend={<Text>legend</Text>}
      callout={(i) => ({ value: `leg ${i}`, detail: "" })}
      onPick={onPick}
      selected={selected}
    >
      {() => null}
    </Plot>,
    { wrapper: GestureHandlerRootView },
  );
  await fireEvent(screen.getByLabelText("Legs"), "layout", {
    nativeEvent: { layout: { width: 200, height: 148 } },
  });
}

it("shows the nearest value under a pointer, and the legend again once it leaves", async () => {
  await renderPlot();
  const pointer = createGestureController<{ x: number }>("plot-hover");

  await act(async () => {
    pointer.begin({ x: 110 });
    pointer.activate({ x: 110 });
  });
  expect(screen.getByText("leg 1")).toBeTruthy();

  await act(async () => pointer.update({ x: 170 }));
  expect(screen.getByText("leg 2")).toBeTruthy();

  await act(async () => pointer.end({ x: 170 }));
  expect(screen.queryByText("leg 2")).toBeNull();
  expect(screen.getByText("legend")).toBeTruthy();
});

it("keeps the value a drag ended on", async () => {
  await renderPlot();
  const finger = createGestureController<{ x: number }>("plot-pan");
  await act(async () => {
    finger.begin({ x: 5 });
    finger.activate({ x: 20 });
    finger.update({ x: 95 });
    finger.end({ x: 95 });
  });
  expect(screen.getByText("leg 1")).toBeTruthy();
});

it("hands a tap to its owner instead of keeping it", async () => {
  const onPick = jest.fn<(index: number) => void>();
  await renderPlot(onPick);
  const finger = createGestureController<{ x: number }>("plot-tap");
  await act(async () => {
    finger.begin({ x: 199 });
    finger.activate({ x: 199 });
    finger.end({ x: 199 });
  });
  expect(onPick.mock.calls).toEqual([[2]]);
  expect(screen.getByText("legend")).toBeTruthy();
});

it("steps on from the owner's selection with a screen reader", async () => {
  const onPick = jest.fn<(index: number) => void>();
  await renderPlot(onPick, 1);
  await fireEvent(screen.getByLabelText("Legs"), "accessibilityAction", {
    nativeEvent: { actionName: "decrement" },
  });
  expect(onPick.mock.calls).toEqual([[0]]);
});
