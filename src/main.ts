import { Game } from "./game/Game";

const canvas = document.getElementById("game") as HTMLCanvasElement | null;
const boot = document.getElementById("boot");
if (!canvas) throw new Error("#game canvas missing");

const game = new Game(canvas);
game.start();

declare global {
  interface Window {
    __ORBIT_RUSH__: Game;
  }
}
window.__ORBIT_RUSH__ = game;

requestAnimationFrame(() => {
  boot?.classList.add("hidden");
  window.setTimeout(() => boot?.remove(), 500);
});

document.addEventListener(
  "touchmove",
  (e) => {
    e.preventDefault();
  },
  { passive: false }
);

export { game };
