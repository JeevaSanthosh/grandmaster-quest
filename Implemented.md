# ♞ Grandmaster Quest

A single-player chess academy for kids & teens on the road to grandmaster. Pure static site — no build step, no server. Push it to GitHub, switch on Pages, and it runs every time the URL is opened.

## Features

- **Placement test** — 1–3 adaptive realtime games vs Stockfish. Measures result + average centipawn loss per move, then places the player at the right level (1–10) with a starting Elo. Clearly-strong or clearly-new players are placed after a single game; borderline players get up to three.
- **10-level curriculum** — piece-movement drills (pawn → queen), special-moves quiz (castling, en passant, promotion), mate-in-1 patterns, a 2026 opening-trends quiz, then three rated arenas (~800 / ~1300 / full strength). Every mission in a level must be cleared before auto level-up.
- **Realtime matches vs Stockfish WASM** — play as **White or Black** (or random), with optional **clocks** (10/5/3 min), live eval bar, live accuracy %, hype quotes + sound effects on strong moves.
- **Elo tracking** — provisional rating from placement, K=40 updates after every rated game, curve charted on the dashboard.
- **Post-match coach report** — accuracy, blunder list with exact move numbers and centipawn losses, strengths, three actionable improvement targets, motivational quote. (Plugs into Claude for richer natural-language reports if you add an Anthropic API key in Settings.)
- **Opening repertoire trainer** — Italian, London, Najdorf, Caro-Kann. Play your side's book moves from memory; 3 clean run-throughs = mastered.
- **Voice narration + SFX** — Web Speech coach lines and WebAudio move/capture/check/win sounds (both toggleable).
- **Parent/coach dashboard** — PIN-protected: Elo curve, W/D/L, board time, average accuracy, repertoire mastery, recent coach notes.
- **GitHub knowledge base** — every match (PGN, accuracy, blunders, report) plus the player profile is committed as JSON to a repo of your choice: `knowledge-base/<player>/matches/*.json` and `profile.json`.
- **Resume where you left off** — profile persists in the browser; daily streak tracking.

## Deploy on GitHub Pages (runs on every URL visit)

```bash
# from inside this folder
git init
git add .
git commit -m "Grandmaster Quest v1"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/grandmaster-quest.git
git push -u origin main
```

Then on github.com: **repo → Settings → Pages → Source: Deploy from a branch → Branch: `main` / root → Save.**
Your app goes live at `https://<YOUR-USERNAME>.github.io/grandmaster-quest/` within a minute or two.

## Set up the GitHub knowledge base (optional)

1. Create a (private) repo, e.g. `chess-knowledge-base`.
2. Create a **fine-grained personal access token**: GitHub → Settings → Developer settings → Fine-grained tokens → select **only** that repo → Permissions → **Contents: Read and write**.
3. In the app: **⚙ Settings** → enter owner, repo, token → Save.
4. Every finished match auto-commits; the dashboard also has a manual "Sync now" button.

The token never leaves the player's browser (stored in `localStorage`). Use a token scoped to that one repo only.

## Optional Claude coach

Add an Anthropic API key in **⚙ Settings** for live natural-language commentary, smarter hints, and richer match reports. Without a key, the built-in Stockfish coach handles hints, commentary and reports locally (and works offline-ish). Note: a key in a browser is visible to whoever uses that browser — use a low-limit key on a shared/family device.

## Tech notes

- `chess.js` (rules) from cdnjs; `stockfish.js` (engine) fetched from CDN into a blob Web Worker — works on GitHub Pages with zero vendored binaries.
- Accuracy = average centipawn loss per player move, measured with shallow engine evals while you think (`loss = max(0, evalBefore + evalAfter)` from side-to-move perspective).
- Engine strength uses Stockfish's `Skill Level` (0–20) mapped to approximate Elo for rating math.
- Everything is vanilla JS/CSS — edit `js/levels.js` to change the curriculum or repertoire lines.

## Roadmap ideas

Deeper puzzle sets via the Lichess puzzle API, spaced repetition on repertoire lines, per-move clock increments, multi-profile support, and reading the GitHub knowledge base back for long-term trend analysis.
