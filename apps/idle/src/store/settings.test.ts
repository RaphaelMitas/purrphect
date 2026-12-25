import { expect, it, vi } from "vitest";

vi.mock("expo-sqlite/kv-store", () => {
  const refuse = () => {
    throw new Error("The disk is full");
  };
  return { default: { getItemSync: refuse, setItemSync: refuse } };
});

it("still flips a switch when the disk refuses to read and write", async () => {
  const report = vi.spyOn(console, "error").mockReturnValue();
  const { switches } = await import("./settings");
  expect(switches.sound.read()).toBe(true);
  switches.sound.update(() => false);
  expect(switches.sound.read()).toBe(false);
  expect(report).toHaveBeenCalledTimes(3);
  report.mockRestore();
});
