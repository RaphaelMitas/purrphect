import { AppState } from "react-native";
import { session } from "./game";

const TICK_MS = 100;

let ticking: ReturnType<typeof setInterval> | undefined;

function start() {
  if (ticking) return;
  let last = performance.now();
  ticking = setInterval(() => {
    const now = performance.now();
    session.tick((now - last) / 1000);
    last = now;
  }, TICK_MS);
}

function stop() {
  clearInterval(ticking);
  ticking = undefined;
}

export function startClock(beforeLeaving: () => void) {
  if (AppState.currentState !== "background") start();
  AppState.addEventListener("change", (status) => {
    if (status === "active") {
      if (!ticking) session.returnFromAbsence();
      start();
      return;
    }
    if (status === "background") {
      stop();
      beforeLeaving();
    }
    session.save();
  });
}
