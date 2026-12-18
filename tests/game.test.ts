import { describe, expect, it, beforeEach } from "vitest";
import { buildWave } from "../src/game/WaveDirector";
import { hitTest, spawnEnemy, spawnBullet, createPlayer, burstParticles } from "../src/game/entities";
import { ENEMY_DEFS, PLAYER, W, H } from "../src/game/constants";
import { qualifies, submitScore, loadLeaderboard, saveLeaderboard, LeaderboardEntry } from "../src/game/Leaderboard";

// minimal localStorage mock for node/jsdom
const mem = new Map<string, string>();
const ls = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => { mem.set(k, v); },
  removeItem: (k: string) => { mem.delete(k); },
  clear: () => mem.clear(),
};
Object.defineProperty(globalThis, "localStorage", { value: ls, configurable: true });

describe("WaveDirector", () => {
  it("builds escalating waves with spawns", () => {
    const w1 = buildWave(1);
    const w5 = buildWave(5);
    expect(w1.wave).toBe(1);
    expect(w1.spawns.length).toBeGreaterThan(5);
    expect(w5.spawns.length).toBeGreaterThan(w1.spawns.length);
    expect(w1.announce).toContain("WAVE 1");
  });

  it("adds elite packs on multiples of 3", () => {
    const w3 = buildWave(3);
    expect(w3.spawns.some((s) => s.kind === "elite")).toBe(true);
    expect(w3.spawns.some((s) => s.kind === "orb")).toBe(true);
  });
});

describe("entities", () => {
  it("creates player at bottom center", () => {
    const p = createPlayer();
    expect(p.x).toBe(W / 2);
    expect(p.y).toBeGreaterThan(H / 2);
    expect(p.shield).toBe(PLAYER.maxShield);
  });

  it("spawns enemies with def stats", () => {
    const e = spawnEnemy("elite", 400);
    expect(e.kind).toBe("elite");
    expect(e.hp).toBe(ENEMY_DEFS.elite.hp);
    expect(e.x).toBe(400);
    expect(e.alive).toBe(true);
  });

  it("spawns upward bullets", () => {
    const b = spawnBullet(100, 200);
    expect(b.vy).toBeLessThan(0);
    expect(b.alive).toBe(true);
  });

  it("hitTest detects overlap", () => {
    expect(hitTest(0, 0, 10, 5, 0, 10)).toBe(true);
    expect(hitTest(0, 0, 5, 100, 100, 5)).toBe(false);
  });

  it("burstParticles pushes n particles", () => {
    const out: Parameters<typeof burstParticles>[0] = [];
    burstParticles(out, 10, 10, "#00AEEF", 12, 200);
    expect(out.length).toBe(12);
  });
});

describe("Leaderboard", () => {
  beforeEach(() => {
    mem.clear();
  });

  it("loads seeded defaults when empty", () => {
    const board = loadLeaderboard();
    expect(board.length).toBeGreaterThan(0);
    expect(board[0].score).toBeGreaterThan(board[board.length - 1].score);
  });

  it("submits and ranks a high score", () => {
    const entry: LeaderboardEntry = {
      name: "GHI",
      score: 999999,
      wave: 12,
      combo: 40,
      at: "test",
    };
    const res = submitScore(entry);
    expect(res.rank).toBe(1);
    expect(res.entries[0].name).toBe("GHI");
  });

  it("qualifies when beating lowest", () => {
    const board = loadLeaderboard();
    saveLeaderboard(board);
    expect(qualifies(board[board.length - 1].score + 1)).toBe(true);
  });
});
