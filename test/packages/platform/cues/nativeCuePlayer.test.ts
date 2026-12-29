import type { nativeCuePlayer as NativeCuePlayer } from "../../../../src/packages/platform/cues/nativeCuePlayer";

type MockPlayer = { seekTo: jest.Mock; play: jest.Mock };

/** Loads a fresh module and a fresh expo-audio mock so each test is independent. */
function load(setAudioModeAsync: jest.Mock = jest.fn(() => Promise.resolve())) {
  const players: MockPlayer[] = [];
  let nativeCuePlayer!: typeof NativeCuePlayer;
  jest.isolateModules(() => {
    jest.doMock("expo-audio", () => ({
      createAudioPlayer: jest.fn(() => {
        const player = { seekTo: jest.fn(), play: jest.fn() };
        players.push(player);
        return player;
      }),
      setAudioModeAsync,
    }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    nativeCuePlayer = require("../../../../src/packages/platform/cues/nativeCuePlayer").nativeCuePlayer;
  });
  return { nativeCuePlayer, players };
}

describe("nativeCuePlayer.playSound", () => {
  it("plays the Phase change sound from the start", () => {
    const { nativeCuePlayer, players } = load();
    nativeCuePlayer.playSound("phaseChange");
    expect(players[0]!.seekTo).toHaveBeenCalledWith(0);
    expect(players[0]!.play).toHaveBeenCalledTimes(1);
  });

  it("reuses the player of a cue", () => {
    const { nativeCuePlayer, players } = load();
    nativeCuePlayer.playSound("countdown");
    nativeCuePlayer.playSound("countdown");
    expect(players).toHaveLength(1);
    expect(players[0]!.play).toHaveBeenCalledTimes(2);
  });

  it("plays in silent mode and ducks other audio, set once", () => {
    const setAudioModeAsync = jest.fn(() => Promise.resolve());
    const { nativeCuePlayer } = load(setAudioModeAsync);
    nativeCuePlayer.playSound("phaseChange");
    nativeCuePlayer.playSound("countdown");
    expect(setAudioModeAsync).toHaveBeenCalledTimes(1);
    expect(setAudioModeAsync).toHaveBeenCalledWith({ playsInSilentMode: true, interruptionMode: "duckOthers" });
  });

  it("still plays the cue and swallows the rejection when setting the audio mode fails", async () => {
    const { nativeCuePlayer, players } = load(jest.fn(() => Promise.reject(new Error("impossible audio mode"))));
    nativeCuePlayer.playSound("phaseChange");
    await new Promise((resolve) => setImmediate(resolve));
    expect(players[0]!.play).toHaveBeenCalledTimes(1);
  });
});
