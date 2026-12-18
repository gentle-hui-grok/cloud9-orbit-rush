
import { AudioEngine } from "./AudioEngine";
import { COLORS, GAME, H, PLAYER, W } from "./constants";
import {
  Bullet, Enemy, Floater, Particle, PulseFX,
  burstParticles, createPlayer, hitTest, spawnBullet, spawnEnemy,
} from "./entities";
import { Input } from "./Input";
import { LeaderboardEntry, loadLeaderboard, qualifies, submitScore } from "./Leaderboard";
import { WavePlan, buildWave } from "./WaveDirector";

export type Mode = "title" | "playing" | "wave" | "gameover" | "leaderboard";

export class Game {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly input: Input;
  readonly audio = new AudioEngine();

  mode: Mode = "title";
  player = createPlayer();
  bullets: Bullet[] = [];
  enemies: Enemy[] = [];
  particles: Particle[] = [];
  floaters: Floater[] = [];
  pulses: PulseFX[] = [];
  score = 0;
  combo = 0;
  maxCombo = 0;
  comboTimer = 0;
  wave = 1;
  wavePlan: WavePlan | null = null;
  waveTime = 0;
  waveAnnounceT = 0;
  spawnIdx = 0;
  shake = 0;
  time = 0;
  titleT = 0;
  idleT = 0;
  stars: { x: number; y: number; z: number; s: number }[] = [];
  initials = ['A', 'A', 'A'];
  initialIdx = 0;
  lastRank = 0;
  board: LeaderboardEntry[] = [];
  demoPlaying = false;
  private raf = 0;
  private last = 0;
  private running = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D unavailable');
    this.ctx = ctx;
    this.input = new Input(canvas);
    for (let i = 0; i < 120; i++) {
      this.stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: 0.3 + Math.random() * 1.4,
        s: 0.6 + Math.random() * 1.8,
      });
    }
    this.board = loadLeaderboard();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.audio.startAttractHum();
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - this.last) / 1000);
      this.last = now;
      this.update(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** Screenshot / demo helpers */
  forceTitle(): void {
    this.mode = 'title';
    this.demoPlaying = false;
    this.enemies = [];
    this.bullets = [];
    this.audio.startAttractHum();
  }

  forceGameplayShowcase(): void {
    this.audio.stopAttractHum();
    this.demoPlaying = false;
    this.player = createPlayer();
    this.bullets = [];
    this.particles = [];
    this.floaters = [];
    this.pulses = [];
    this.wavePlan = buildWave(4);
    this.wave = 4;
    this.waveTime = 0;
    this.spawnIdx = this.wavePlan.spawns.length;
    this.waveAnnounceT = 0;
    this.mode = 'playing';
    this.score = 12840;
    this.combo = 11;
    this.comboTimer = 5;
    this.maxCombo = 11;
    this.player.shield = 2;
    this.player.pulseCd = 0;
    this.player.x = W / 2;
    this.player.y = H - 160;
    this.enemies = [];
    for (let i = 0; i < 8; i++) {
      const e = spawnEnemy(i % 3 === 0 ? 'elite' : i % 5 === 0 ? 'orb' : 'drone', 220 + i * 180);
      e.y = 180 + (i % 4) * 90;
      this.enemies.push(e);
    }
    // a few visible bullets
    this.bullets.push(spawnBullet(this.player.x - 12, this.player.y - 40));
    this.bullets.push(spawnBullet(this.player.x + 12, this.player.y - 40));
    this.bullets.push(spawnBullet(this.player.x - 12, this.player.y - 120));
    this.bullets.push(spawnBullet(this.player.x + 12, this.player.y - 120));
    burstParticles(this.particles, this.player.x + 80, this.player.y - 180, COLORS.cyan, 24, 360);
    this.floaters.push({ x: this.player.x + 40, y: this.player.y - 100, text: '+350', life: 0.9, color: COLORS.gold });
  }

  forcePulseMoment(): void {
    this.forceGameplayShowcase();
    this.doPulse();
    this.combo = 14;
    this.comboTimer = 5;
    this.score = 15220;
    this.shake = 0.7;
    this.floaters.push({ x: this.player.x, y: this.player.y - 70, text: 'PULSE BREAK', life: 1, color: COLORS.gold });
  }

  forceLeaderboard(): void {
    this.board = loadLeaderboard();
    this.lastRank = 1;
    this.mode = 'leaderboard';
  }

  forceGameOverCard(): void {
    this.score = 18600;
    this.wave = 7;
    this.maxCombo = 16;
    this.mode = 'gameover';
    this.initials = ['G', 'H', 'I'];
    this.initialIdx = 0;
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.audio.stopAttractHum();
    this.input.dispose();
  }

  private async beginPlay(fromDemo = false): Promise<void> {
    this.audio.stopAttractHum();
    this.demoPlaying = fromDemo;
    this.mode = 'playing';
    this.player = createPlayer();
    this.bullets = [];
    this.enemies = [];
    this.particles = [];
    this.floaters = [];
    this.pulses = [];
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.wave = 1;
    this.shake = 0;
    this.startWave(1);
    await this.audio.unlock();
    this.audio.uiConfirm();
  }

  private startWave(n: number): void {
    this.wave = n;
    this.wavePlan = buildWave(n);
    this.waveTime = 0;
    this.spawnIdx = 0;
    this.waveAnnounceT = GAME.waveAnnounceSec;
    this.mode = 'wave';
    this.audio.wave();
  }

  private update(dt: number): void {
    this.time += dt;
    this.titleT += dt;
    this.idleT += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 4);

    // Stars scroll
    for (const st of this.stars) {
      st.y += (40 + st.z * 90) * dt;
      if (st.y > H) { st.y = -4; st.x = Math.random() * W; }
    }

    if (this.mode === 'title' || this.mode === 'leaderboard') {
      if (this.input.consumeStart()) {
        void this.beginPlay(false);
        this.idleT = 0;
      }
      // Attract demo after idle
      if (this.mode === 'title' && this.idleT > GAME.attractIdleSec) {
        void this.beginPlay(true);
        this.idleT = 0;
      }
      if (this.mode === 'title' && this.input.keys.has('KeyL')) {
        this.mode = 'leaderboard';
        this.board = loadLeaderboard();
        this.audio.blip();
      }
      return;
    }

    if (this.mode === 'gameover') {
      this.updateParticles(dt);
      this.handleInitials();
      if (this.input.keys.has('Enter') && this.initialsReady()) {
        this.commitScore();
        this.mode = 'leaderboard';
        this.audio.uiConfirm();
      }
      if (this.input.keys.has('Escape') || (this.idleT > 12 && this.input.consumeStart())) {
        this.mode = 'title';
        this.audio.startAttractHum();
        this.idleT = 0;
      }
      return;
    }

    // playing / wave
    if (this.mode === 'wave') {
      this.waveAnnounceT -= dt;
      if (this.waveAnnounceT <= 0) this.mode = 'playing';
    }

    this.waveTime += dt;
    this.spawnFromPlan();
    this.updatePlayer(dt);
    this.updateBullets(dt);
    this.updateEnemies(dt);
    this.updateParticles(dt);
    this.resolveCollisions();

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // Wave clear?
    if (
      this.wavePlan &&
      this.spawnIdx >= this.wavePlan.spawns.length &&
      this.enemies.every((e) => !e.alive) &&
      this.mode === 'playing'
    ) {
      this.startWave(this.wave + 1);
    }

    // Demo auto-quit
    if (this.demoPlaying && (this.score > 1800 || this.player.shield <= 0 || this.time > 25)) {
      this.demoPlaying = false;
      this.mode = 'title';
      this.audio.startAttractHum();
      this.idleT = 0;
      this.enemies = [];
      this.bullets = [];
    }

    if (!this.demoPlaying && this.player.shield <= 0) {
      this.triggerGameOver();
    }
  }

  private spawnFromPlan(): void {
    if (!this.wavePlan) return;
    while (
      this.spawnIdx < this.wavePlan.spawns.length &&
      this.waveTime >= this.wavePlan.spawns[this.spawnIdx].delay
    ) {
      const s = this.wavePlan.spawns[this.spawnIdx++];
      this.enemies.push(spawnEnemy(s.kind, s.x));
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.pulseCd = Math.max(0, p.pulseCd - dt);
    p.invuln = Math.max(0, p.invuln - dt);

    const axis = this.input.axis();
    let mx = axis.x;
    let my = axis.y;

    // Pointer / touch steering toward pointer when held or always on booth mouse
    if (this.input.pointerDown || Math.hypot(axis.x, axis.y) < 0.1) {
      const dx = this.input.pointerX - p.x;
      const dy = this.input.pointerY - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        mx = dx / dist;
        my = dy / dist;
        // Soft follow — not instant snap
        const follow = Math.min(1, dist / 220);
        mx *= follow;
        my *= follow;
      } else {
        mx = 0; my = 0;
      }
    }

    // Demo AI
    if (this.demoPlaying) {
      const threat = this.enemies.find((e) => e.alive && e.y > 400) || this.enemies.find((e) => e.alive);
      if (threat) {
        mx = Math.sign(threat.x - p.x) * 0.85;
        my = threat.y > p.y - 80 ? -0.3 : 0.1;
      }
      if (p.pulseCd <= 0 && this.enemies.some((e) => e.alive && hitTest(p.x, p.y, PLAYER.pulseRadius * 0.55, e.x, e.y, e.r))) {
        this.doPulse();
      }
    }

    const len = Math.hypot(mx, my) || 1;
    p.x += (mx / len) * PLAYER.speed * dt;
    p.y += (my / len) * PLAYER.speed * dt;
    p.x = Math.max(40, Math.min(W - 40, p.x));
    p.y = Math.max(H * 0.35, Math.min(H - 60, p.y));

    // Auto fire
    if (p.fireCd <= 0) {
      this.bullets.push(spawnBullet(p.x - 12, p.y - 10));
      this.bullets.push(spawnBullet(p.x + 12, p.y - 10));
      if (this.combo >= 8) this.bullets.push(spawnBullet(p.x, p.y - 16, -Math.PI / 2));
      p.fireCd = PLAYER.fireCooldown;
      this.audio.shoot();
    }

    if (this.input.consumePulse() && p.pulseCd <= 0) this.doPulse();
  }

  private doPulse(): void {
    const p = this.player;
    p.pulseCd = PLAYER.pulseCooldown;
    this.pulses.push({ x: p.x, y: p.y, r: 20, maxR: PLAYER.pulseRadius, life: 0.45 });
    this.audio.pulse();
    this.shake = 0.55;
    let hits = 0;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (hitTest(p.x, p.y, PLAYER.pulseRadius, e.x, e.y, e.r)) {
        e.hp -= 2;
        hits++;
        if (e.hp <= 0) this.killEnemy(e, true);
        else burstParticles(this.particles, e.x, e.y, e.color, 8, 200);
      }
    }
    if (hits >= 3) {
      this.addCombo(2);
      this.floaters.push({ x: p.x, y: p.y - 60, text: 'PULSE BREAK', life: 0.9, color: COLORS.gold });
    }
  }

  private updateBullets(dt: number): void {
    for (const b of this.bullets) {
      if (!b.alive) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -20 || b.x < -20 || b.x > W + 20) b.alive = false;
    }
    this.bullets = this.bullets.filter((b) => b.alive);
  }

  private updateEnemies(dt: number): void {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.phase += dt * 3;
      e.bob = Math.sin(e.phase) * 10;
      if (e.kind === 'elite') {
        e.vx = Math.sin(e.phase * 0.7) * 120;
      }
      if (e.kind === 'bomber') {
        e.vy += 12 * dt;
      }
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.x < 30 || e.x > W - 30) e.vx *= -1;
      if (e.y > H + 60) {
        e.alive = false;
        if (!this.demoPlaying) this.damagePlayer(1);
      }
    }
    this.enemies = this.enemies.filter((e) => e.alive);
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.98;
      p.vy *= 0.98;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.life -= dt;
      f.y -= 40 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    for (const pu of this.pulses) {
      pu.life -= dt;
      const t = 1 - pu.life / 0.45;
      pu.r = pu.maxR * Math.min(1, t * 1.2);
    }
    this.pulses = this.pulses.filter((p) => p.life > 0);
  }

  private resolveCollisions(): void {
    for (const b of this.bullets) {
      if (!b.alive) continue;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (hitTest(b.x, b.y, b.r, e.x, e.y + e.bob * 0.2, e.r)) {
          b.alive = false;
          e.hp -= 1;
          burstParticles(this.particles, b.x, b.y, COLORS.cyan, 5, 160);
          this.audio.hit();
          if (e.hp <= 0) this.killEnemy(e, false);
          break;
        }
      }
    }

    const p = this.player;
    if (p.invuln > 0) return;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (hitTest(p.x, p.y, PLAYER.radius * 0.85, e.x, e.y, e.r * 0.9)) {
        if (e.kind === 'orb') {
          e.alive = false;
          this.score += e.score * this.mult();
          this.addCombo(3);
          this.audio.powerup();
          p.shield = Math.min(PLAYER.maxShield, p.shield + 1);
          burstParticles(this.particles, e.x, e.y, COLORS.gold, 20, 320);
          this.floaters.push({ x: e.x, y: e.y, text: '+SHIELD', life: 0.8, color: COLORS.gold });
        } else {
          this.damagePlayer(1);
          e.alive = false;
          burstParticles(this.particles, e.x, e.y, e.color, 16, 260);
        }
      }
    }
  }

  private killEnemy(e: Enemy, fromPulse: boolean): void {
    e.alive = false;
    const gained = Math.floor(e.score * this.mult() * (fromPulse ? 1.25 : 1));
    this.score += gained;
    this.addCombo(1);
    burstParticles(this.particles, e.x, e.y, e.color, e.kind === 'elite' ? 28 : 16, 340);
    this.floaters.push({
      x: e.x,
      y: e.y,
      text: '+' + gained,
      life: 0.7,
      color: this.combo >= 6 ? COLORS.gold : COLORS.cyan,
    });
    if (this.combo > 0 && this.combo % 5 === 0) this.audio.combo();
  }

  private mult(): number {
    return 1 + Math.min(7, Math.floor(this.combo / 3)) * 0.5;
  }

  private addCombo(n: number): void {
    this.combo += n;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.comboTimer = 2.2;
  }

  private damagePlayer(n: number): void {
    if (this.player.invuln > 0) return;
    this.player.shield -= n;
    this.player.invuln = 1.1;
    this.combo = 0;
    this.shake = 0.8;
    this.audio.hurt();
    burstParticles(this.particles, this.player.x, this.player.y, COLORS.danger, 22, 300);
  }

  private triggerGameOver(): void {
    this.mode = 'gameover';
    this.idleT = 0;
    this.audio.gameOver();
    this.initials = ['A', 'A', 'A'];
    this.initialIdx = 0;
    this.lastRank = 0;
  }

  private initialsReady(): boolean {
    return true;
  }

  private handleInitials(): void {
    // Cycle letters with arrows / wheel-like keys
    const codes = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'.split('');
    if (this.input.keys.has('ArrowUp') || this.input.keys.has('KeyW')) {
      const cur = codes.indexOf(this.initials[this.initialIdx]);
      this.initials[this.initialIdx] = codes[(cur + 1) % codes.length];
      this.input.keys.delete('ArrowUp');
      this.input.keys.delete('KeyW');
      this.audio.blip();
    }
    if (this.input.keys.has('ArrowDown') || this.input.keys.has('KeyS')) {
      const cur = codes.indexOf(this.initials[this.initialIdx]);
      this.initials[this.initialIdx] = codes[(cur - 1 + codes.length) % codes.length];
      this.input.keys.delete('ArrowDown');
      this.input.keys.delete('KeyS');
      this.audio.blip();
    }
    if (this.input.keys.has('ArrowRight') || this.input.keys.has('KeyD')) {
      this.initialIdx = Math.min(2, this.initialIdx + 1);
      this.input.keys.delete('ArrowRight');
      this.input.keys.delete('KeyD');
    }
    if (this.input.keys.has('ArrowLeft') || this.input.keys.has('KeyA')) {
      this.initialIdx = Math.max(0, this.initialIdx - 1);
      this.input.keys.delete('ArrowLeft');
      this.input.keys.delete('KeyA');
    }
  }

  private commitScore(): void {
    if (!qualifies(this.score) && this.score < 1) {
      this.board = loadLeaderboard();
      return;
    }
    const entry: LeaderboardEntry = {
      name: this.initials.join(''),
      score: this.score,
      wave: this.wave,
      combo: this.maxCombo,
      at: new Date().toISOString(),
    };
    const res = submitScore(entry);
    this.lastRank = res.rank;
    this.board = res.entries;
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.deep;
    ctx.fillRect(0, 0, W, H);

    // Vignette sky gradient
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a1c36');
    g.addColorStop(0.45, '#071324');
    g.addColorStop(1, '#02060d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const sx = (Math.random() - 0.5) * this.shake * 14;
    const sy = (Math.random() - 0.5) * this.shake * 14;
    ctx.translate(sx, sy);

    this.drawStars();
    this.drawGrid();
    this.drawBeacon();

    if (this.mode === 'title') {
      this.drawAttractGameplayGhost();
      this.drawTitle();
    } else if (this.mode === 'leaderboard') {
      this.drawLeaderboardScreen();
    } else {
      this.drawPulses();
      this.drawEnemies();
      this.drawBullets();
      this.drawPlayer();
      this.drawParticles();
      this.drawFloaters();
      this.drawHUD();
      if (this.mode === 'wave') this.drawWaveAnnounce();
      if (this.mode === 'gameover') this.drawGameOver();
      if (this.demoPlaying) this.drawDemoBanner();
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawFrameChrome();
  }

  private drawStars(): void {
    const ctx = this.ctx;
    for (const st of this.stars) {
      const a = 0.25 + st.z * 0.4;
      ctx.fillStyle = 'rgba(180, 220, 255,' + a + ')';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawGrid(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 174, 239, 0.08)';
    ctx.lineWidth = 1;
    const offset = (this.time * 60) % 80;
    for (let y = -80; y < H + 80; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y + offset);
      ctx.lineTo(W, y + offset);
      ctx.stroke();
    }
    for (let x = 0; x < W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    // Horizon glow
    const hg = ctx.createLinearGradient(0, H * 0.55, 0, H);
    hg.addColorStop(0, 'rgba(0,174,239,0)');
    hg.addColorStop(1, 'rgba(0,174,239,0.07)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, H * 0.55, W, H * 0.45);
    ctx.restore();
  }

  private drawBeacon(): void {
    const ctx = this.ctx;
    const cx = W / 2;
    const cy = 70;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.4);
    ctx.save();
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 24 + pulse * 18;
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 28 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx + 6, cy - 20);
    ctx.lineTo(cx - 6, cy - 20);
    ctx.closePath();
    ctx.fill();
    ctx.font = '700 14px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(244,248,255,0.7)';
    ctx.textAlign = 'center';
    ctx.fillText('CLOUD9 BEACON', cx, cy + 52);
    ctx.restore();
  }

  private drawPlayer(): void {
    const ctx = this.ctx;
    const p = this.player;
    const blink = p.invuln > 0 && Math.floor(this.time * 20) % 2 === 0;
    if (blink) return;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Engine trail
    const eg = ctx.createLinearGradient(0, 10, 0, 50);
    eg.addColorStop(0, 'rgba(0,174,239,0.65)');
    eg.addColorStop(1, 'rgba(0,174,239,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(8, 8);
    ctx.lineTo(0, 48 + Math.sin(this.time * 30) * 4);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 22;
    // Hull
    ctx.fillStyle = COLORS.white;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(20, 14);
    ctx.lineTo(0, 6);
    ctx.lineTo(-20, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, 8);
    ctx.lineTo(0, 2);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.fill();
    // Gold accent tip
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.arc(0, -18, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawBullets(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 10;
    for (const b of this.bullets) {
      ctx.fillStyle = COLORS.cyan;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 3, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.white;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 1.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawEnemies(): void {
    const ctx = this.ctx;
    for (const e of this.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y + e.bob * 0.25);
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 16;
      if (e.kind === 'drone') {
        ctx.rotate(this.time * 2 + e.phase);
        ctx.fillStyle = e.color;
        ctx.fillRect(-e.r, -e.r * 0.4, e.r * 2, e.r * 0.8);
        ctx.fillRect(-e.r * 0.4, -e.r, e.r * 0.8, e.r * 2);
        ctx.fillStyle = COLORS.white;
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'elite') {
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, e.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(this.time);
        ctx.fillStyle = e.color;
        for (let i = 0; i < 3; i++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.moveTo(0, -e.r);
          ctx.lineTo(8, -e.r + 16);
          ctx.lineTo(-8, -e.r + 16);
          ctx.closePath();
          ctx.fill();
        }
        // HP ring
        ctx.rotate(-this.time);
        ctx.strokeStyle = COLORS.gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, e.r + 8, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * e.hp) / e.maxHp);
        ctx.stroke();
      } else if (e.kind === 'bomber') {
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.moveTo(0, e.r);
        ctx.lineTo(e.r, -e.r * 0.6);
        ctx.lineTo(0, -e.r * 0.2);
        ctx.lineTo(-e.r, -e.r * 0.6);
        ctx.closePath();
        ctx.fill();
      } else {
        // orb
        const og = ctx.createRadialGradient(0, 0, 2, 0, 0, e.r);
        og.addColorStop(0, COLORS.white);
        og.addColorStop(0.4, COLORS.gold);
        og.addColorStop(1, 'rgba(245,197,66,0.1)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(0, 0, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawParticles(): void {
    const ctx = this.ctx;
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }

  private drawFloaters(): void {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.font = '800 22px Orbitron, sans-serif';
    for (const f of this.floaters) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 12;
      ctx.fillText(f.text, f.x, f.y);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }

  private drawPulses(): void {
    const ctx = this.ctx;
    for (const pu of this.pulses) {
      const a = Math.max(0, pu.life / 0.45);
      ctx.strokeStyle = 'rgba(0,174,239,' + (a * 0.85) + ')';
      ctx.lineWidth = 4;
      ctx.shadowColor = COLORS.cyan;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, pu.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245,197,66,' + (a * 0.4) + ')';
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, pu.r * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  private drawHUD(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'left';
    ctx.font = '800 28px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 8;
    ctx.fillText('SCORE  ' + this.score.toLocaleString(), 48, 56);
    ctx.font = '700 20px Rajdhani, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('WAVE ' + this.wave, 48, 88);
    if (this.combo > 1) {
      const m = this.mult();
      ctx.textAlign = 'center';
      ctx.font = '800 36px Orbitron, sans-serif';
      ctx.fillStyle = this.combo >= 8 ? COLORS.gold : COLORS.cyan;
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 16;
      ctx.fillText('x' + m.toFixed(1) + '  COMBO ' + this.combo, W / 2, 100);
    }
    ctx.textAlign = 'right';
    ctx.shadowBlur = 0;
    ctx.font = '700 18px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(244,248,255,0.7)';
    ctx.fillText('SHIELD', W - 48, 44);
    for (let i = 0; i < PLAYER.maxShield; i++) {
      const on = i < this.player.shield;
      ctx.fillStyle = on ? COLORS.cyan : 'rgba(255,255,255,0.12)';
      ctx.shadowColor = on ? COLORS.cyan : 'transparent';
      ctx.shadowBlur = on ? 10 : 0;
      ctx.beginPath();
      ctx.arc(W - 48 - i * 28, 72, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    const pct = 1 - this.player.pulseCd / PLAYER.pulseCooldown;
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(W - 260, H - 64, 200, 14);
    ctx.fillStyle = pct >= 1 ? COLORS.gold : COLORS.cyan;
    ctx.fillRect(W - 260, H - 64, 200 * Math.max(0, pct), 14);
    ctx.font = '700 16px Rajdhani, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'right';
    ctx.fillText(pct >= 1 ? 'PULSE READY  [SPACE]' : 'PULSE RECHARGING', W - 48, H - 74);
    ctx.strokeStyle = 'rgba(0,174,239,0.45)';
    ctx.lineWidth = 2;
    roundRect(ctx, W - 210, H - 150, 160, 54, 12);
    ctx.stroke();
    ctx.font = '800 18px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.textAlign = 'center';
    ctx.fillText('PULSE', W - 130, H - 116);
    ctx.restore();
  }

  private drawWaveAnnounce(): void {
    const ctx = this.ctx;
    const msg = this.wavePlan?.announce || ('WAVE ' + this.wave);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '800 54px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 24;
    ctx.globalAlpha = Math.min(1, this.waveAnnounceT * 2);
    ctx.fillText(msg, W / 2, H * 0.42);
    ctx.font = '700 22px Rajdhani, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('DEFEND THE BEACON', W / 2, H * 0.42 + 48);
    ctx.restore();
  }

  private drawDemoBanner(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, H - 70, W, 70);
    ctx.font = '800 28px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = 'center';
    if (Math.sin(this.time * 6) > 0) ctx.fillText('TAP / PRESS ENTER TO PLAY', W / 2, H - 28);
    ctx.restore();
  }

  private drawTitle(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(3,9,18,0.42)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = '800 22px Rajdhani, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('CLOUD9  EVENT  BOOTH', W / 2, H * 0.22);
    ctx.font = '800 96px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 28;
    ctx.fillText('ORBIT RUSH', W / 2, H * 0.36);
    ctx.font = '700 28px Rajdhani, sans-serif';
    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText("SKY'S THE LIMIT", W / 2, H * 0.36 + 48);
    ctx.font = '600 22px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(244,248,255,0.85)';
    ctx.fillText('Move with WASD / Arrows / Touch  ·  Auto-fire  ·  SPACE = Pulse Blast', W / 2, H * 0.52);
    ctx.fillText('Chain combos. Collect gold orbs. Defend the Cloud9 beacon.', W / 2, H * 0.52 + 34);
    if (Math.sin(this.time * 4) > -0.2) {
      ctx.font = '800 34px Orbitron, sans-serif';
      ctx.fillStyle = COLORS.cyan;
      ctx.shadowColor = COLORS.cyan;
      ctx.shadowBlur = 18;
      ctx.fillText('PRESS ENTER / TAP TO START', W / 2, H * 0.68);
    }
    ctx.shadowBlur = 0;
    ctx.font = '600 18px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(244,248,255,0.55)';
    ctx.fillText('Press L for booth leaderboard  ·  Built for Cloud9 x JetBrains Hackathon 2026', W / 2, H * 0.86);
    ctx.restore();
  }

  private drawAttractGameplayGhost(): void {
    const ctx = this.ctx;
    const x = W / 2 + Math.sin(this.time * 1.3) * 320;
    const y = H * 0.72 + Math.cos(this.time * 1.7) * 30;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.translate(x, y);
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 20;
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(16, 12);
    ctx.lineTo(0, 4);
    ctx.lineTo(-16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawGameOver(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(3,9,18,0.72)';
    ctx.fillRect(0, 0, W, H);
    const cardW = 720; const cardH = 560;
    const cx = W / 2; const cy = H / 2;
    const x = cx - cardW / 2; const y = cy - cardH / 2;
    ctx.fillStyle = 'rgba(7,19,36,0.95)';
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, cardW, cardH, 18);
    ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '800 42px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 16;
    ctx.fillText('RUN COMPLETE', cx, y + 70);
    ctx.shadowBlur = 0;
    ctx.font = '800 64px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(this.score.toLocaleString(), cx, y + 160);
    ctx.font = '700 22px Rajdhani, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('WAVE ' + this.wave + '   ·   MAX COMBO ' + this.maxCombo, cx, y + 210);
    ctx.fillStyle = COLORS.white;
    ctx.font = '700 20px Rajdhani, sans-serif';
    ctx.fillText('ENTER INITIALS FOR BOOTH LEADERBOARD', cx, y + 280);
    for (let i = 0; i < 3; i++) {
      const bx = cx - 90 + i * 90;
      ctx.strokeStyle = i === this.initialIdx ? COLORS.gold : COLORS.cyan;
      ctx.lineWidth = i === this.initialIdx ? 3 : 2;
      roundRect(ctx, bx - 30, y + 310, 60, 70, 10);
      ctx.stroke();
      ctx.font = '800 40px Orbitron, sans-serif';
      ctx.fillStyle = COLORS.white;
      ctx.fillText(this.initials[i], bx, y + 358);
    }
    ctx.font = '600 18px Rajdhani, sans-serif';
    ctx.fillStyle = 'rgba(244,248,255,0.7)';
    ctx.fillText('Arrows change letters  ·  ENTER saves  ·  ESC returns to title', cx, y + 430);
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('CLOUD9  ·  ORBIT RUSH  ·  BOOTH RANK CARD', cx, y + 500);
    ctx.restore();
  }

  private drawLeaderboardScreen(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(3,9,18,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = '800 48px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.shadowColor = COLORS.cyan;
    ctx.shadowBlur = 18;
    ctx.fillText('BOOTH LEADERBOARD', W / 2, 120);
    ctx.shadowBlur = 0;
    ctx.font = '700 20px Rajdhani, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('CLOUD9 ORBIT RUSH  ·  LOCAL HIGH SCORES', W / 2, 160);
    const startY = 220;
    this.board.forEach((e, i) => {
      const yy = startY + i * 58;
      const highlight = this.lastRank === i + 1;
      ctx.fillStyle = highlight ? 'rgba(245,197,66,0.12)' : 'rgba(0,174,239,0.06)';
      roundRect(ctx, W / 2 - 420, yy - 34, 840, 50, 10);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.font = '800 24px Orbitron, sans-serif';
      ctx.fillStyle = i === 0 ? COLORS.gold : COLORS.white;
      ctx.fillText(String(i + 1).padStart(2, '0'), W / 2 - 390, yy);
      ctx.fillStyle = COLORS.cyan;
      ctx.fillText(e.name, W / 2 - 300, yy);
      ctx.fillStyle = COLORS.white;
      ctx.fillText(e.score.toLocaleString(), W / 2 - 80, yy);
      ctx.fillStyle = 'rgba(244,248,255,0.65)';
      ctx.font = '700 18px Rajdhani, sans-serif';
      ctx.fillText('W' + e.wave + '  ·  combo ' + e.combo, W / 2 + 160, yy);
    });
    ctx.textAlign = 'center';
    ctx.font = '800 24px Orbitron, sans-serif';
    ctx.fillStyle = COLORS.cyan;
    ctx.fillText('TAP / ENTER TO PLAY AGAIN', W / 2, H - 80);
    ctx.restore();
  }

  private drawFrameChrome(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(0,174,239,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.strokeStyle = 'rgba(245,197,66,0.25)';
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 3;
    const c = 28;
    const corners: [number, number, number, number][] = [
      [24, 24, 1, 1], [W - 24, 24, -1, 1], [24, H - 24, 1, -1], [W - 24, H - 24, -1, -1],
    ];
    for (const [ox, oy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(ox, oy + dy * c);
      ctx.lineTo(ox, oy);
      ctx.lineTo(ox + dx * c, oy);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
