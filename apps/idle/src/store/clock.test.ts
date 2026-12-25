import { expect, it, vi } from "vitest";

const app = vi.hoisted(() => ({ currentState: "background", listener: (_: string) => {} }));
const session = vi.hoisted(() => ({ tick: vi.fn(), returnFromAbsence: vi.fn(), save: vi.fn() }));

vi.mock("./game", () => ({ session }));
vi.mock("react-native", () => ({
  AppState: {
    currentState: app.currentState,
    addEventListener: (_: string, listener: (status: string) => void) => {
      app.listener = listener;
    },
  },
}));

it("counts the time as an absence when the app starts in the background", async () => {
  vi.useFakeTimers();
  const { startClock } = await import("./clock");
  startClock(vi.fn());
  vi.advanceTimersByTime(60_000);
  expect(session.tick).not.toHaveBeenCalled();
  app.listener("active");
  expect(session.returnFromAbsence).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(1000);
  expect(session.tick).toHaveBeenCalled();
  vi.useRealTimers();
});
