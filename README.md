# ♞ Grandmaster Quest

**An interactive chess academy that takes one player from "how does the horsey move?" to serious grandmaster prep — powered by Stockfish, tracked with Elo, and backed by a GitHub knowledge base.**

A pure static web app: no server, no build step, no dependencies to install. Push it to GitHub, enable Pages, and it runs every time the URL is opened.

---

## ✨ Features

### 🎯 Adaptive placement test
New players start with 1–3 quick **real games** against Stockfish. The app measures each game's result *and* average centipawn loss per move in realtime, adapting the engine's strength between games. Clearly-new or clearly-strong players are placed after a single game; borderline players get up to three. Output: the correct starting level (1–10) and a provisional Elo — no one grinds through lessons they've already outgrown.

### 🪜 10-level mastery curriculum
| Levels | What's trained | How |
|---|---|---|
| 1–4 | Piece movement: pawn, knight, bishop/rook, queen/king | Interactive star-collecting drills |
| 5 | Castling, en passant, promotion | Quiz with instant explanations |
| 6 | Checkmate patterns (back-rank, ladder, queen mates) | Real mate-in-1 puzzles |
| 7 | Modern opening trends (Italian revival, London boom, engine-era h-pawn attacks, the Sicilian) | Quiz |
| 8–10 | Rated arena play vs ~800 / ~1300 / full-strength engine | Realtime matches |

Every mission in a level must be cleared before **automatic level-up** — no gaps in the fundamentals. Struggle badly at an arena level (3 straight low-accuracy losses) and the coach gently offers a step back to sharpen up.

### ⚔ Realtime matches vs Stockfish (WASM)
- Play as **White, Black, or random** — the board flips for Black
- Optional **clocks**: 10 / 5 / 3 minutes with flag-fall detection
- **Live eval bar** and **live accuracy %** updated as you play
- Encouraging hype quotes + sound effects on strong moves (captures, checks, castling, promotions)
- Non-spoiler **hints** that point at the right piece without giving the move away

### 📈 Elo rating tracking
Provisional rating from placement, then standard K=40 updates after every rated game against the engine's mapped strength. Full rating curve charted on the dashboard.

### 📋 Post-match coach report
After **every** match: accuracy score, blunder list with exact move numbers and centipawn losses, what went well, three actionable improvement targets, and a motivational quote. The report engine is Stockfish-powered and fully local; add an Anthropic API key in Settings for richer natural-language coaching from Claude.

### 📖 Opening repertoire trainer
Four modern, club-tested lines — **Italian Game**, **London System**, **Sicilian Najdorf**, **Caro-Kann** — trained by playing your side's book moves from memory. Wrong move → retry → targeted hint. Three clean run-throughs = line mastered.

### 🔊 Voice narration & sound effects
Web Speech coach lines ("Check! Defend your king.") and WebAudio move/capture/check/victory sounds. Both toggleable in Settings.

### 👨‍👩‍👧 Parent / coach dashboard
PIN-protected view of everything that matters: Elo curve, win/draw/loss record, total board time, average accuracy trend, repertoire mastery, and the most recent coach notes — plus a one-click knowledge-base sync.

### ☁ GitHub knowledge base
Every finished match commits a JSON record to a repo of your choice:

```
knowledge-base/
└── <player>/
    ├── profile.json              # level, elo history, stats, accuracy trend
    └── matches/
        └── 2026-08-04T14-30-00.json   # PGN, result, accuracy, blunders, full report
```

Over time this becomes a personal training database you can analyze, chart, or feed into other tools.

### 🔥 Daily continuity
Progress persists in the browser — come back tomorrow and you're greeted at the same level with your streak counter ticking up. Same level, fresh match.

---

## 🚀 Deploy on GitHub Pages

```bash
git clone <this repo>   # or unzip the project folder
cd grandmaster-quest
git remote add origin https://github.com/<YOUR-USERNAME>/grandmaster-quest.git
git branch -M main
git push -u origin main
```

Then on github.com: **repo → Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.**

Live within ~2 minutes at:

```
https://<YOUR-USERNAME>.github.io/grandmaster-quest/
```

No server, no CI, no secrets required — the site runs on every visit.

## 🔑 Configure the knowledge base (optional)

1. Create a **private** repo, e.g. `chess-knowledge-base`
2. GitHub → Settings → Developer settings → **Fine-grained personal access tokens** → New token → restrict to that one repo → Permissions → **Contents: Read and write**
3. In the app: **⚙ Settings** → enter owner, repo name, token → Save

The token is stored only in the player's browser (`localStorage`) and is scoped to a single repo. Matches auto-sync on completion; the dashboard has a manual "Sync now" button.

## 🤖 Optional Claude coach

Add an Anthropic API key in **⚙ Settings** to upgrade live commentary, hints, and match reports to natural-language coaching. Without it, the built-in Stockfish coach covers everything locally. On shared devices, use a low-spend-limit key — anything stored in a browser is readable by whoever uses that browser.

## 🧱 Project structure

```
grandmaster-quest/
├── index.html          # app shell — all screens
├── .nojekyll           # tells GitHub Pages to serve files as-is
├── assets/
│   └── style.css       # design system (tournament-green board, amber clock accents)
└── js/
    ├── levels.js       # curriculum, quizzes, mate puzzles, repertoire lines  ← edit to customize
    ├── board.js        # board rendering, flip support for Black
    ├── engine.js       # Stockfish WASM wrapper (blob Web Worker, UCI queue)
    ├── app.js          # profile/storage, Elo math, sound/voice, GitHub sync, dashboard
    └── modes.js        # drills, placement, realtime matches, repertoire trainer, reports
```

## ⚙ How the chess brain works

- **Rules**: [chess.js](https://github.com/jhlywa/chess.js) 0.10.3 (CDN) — legality, mate/stalemate/draw detection, PGN
- **Engine**: [stockfish.js](https://github.com/nmrugg/stockfish.js) (CDN) fetched into a blob Web Worker at runtime — zero vendored binaries, GitHub Pages friendly
- **Strength**: Stockfish `Skill Level` 0–20, mapped to approximate Elo (500 → 2850) for rating math and matchmaking
- **Accuracy**: average centipawn loss per player move, from shallow evals run while you think: `loss = max(0, evalBefore + evalAfter)` in side-to-move perspective, clamped at ±1000
- **Placement mapping**: avg centipawn loss bands → levels 1–7; sub-65cp players slot into arenas 8–10 based on the strongest engine they beat

## 🗺 Roadmap

- Lichess puzzle API feed with spaced repetition
- Per-move clock increments (e.g. 5+3)
- Multi-profile support for siblings/teams
- Reading the knowledge base back for long-term trend dashboards
- Endgame technique module (K+P, rook endings)

## 📄 License

MIT — train hard, share freely.

---

*Built for one future grandmaster at a time.* ♟→♛
