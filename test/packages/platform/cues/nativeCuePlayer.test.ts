import { nativeCuePlayer } from "../../../../src/packages/platform/cues/nativeCuePlayer";

const mockPlayers: { seekTo: jest.Mock; play: jest.Mock }[] = [];

jest.mock("expo-audio", () => ({
  createAudioPlayer: jest.fn(() => {
    const player = { seekTo: jest.fn(), play: jest.fn() };
    mockPlayers.push(player);
    return player;
  }),
}));

describe("nativeCuePlayer.playSound", () => {
  it("plays the Phase change sound from the start", () => {
    nativeCuePlayer.playSound("phaseChange");
    const player = mockPlayers[0]!;
    expect(player.seekTo).toHaveBeenCalledWith(0);
    expect(player.play).toHaveBeenCalledTimes(1);
  });

  it("plays the countdown beep on its own player and reuses the players", () => {
    nativeCuePlayer.playSound("countdown");
    nativeCuePlayer.playSound("countdown");
    expect(mockPlayers).toHaveLength(2);
    expect(mockPlayers[1]!.play).toHaveBeenCalledTimes(2);
  });
});
