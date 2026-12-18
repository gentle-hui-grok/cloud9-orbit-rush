import { chromium } from 'playwright';
import { createServer } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'screenshots');

const server = await createServer({
  root,
  server: { port: 5179, strictPort: true },
});
await server.listen();
const url = 'http://127.0.0.1:5179/';
console.log('dev server', url);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 },
  deviceScaleFactor: 1,
});

await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__ORBIT_RUSH__);
await page.waitForTimeout(800);

async function shot(name, fn) {
  await page.evaluate(async (fnName) => {
    const g = window.__ORBIT_RUSH__;
    g[fnName]();
  }, fn);
  await page.waitForTimeout(500);
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, type: 'png' });
  console.log('wrote', file);
}

await shot('01-title.png', 'forceTitle');
await shot('02-gameplay.png', 'forceGameplayShowcase');
await shot('03-pulse-combo.png', 'forcePulseMoment');
await shot('04-leaderboard.png', 'forceLeaderboard');
await shot('05-results-card.png', 'forceGameOverCard');

await browser.close();
await server.close();
console.log('done');
