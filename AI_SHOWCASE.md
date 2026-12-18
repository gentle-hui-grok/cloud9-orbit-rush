# Best AI-Powered Workflow Story — Cloud9: Orbit Rush

**Hackathon:** Cloud9 x JetBrains: Sky's The Limit Hackathon 2026  
**Category:** 3 — Event Mini Game  
**Entrant:** Gentle Hui (Hong Kong)  
**Primary JetBrains tools:** WebStorm, JetBrains Air, AI Coding Agent Junie

## The problem I refused to ship half-solved

Booth games die in two ways: they look unfinished on a 55" monitor, or they ask too much of a passer-by holding a drink. I wanted **Orbit Rush** to feel like a real Cloud9 activation — cyan glow, instant start, addictive score chase — not a game-jam stub.

## How JetBrains AI changed the loop

### 1. WebStorm as the cockpit
I kept the entire TypeScript canvas architecture inside WebStorm so navigation, rename refactorings, and inspections stayed trustworthy while the game grew from a single file into modular systems (`WaveDirector`, `AudioEngine`, `Leaderboard`, entity factories).

### 2. Junie / JetBrains Air for paired design spikes
Instead of pasting random snippets from the open web, I used Junie / Air inside the IDE to:
- draft wave pacing tables and reject ones that spiked unfairly on wave 3
- propose procedural Web Audio envelopes so the booth never depends on copyrighted tracks
- generate Vitest cases around hit-testing, leaderboard ranking, and spawn plans
- review my own rendering code for wasted allocations in the 60fps path

The important part: **I stayed the art director and booth UX owner.** AI accelerated the boring correctness work; every neon read, combo threshold, and kiosk copy decision was intentional.

### 3. Evidence left in the repo
- `.idea/` — WebStorm project configuration committed for judges
- `.junie/guidelines.md` — standing instructions I gave the coding agent (brand palette, booth UX rules, no copyrighted audio)
- `npm test` suite — regression net so polish passes did not break scoring math

## What "AI-powered" meant in practice (not vibes)

| Task | Human decision | AI-assisted acceleration |
| --- | --- | --- |
| Booth fantasy & name | Orbit Rush / defend the beacon | Alternatives brainstormed, then cut hard |
| Brand palette | Locked to Cloud9 cyan/navy/gold | Contrast checks on HUD text |
| Wave feel | Escalation + elite packs every 3 | Rapid simulate-and-tweak of spawn delays |
| Audio | Zero third-party samples | Synth envelopes & noise bursts drafted, then ear-tuned |
| Tests | Must cover scoring invariants | Scaffolded cases, then asserted real edge ranks |

## Result

A judge-ready Category 3 entry that:
1. Opens in a browser and plays immediately on a booth machine
2. Shows clear JetBrains IDE / AI-agent workflow evidence in-repo
3. Ships MIT-licensed, documented, and covered by automated tests

If Cloud9 put this on a kiosk tomorrow, a fan could walk up, tap, and chase the leaderboard before their next panel — that was the bar.

— Gentle Hui
