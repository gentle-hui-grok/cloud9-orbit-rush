/** Cloud9 brand + gameplay tuning */
export const COLORS = {
  cyan: "#00AEEF",
  cyanGlow: "rgba(0, 174, 239, 0.55)",
  navy: "#071324",
  deep: "#030912",
  gold: "#F5C542",
  goldGlow: "rgba(245, 197, 66, 0.55)",
  white: "#F4F8FF",
  danger: "#FF3B6B",
  dangerGlow: "rgba(255, 59, 107, 0.5)",
  mint: "#3DFFC0",
  violet: "#7B6CFF",
} as const;

export const W = 1920;
export const H = 1080;

export const PLAYER = {
  radius: 22,
  speed: 620,
  fireCooldown: 0.12,
  pulseCooldown: 2.4,
  pulseRadius: 210,
  maxShield: 3,
} as const;

export const BULLET = {
  speed: 980,
  radius: 5,
  damage: 1,
} as const;

export const GAME = {
  targetFps: 60,
  attractIdleSec: 18,
  initialsLen: 3,
  maxLeaderboard: 10,
  waveAnnounceSec: 1.6,
} as const;

export type EnemyKind = "drone" | "elite" | "bomber" | "orb";

export interface EnemyDef {
  kind: EnemyKind;
  hp: number;
  speed: number;
  radius: number;
  score: number;
  color: string;
  glow: string;
}

export const ENEMY_DEFS: Record<EnemyKind, EnemyDef> = {
  drone: { kind: "drone", hp: 1, speed: 160, radius: 18, score: 100, color: COLORS.danger, glow: COLORS.dangerGlow },
  elite: { kind: "elite", hp: 3, speed: 110, radius: 26, score: 350, color: COLORS.violet, glow: "rgba(123,108,255,0.55)" },
  bomber: { kind: "bomber", hp: 2, speed: 90, radius: 24, score: 250, color: "#FF8A3D", glow: "rgba(255,138,61,0.5)" },
  orb: { kind: "orb", hp: 1, speed: 140, radius: 14, score: 500, color: COLORS.gold, glow: COLORS.goldGlow },
};
