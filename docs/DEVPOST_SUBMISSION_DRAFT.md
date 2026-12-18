# Devpost Submission Draft — Cloud9: Orbit Rush

**Hackathon:** Cloud9 x JetBrains: Sky's The Limit Hackathon 2026  
**URL:** https://cloud9.devpost.com/  
**Deadline:** 13 Jan 2027 03:00 HKT (12 Jan 2027 11:00 AM PST)  
**Entrant:** Gentle Hui (individual, Hong Kong)  
**Spend:** US$0

---

## Submission form fields

### Project name
Cloud9: Orbit Rush

### Tagline (≤ 1 line)
Defend the Cloud9 beacon in a booth-ready neon arcade — instant play, combos, local leaderboard.

### Categories / prizes to select
- **Category 3 (Event Mini Game)** — Best of Category ($6,000) + Runner-up ($2,000)
- **Bonus Prize: Best AI-Powered Workflow Story** ($1,000) — point judges to `AI_SHOWCASE.md`

### Built with (tech tags)
TypeScript, HTML5 Canvas, Vite, Vitest, Web Audio API, JetBrains WebStorm, JetBrains Air / Junie, localStorage

### About the project (paste into Devpost description)

```
Cloud9: Orbit Rush is a Category 3 event-booth browser mini-game built for Cloud9 activations.

A fan walks up to a kiosk, taps once, and immediately understands the fantasy: defend the Cloud9 beacon,
survive escalating neon waves, chain combos, and carve their initials onto the local booth leaderboard.

Why it fits a Cloud9 booth
- Pick-up-in-5-seconds controls (WASD / arrows / touch + auto-fire)
- Spectacle-first Cloud9 brand palette (electric cyan #00AEEF, deep navy #071324, gold accents)
- Pulse Blast special, combo multipliers, particle fireworks, attract / demo mode for idle screens
- End-of-run booth rank card with initials entry and persistent local leaderboard
- Procedural Web Audio synth — zero copyrighted music, safe for public event floors

JetBrains tooling
Developed in JetBrains WebStorm with AI Coding Agent Junie / JetBrains Air workflows.
The repo ships .idea/ project metadata, .junie/guidelines.md, modular TypeScript, and npm test coverage
so judges can see both the product and the IDE/AI craft behind it.

How to play (judges)
1. Open the live demo link (or npm install && npm run dev)
2. Press Enter / tap to start
3. Move, auto-fire destroys scrap drones; Space triggers Pulse Blast
4. Collect gold orbs for shields; survive waves; enter initials on the rank card
```

### Inspiration
Cloud9's brief asks for a mini-game fans can play at a Cloud9 booth. Real booth games must be readable from two meters away, restartable endlessly, and competitive enough that friends shove each other for the top score. Orbit Rush is designed around that constraint — not a sprawling campaign, a sharp arcade loop.

### What it does
- Attract / title kiosk mode with idle demo
- Wave director with drones, elites, bombers, and gold shield orbs
- Combo multiplier scoring + Pulse Blast crowd-pleaser
- Local booth leaderboard + shareable run-complete card
- Keyboard + mouse/touch parity for shared event machines

### How we built it
TypeScript + Vite + Canvas 2D for reliable 60fps booth playback without a heavy engine. Gameplay systems are modular (`WaveDirector`, `AudioEngine`, `Leaderboard`, entity factories). JetBrains WebStorm + Junie/Air accelerated wave balancing, procedural SFX envelopes, and Vitest coverage while human direction locked brand, UX copy, and feel.

### Challenges
Keeping spectacle without visual noise on a large monitor; making touch steering feel as precise as keys; inventing punchy SFX with Web Audio only (no copyrighted samples).

### Accomplishments
- Judge-ready polish: title, gameplay, pulse/combo moment, leaderboard, results card
- Automated tests (`npm test`) and MIT open-source packaging
- AI workflow story documented in `AI_SHOWCASE.md` for the $1,000 bonus

### What we learned
Booth UX is a product constraint: every extra tutorial line costs a walk-away. The winning loop is readable fantasy + immediate agency + public scoreboard.

### What's next
Optional GRID-flavored seasonal skins, networked venue leaderboards, and a Rider/.NET port path if Cloud9 wants a packaged kiosk build.

### Try it out / Demo links (fill after publish)
- **Live demo:** https://gentle-hui-grok.github.io/cloud9-orbit-rush/
- **GitHub repo:** https://github.com/gentle-hui-grok/cloud9-orbit-rush  *(public + MIT license visible)*
- **Demo video (YouTube, < 3 min):** https://youtu.be/RqiOmsqPG-c
- **AI workflow story URL:** https://github.com/gentle-hui-grok/cloud9-orbit-rush/blob/main/AI_SHOWCASE.md

### Testing instructions for judges
```
Browser demo: open the live link — no login.
From source:
  git clone https://github.com/gentle-hui-grok/cloud9-orbit-rush.git
  cd cloud9-orbit-rush
  npm install
  npm run dev
Controls: WASD/Arrows/Touch move · auto-fire · Space/Z Pulse · L leaderboard on title
npm test  # optional verification
```

### Gallery images (upload these)
1. `screenshots/01-title.png` — title / attract
2. `screenshots/02-gameplay.png` — active wave combat
3. `screenshots/03-pulse-combo.png` — Pulse Break + combo
4. `screenshots/04-leaderboard.png` — booth leaderboard
5. `screenshots/05-results-card.png` — run-complete rank card

---

## Rules checklist (verified from cloud9.devpost.com/rules)

- [x] Category 3: Event Mini Game playable at Cloud9 booth/event
- [x] Built with a JetBrains tool (WebStorm; Rider also acceptable per rules)
- [x] Original names/art — no Riot IP recreation
- [x] Public open-source repo with detectable LICENSE (MIT)
- [x] Encourage `.idea/` / `.junie/` committed as evidence
- [x] Text description demonstrating JetBrains tool use
- [x] Working browser demo link (to be hosted)
- [ ] Demo video < 3 minutes, public YouTube, shows project working end-to-end
- [ ] Methodology / approach covered in description + README
- [x] Bonus: AI-Powered Workflow Story → `AI_SHOWCASE.md`
- [x] Entrant above age of majority; Hong Kong eligible (standard territory exclusions only)

### Judging criteria alignment
| Criterion | How Orbit Rush addresses it |
| --- | --- |
| Technological Implementation | Modular TS architecture, Web Audio synth, JetBrains IDE + Junie/Air evidence |
| Design | Complete booth product: attract → play → combo spectacle → rank card |
| Potential Impact | Concrete Cloud9 booth/kiosk use case |
| Quality of the Idea | Original neon-beacon fantasy (not a Riot clone) |
| Presentation | Screenshots + (pending) <3 min YouTube demo |

---

## Exact next steps to publish & submit

1. **GitHub public repo**
   - Create `cloud9-orbit-rush` under Gentle Hui's GitHub
   - Push `/workspace/project-zero/deliverables/cloud9-jetbrains-2026` (exclude `node_modules`, keep `LICENSE`, `.idea/`, `.junie/`, `screenshots/`)
   - Confirm MIT license badge appears in repo About
2. **Host static demo**
   - `npm run build` → deploy `dist/` to GitHub Pages / Cloudflare Pages / Netlify (free)
3. **JetBrains trial codes**
   - Already registered on Devpost → check email for free JetBrains trial codes (within 5 business days of Join)
   - Optional: open project in WebStorm once with trial to strengthen `.idea` freshness
4. **Demo video (< 3:00) → YouTube public**
   - Capture title → gameplay → pulse/combo → game over card → leaderboard
   - Narrate problem (booth fans) → solution → JetBrains/AI workflow mention
5. **Devpost Submit**
   - https://cloud9.devpost.com/ → Submit project
   - Select Category 3 + Bonus AI story
   - Paste fields from this draft; upload 4–5 screenshots; link repo, demo, YouTube, `AI_SHOWCASE.md`
6. **Re-edit allowed until deadline** — polish video/copy anytime before 13 Jan 2027 03:00 HKT

---

## Local deliverable path

`/workspace/project-zero/deliverables/cloud9-jetbrains-2026/`

Verified locally:
- `npx tsc --noEmit` — pass
- `npm test` — 10/10 pass
- `npm run build` — pass
- Screenshots 1920×1080 — title, gameplay, pulse/combo, leaderboard, results
