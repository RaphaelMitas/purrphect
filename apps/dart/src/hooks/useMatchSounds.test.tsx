import { expect, it, jest } from "@jest/globals";
import { renderHook } from "@testing-library/react-native";
import { useMatchSounds } from "@/hooks/useMatchSounds";

const mockPlay = jest.fn();
const mockSeekTo = jest.fn<(seconds: number) => Promise<void>>();

jest.mock("@/hooks/useSoundSettings", () => ({ useSoundEnabled: () => true }));
jest.mock("expo-audio", () => ({
  setAudioModeAsync: () => Promise.resolve(),
  useAudioPlayer: () => ({ play: mockPlay, seekTo: mockSeekTo }),
}));

it("knocks only once the player is back at the start of its clip", async () => {
  let rewound = () => {};
  mockSeekTo.mockReturnValue(
    new Promise((resolve) => {
      rewound = resolve;
    }),
  );
  const { result } = await renderHook(() => useMatchSounds());

  result.current.dart(null);
  await Promise.resolve();
  expect(mockSeekTo).toHaveBeenCalledWith(0);
  expect(mockPlay).not.toHaveBeenCalled();

  rewound();
  await Promise.resolve();
  expect(mockPlay).toHaveBeenCalledTimes(1);
});
