/** Procedural Web Audio synth — zero external copyrighted audio */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = true;
  private bgInterval: number | null = null;

  async unlock(): Promise<void> {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") await this.ctx.resume();
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (this.master) this.master.gain.value = on ? 0.28 : 0;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = "sine",
    gain = 0.2,
    slideTo?: number
  ): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, gain = 0.12): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1200;
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur);
  }

  blip(): void { this.tone(880, 0.06, "square", 0.08); }
  shoot(): void { this.tone(520, 0.07, "sawtooth", 0.07, 180); }
  pulse(): void { this.tone(140, 0.35, "sine", 0.22, 60); this.noise(0.25, 0.1); }
  hit(): void { this.tone(240, 0.08, "triangle", 0.1, 90); this.noise(0.06, 0.08); }
  combo(): void { this.tone(660, 0.08, "square", 0.09); this.tone(990, 0.1, "square", 0.07); }
  powerup(): void { this.tone(440, 0.1, "sine", 0.1, 880); this.tone(880, 0.14, "sine", 0.08, 1320); }
  hurt(): void { this.tone(120, 0.25, "sawtooth", 0.16, 50); this.noise(0.2, 0.14); }
  gameOver(): void { this.tone(300, 0.2, "triangle", 0.12, 150); this.tone(180, 0.35, "sine", 0.14, 70); }
  uiConfirm(): void { this.tone(740, 0.09, "sine", 0.1); }
  wave(): void { this.tone(220, 0.15, "sine", 0.1, 440); }

  startAttractHum(): void {
    if (this.bgInterval !== null) return;
    this.bgInterval = window.setInterval(() => {
      if (!this.enabled) return;
      this.tone(110, 0.5, "sine", 0.03);
    }, 2400);
  }

  stopAttractHum(): void {
    if (this.bgInterval !== null) {
      clearInterval(this.bgInterval);
      this.bgInterval = null;
    }
  }
}
