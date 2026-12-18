
import { BULLET, ENEMY_DEFS, EnemyKind, PLAYER, W, H } from "./constants";

export interface Vec { x: number; y: number; }

export interface Bullet {
  x: number; y: number; vx: number; vy: number; r: number; alive: boolean;
}

export interface Enemy {
  x: number; y: number; vx: number; vy: number;
  r: number; hp: number; maxHp: number; kind: EnemyKind;
  score: number; color: string; glow: string; alive: boolean;
  phase: number; bob: number;
}

export interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; r: number; color: string; glow?: boolean;
}

export interface Floater {
  x: number; y: number; text: string; life: number; color: string;
}

export interface PulseFX {
  x: number; y: number; r: number; maxR: number; life: number;
}

export function createPlayer(): { x: number; y: number; shield: number; fireCd: number; pulseCd: number; invuln: number } {
  return {
    x: W / 2,
    y: H - 140,
    shield: PLAYER.maxShield,
    fireCd: 0,
    pulseCd: 0,
    invuln: 0,
  };
}

export function spawnBullet(x: number, y: number, angle = -Math.PI / 2): Bullet {
  return {
    x, y,
    vx: Math.cos(angle) * BULLET.speed,
    vy: Math.sin(angle) * BULLET.speed,
    r: BULLET.radius,
    alive: true,
  };
}

export function spawnEnemy(kind: EnemyKind, x?: number): Enemy {
  const def = ENEMY_DEFS[kind];
  const px = x ?? 80 + Math.random() * (W - 160);
  return {
    x: px,
    y: -40 - Math.random() * 60,
    vx: (Math.random() - 0.5) * 40,
    vy: def.speed * (0.85 + Math.random() * 0.35),
    r: def.radius,
    hp: def.hp,
    maxHp: def.hp,
    kind,
    score: def.score,
    color: def.color,
    glow: def.glow,
    alive: true,
    phase: Math.random() * Math.PI * 2,
    bob: 0,
  };
}

export function burstParticles(out: Particle[], x: number, y: number, color: string, n = 14, speed = 280): void {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
    const s = speed * (0.4 + Math.random() * 0.8);
    out.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.35 + Math.random() * 0.45,
      maxLife: 0.6,
      r: 2 + Math.random() * 3.5,
      color,
      glow: true,
    });
  }
}

export function hitTest(ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean {
  const dx = ax - bx;
  const dy = ay - by;
  const rr = ar + br;
  return dx * dx + dy * dy <= rr * rr;
}
