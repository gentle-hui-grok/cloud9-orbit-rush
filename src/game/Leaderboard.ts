import { GAME } from "./constants";

export interface LeaderboardEntry {
  name: string;
  score: number;
  wave: number;
  combo: number;
  at: string;
}

const KEY = "c9-orbit-rush-leaderboard-v1";

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultBoard();
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed)) return defaultBoard();
    return parsed.slice(0, GAME.maxLeaderboard);
  } catch {
    return defaultBoard();
  }
}

function defaultBoard(): LeaderboardEntry[] {
  return [
    { name: "C9-", score: 12500, wave: 6, combo: 12, at: "seed" },
    { name: "SKY", score: 9800, wave: 5, combo: 10, at: "seed" },
    { name: "ORB", score: 7200, wave: 4, combo: 8, at: "seed" },
    { name: "JET", score: 5100, wave: 3, combo: 7, at: "seed" },
    { name: "NIN", score: 3400, wave: 3, combo: 5, at: "seed" },
  ];
}

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  localStorage.setItem(KEY, JSON.stringify(entries.slice(0, GAME.maxLeaderboard)));
}

export function submitScore(entry: LeaderboardEntry): { rank: number; entries: LeaderboardEntry[] } {
  const entries = loadLeaderboard();
  entries.push(entry);
  entries.sort((a, b) => b.score - a.score || b.wave - a.wave);
  const trimmed = entries.slice(0, GAME.maxLeaderboard);
  saveLeaderboard(trimmed);
  const rank = trimmed.findIndex((e) => e === entry || (e.name === entry.name && e.score === entry.score && e.at === entry.at)) + 1;
  return { rank: rank > 0 ? rank : trimmed.length, entries: trimmed };
}

export function qualifies(score: number): boolean {
  const entries = loadLeaderboard();
  if (entries.length < GAME.maxLeaderboard) return true;
  return score > entries[entries.length - 1].score;
}
