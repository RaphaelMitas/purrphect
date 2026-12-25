import { useState } from "react";

const ACCIDENTAL_TAP_MS = 500;

export function useAfterOpening() {
  const [openedAt] = useState(Date.now);
  return (action: () => void) => () => {
    if (Date.now() - openedAt > ACCIDENTAL_TAP_MS) action();
  };
}
