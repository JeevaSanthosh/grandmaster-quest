# ♞ Grandmaster Quest

**An interactive chess academy that takes one player from "how does the horsey move?" to serious grandmaster prep — powered by Stockfish, tracked with Elo, and backed by a GitHub knowledge base.**

A pure static web app: no server, no build step, no dependencies to install. Push it to GitHub, enable Pages, and it runs every time the URL is opened.

---

## ✨ Features

### 🎯 Adaptive placement test
New players start with 1–3 quick **real games** against Stockfish. The app measures each game's result *and* average centipawn loss per move in realtime, adapting the engine's strength between games. Clearly-new or clearly-strong players are placed after a single game; borderline players get up to three. Output: the correct starting level (1–10) and a provisional Elo — no one grinds through lessons they've already outgrown.

### 🪜 12-level mastery curriculum
| Levels | What's trained | How |
|---|---|---|
| 1–4 | Piece movement: pawn, knight, bishop/rook, queen/king | Interactive star-collecting drills |
| 5 | Castling, en passant, promotion | Quiz with instant explanations |
| 6 | Checkmate patterns (back-rank, ladder, queen mates) | Real mate-in-1 puzzles |
| 7 | Modern opening trends (Italian revival, London boom, engine-era h-pawn attacks, the Sicilian) | Quiz |
| 8 | Opening Lab: White Weapons — Italian, London, Vienna, Queen's Gambit | Repertoire trainer |
| 9 | Opening Lab: Black Weapons — Najdorf, Caro-Kann, Scandinavian, KID | Repertoire trainer |
| 10–12 | Rated arena play vs ~800 / ~1300 / full-strength engine | Realtime matches |

Every mission in a level must be cleared before **automatic level-up** — no gaps in the fundamentals. Struggle badly at an arena level (3 straight low-accuracy losses) and the coach gently offers a step back to sharpen up.

### ↺ Review any cleared level
Every cleared level stays open on the wall chart with a **Review** button — replay its drills, quizzes, mate puzzles, or arena from the first mission any time. Progress and XP stay banked; reviewing never resets anything.

### 📚 Chess handbook — the complete technical foundation
Eight kid-friendly reference chapters, always available from the home screen:

1. **The board & coordinates** — files, ranks, square names, "light on the right", center vs flanks
2. **How every piece moves & piece values** — full movement rules + the 1/3/3/5/9 trading calculator
3. **Special moves** — castling conditions, en passant timing, promotion & underpromotion
4. **Check, checkmate, stalemate & every draw** — the three escapes from check, plus threefold, 50-move, insufficient material, agreement
5. **Chess notation (SAN)** — reading Nf3, Bxc6, O-O, e8=Q, +, #, !, ??
6. **The three phases** — opening principles, middlegame planning, endgame technique
7. **Tactics glossary** — fork, pin, skewer, discovered attack, double check, back-rank mate, hanging pieces
8. **Tournament rules & etiquette** — touch move, clocks & time controls, sportsmanship
9. **📖 Opening walkthroughs** — every trainer line stepped through move-by-move on a live board, with the WHY behind each move
10. **🏁 Endgame essentials** — king activation, passed pawns, the three must-know endgames, opposition

### ⚔ Realtime matches vs Stockfish (WASM)
- Play as **White, Black, or random** — the board flips for Black
- Optional **clocks**: 10 / 5 / 3 minutes with flag-fall detection
- **Live eval bar** and **live accuracy %** updated as you play
- Encouraging hype quotes + sound effects on strong moves (captures, checks, castling, promotions)
- Non-spoiler **hints** that point at the right piece without giving the move away

### ❓ Live in-match explainer (Claude-powered)
With an Anthropic API key set in ⚙ Settings, Claude sits in on every match:
- **Auto-commentary** after each engine move — what it does or threatens, and what to watch for, in plain kid language
- **"Why?" button** — on-demand breakdown of the last move or two: what happened, why it matters (using the engine's centipawn data), and what to think about next
- **Ask-the-coach box** — type any question mid-game ("why did it take my knight?", "should I castle now?") and get a teaching answer that explains the idea without spoiling the best move

Without a key, a built-in fallback explainer still describes captures, checks, castling, point values, and flags blunders from the engine's numbers.

### 📈 Elo rating tracking
Provisional rating from placement, then standard K=40 updates after every rated game against the engine's mapped strength. Full rating curve charted on the dashboard.

### 📋 Post-match coach report
After **every** match: accuracy score, blunder list with exact move numbers and centipawn losses, what went well, three actionable improvement targets, and a motivational quote. The report engine is Stockfish-powered and fully local; the Claude key upgrades it to natural-language coaching.

### 📖 Opening repertoire trainer — 8 modern lines
**White**: Italian Game, London System, Vienna Game & Gambit, Queen's Gambit. **Black**: Sicilian Najdorf, Caro-Kann, Scandinavian, King's Indian. Play your side's book moves from memory; each correct move shows its "why". Wrong move → retry → targeted hint. Three clean run-throughs = line mastered. Levels 8–9 (the Opening Labs) require one clean run of each line to advance.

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
git clone https://github.com/<YOUR-USERNAME>/grandmaster-quest.git
cd grandmaster-quest
# make changes, then:
git add -A && git commit -m "update" && git push
```

On github.com: **repo → Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder `/ (root)` → Save.**

Live within ~2 minutes at:

```
https://<YOUR-USERNAME>.github.io/grandmaster-quest/
```

No server, no CI, no secrets required — the site runs on every visit, and every push redeploys automatically.

## 🔑 Configure the knowledge base (optional)

1. Create a **private** repo, e.g. `chess-knowledge-base`
2. GitHub → Settings → Developer settings → **Fine-grained personal access tokens** → New token → restrict to that one repo → Permissions → **Contents: Read and write**
3. In the app: **⚙ Settings** → enter owner, repo name, token → Save

The token is stored only in the player's browser (`localStorage`) and is scoped to a single repo. Matches auto-sync on completion; the dashboard has a manual "Sync now" button.

## 🤖 Coaching: free by default, Claude as an upgrade

The **built-in Stockfish coach is free** and is the default: it explains engine moves, answers "Why?" with real centipawn data, gives hints, and writes the post-match reports — all in the browser, no account, no cost. Adding an Anthropic API key in **⚙ Settings** upgrades commentary, Q&A, and reports to natural language — note the Anthropic API is **paid** (there is no free tier); use a low-spend-limit key.

## 🔐 Key security

The repo and the GitHub Pages site are public — so no token or API key ever appears in either. Keys entered in Settings are encrypted **on the device** with AES-256-GCM (key derived from the parent PIN via PBKDF2, 150k iterations) before being stored; only ciphertext sits in localStorage, and decryption happens in memory after a PIN prompt, once per session.

## 🧱 Project structure

```
grandmaster-quest/
├── index.html          # app shell — all screens (incl. handbook & ask-the-coach UI)
├── .nojekyll           # tells GitHub Pages to serve files as-is
├── assets/
│   └── style.css       # design system (tournament-green board, amber clock accents)
└── js/
    ├── levels.js       # curriculum, quizzes, mate puzzles, repertoire lines, handbook  ← edit to customize
    ├── board.js        # board rendering, flip support for Black
    ├── engine.js       # Stockfish WASM wrapper (blob Web Worker, UCI queue)
    ├── app.js          # profile/storage, Elo math, sound/voice, GitHub sync, dashboard, handbook renderer
    └── modes.js        # drills, placement, realtime matches, explainer/Q&A, repertoire trainer, reports
```

## ⚙ How the chess brain works

- **Rules**: [chess.js](https://github.com/jhlywa/chess.js) 0.10.3 (CDN) — legality, mate/stalemate/draw detection, PGN
- **Engine**: [stockfish.js](https://github.com/nmrugg/stockfish.js) (CDN) fetched into a blob Web Worker at runtime — zero vendored binaries, GitHub Pages friendly
- **Strength**: Stockfish `Skill Level` 0–20, mapped to approximate Elo (500 → 2850) for rating math and matchmaking
- **Accuracy**: average centipawn loss per player move, from shallow evals run while you think: `loss = max(0, evalBefore + evalAfter)` in side-to-move perspective, clamped at ±1000
- **Placement mapping**: avg centipawn loss bands → levels 1–7; sub-65cp players slot into arenas 8–10 based on the strongest engine they beat

## 📜 Version history

See **[CHANGELOG.md](CHANGELOG.md)** for full details.

- **v3** — Opening walkthroughs on a live board, 4 new trending lines (Vienna, Queen's Gambit, Scandinavian, KID), two Opening Lab levels (curriculum now 12 levels, auto-migrated), encrypted key vault (AES-256-GCM + PIN), endgame handbook chapter, upgraded free coach
- **v2** — Chess handbook (8 reference chapters), replayable cleared levels, live Claude in-match explainer ("Why?" + ask-the-coach), richer auto-commentary
- **v1** — Placement test, 10-level curriculum, realtime Stockfish matches (colors + clocks), Elo tracking, coach reports, repertoire trainer, voice/SFX, parent dashboard, GitHub knowledge base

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
