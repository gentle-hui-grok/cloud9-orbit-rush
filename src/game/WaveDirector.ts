
import { EnemyKind } from "./constants";

export interface WavePlan {
  wave: number;
  announce: string;
  spawns: { kind: EnemyKind; delay: number; x?: number }[];
}

export function buildWave(wave: number): WavePlan {
  const spawns: WavePlan["spawns"] = [];
  const base = 6 + wave * 2;
  let t = 0.4;

  for (let i = 0; i < base; i++) {
    let kind: EnemyKind = "drone";
    if (wave >= 2 && i % 5 === 0) kind = "elite";
    if (wave >= 3 && i % 7 === 0) kind = "bomber";
    if (wave >= 2 && i % 9 === 0) kind = "orb";
    if (wave >= 5 && Math.random() < 0.12) kind = "elite";
    spawns.push({ kind, delay: t });
    t += Math.max(0.18, 0.55 - wave * 0.03 + Math.random() * 0.15);
  }

  if (wave >= 2) {
    for (let i = 0; i < Math.min(4, wave); i++) {
      spawns.push({ kind: "drone", delay: t + i * 0.08, x: 300 + i * 280 });
    }
    t += 1.0;
  }

  if (wave % 3 === 0) {
    spawns.push({ kind: "elite", delay: t, x: 960 });
    spawns.push({ kind: "bomber", delay: t + 0.2, x: 700 });
    spawns.push({ kind: "bomber", delay: t + 0.2, x: 1220 });
    spawns.push({ kind: "orb", delay: t + 0.5, x: 960 });
  }

  const titles = [
    "SIGNAL LOCK",
    "ORBIT INTRUSION",
    "CYAN STORM",
    "BEACON SIEGE",
    "SKYBREAKER",
    "NEON ASCENT",
    "OVERDRIVE",
    "LIMITLESS",
  ];
  const announce = "WAVE " + wave + " — " + titles[(wave - 1) % titles.length];
  return { wave, announce, spawns };
}
