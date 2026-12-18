export class Input {
  readonly keys = new Set<string>();
  pointerX = 960;
  pointerY = 900;
  pointerDown = false;
  private pulseQueued = false;
  private startQueued = false;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  dispose(): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
  }

  private toCanvas(e: PointerEvent): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * this.canvas.width,
      y: ((e.clientY - r.top) / r.height) * this.canvas.height,
    };
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.code);
    if (["Space", "KeyZ", "KeyX", "Enter"].includes(e.code)) e.preventDefault();
    if (e.code === "Space" || e.code === "KeyZ") this.pulseQueued = true;
    if (e.code === "Enter" || e.code === "Space") this.startQueued = true;
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.canvas.setPointerCapture(e.pointerId);
    const p = this.toCanvas(e);
    this.pointerX = p.x;
    this.pointerY = p.y;
    this.pointerDown = true;
    this.startQueued = true;
    if (e.button === 2 || p.x > this.canvas.width - 220 && p.y > this.canvas.height - 160) {
      this.pulseQueued = true;
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const p = this.toCanvas(e);
    this.pointerX = p.x;
    this.pointerY = p.y;
  };

  private onPointerUp = (): void => {
    this.pointerDown = false;
  };

  axis(): { x: number; y: number } {
    let x = 0;
    let y = 0;
    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) x -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) x += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) y -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) y += 1;
    return { x, y };
  }

  consumePulse(): boolean {
    const v = this.pulseQueued;
    this.pulseQueued = false;
    return v;
  }

  consumeStart(): boolean {
    const v = this.startQueued;
    this.startQueued = false;
    return v;
  }
}
