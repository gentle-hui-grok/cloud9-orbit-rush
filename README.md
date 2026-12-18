# Cloud9: Orbit Rush

**Category 3 — Event Mini Game** for [Cloud9 x JetBrains: Sky's The Limit Hackathon 2026](https://cloud9.devpost.com/)

> Defend the Cloud9 beacon. Climb the waves. Own the booth leaderboard.

Built by **Gentle Hui** (Hong Kong) with **JetBrains WebStorm** + AI Coding Agent workflows (Junie / JetBrains Air).

![Cloud9 Orbit Rush](screenshots/01-title.png)

## Why this exists

Cloud9 booth crowds need a game that anyone can understand in five seconds and still want to replay for the high score. **Orbit Rush** is a neon arcade survivor built for kiosk / event monitors:

- Instant-play attract mode + one-tap start
- Auto-fire twin blasters + rechargeable **Pulse Blast**
- Combo multiplier, escalating waves, gold shield orbs
- Local booth leaderboard + end-of-run rank card
- Keyboard **and** touch / mouse (booth-ready)
- Procedural Web Audio synth (zero copyrighted music)
- Cloud9 brand palette: electric cyan `#00AEEF`, deep navy `#071324`, gold accents

## Links

- **Play online:** https://gentle-hui-grok.github.io/cloud9-orbit-rush/
- **Demo video (YouTube):** https://youtu.be/RqiOmsqPG-c
- **Source:** https://github.com/gentle-hui-grok/cloud9-orbit-rush

## Play

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

### Controls

| Action | Keyboard | Touch / Mouse |
| --- | --- | --- |
| Move | WASD / Arrows | Drag / pointer follow |
| Pulse Blast | Space / Z | Tap **PULSE** button (bottom-right) or right-click |
| Start | Enter / Space / Tap | Tap anywhere on title |
| Leaderboard | L (on title) | — |

Production build:

```bash
npm run build
npm run preview
```

## Tests

```bash
npm test
```

## JetBrains tooling

This repository includes:

- `.idea/` WebStorm project metadata (open the folder in WebStorm / IntelliJ)
- `.junie/guidelines.md` AI agent guidelines used during development
- TypeScript + Vite module graph designed for JetBrains code insight / refactorings

See [`AI_SHOWCASE.md`](./AI_SHOWCASE.md) for the **Best AI-Powered Workflow Story** write-up (bonus prize).

## Architecture

```
src/
  main.ts                 Boot + kiosk helpers
  game/
    Game.ts               Mode loop, HUD, rendering
    WaveDirector.ts       Escalating wave plans
    entities.ts           Player / enemies / particles
    Input.ts              Keyboard + pointer
    AudioEngine.ts        Procedural SFX
    Leaderboard.ts        localStorage booth ranks
    constants.ts          Brand + tuning
```

## License

MIT © 2026 Gentle Hui — see [LICENSE](./LICENSE).

Cloud9 and JetBrains names are trademarks of their respective owners. This fan / hackathon project is not affiliated with or endorsed by Cloud9 or JetBrains beyond hackathon participation.
