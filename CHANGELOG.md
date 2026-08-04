# Changelog — ♞ Grandmaster Quest

All notable changes to this project. Format: newest first.

---

## v3 — Opening mastery, security & the free coach

### Added
- **📖 Interactive opening walkthroughs in the Handbook** — every trainer line explained move-by-move on a live board with Prev/Next stepping and a "why" for each ply. Covers all 8 lines; YOUR moves are labelled.
- **4 new trending opening lines** in the trainer (with full explanations):
  - **Vienna Game & Gambit** (White) — the internet-era sensation
  - **Queen's Gambit — classical main line** (White) — the timeless 1.d4 weapon
  - **Scandinavian Defence — Qa5 main line** (Black) — strike the center on move one
  - **King's Indian Defence setup** (Black) — the hypermodern counterpunch
- **2 new curriculum levels** — the curriculum grows from 10 → 12 levels:
  - **L8 · Opening Lab: White Weapons** — one clean run of Italian, London, Vienna, Queen's Gambit
  - **L9 · Opening Lab: Black Weapons** — one clean run of Najdorf, Caro-Kann, Scandinavian, KID
  - Arenas move to **L10/L11/L12**; existing saved profiles are auto-migrated (levels, arena wins, records).
- **🔐 Encrypted secret vault** — GitHub tokens and Anthropic API keys are now encrypted at rest with **AES-256-GCM**, key derived from the parent PIN via **PBKDF2 (150k iterations)**. Only ciphertext is stored on the device; decryption happens in memory after a PIN prompt, once per session. Nothing secret ever exists in the public repo or the deployed site code. Legacy plaintext keys keep working and are converted to encrypted storage on the next Settings save.
- **🏁 Endgame essentials** handbook chapter — king activation, passed pawns, the three must-know endgames (KQ/KR/KP vs K), opposition, and the golden trading rules.
- **Free built-in coach upgraded** — with no API key, the app now still explains every engine move (captures, checks, castling, threats prompt), reacts to the student's accuracy using live engine centipawn data, and answers "Why?" locally. Clarified throughout the UI: the Anthropic API is paid; the Stockfish coach is the free path and is the default.
- **Trainer teaches while you drill** — after every correct book move, the trainer now shows that move's "why," and Opening Lab levels show REQUIRED/✓ badges per line.

### Changed
- Placement can now land strong-but-unproven players at L8 (Opening Lab) instead of skipping straight to arenas; proven arena strength still places at L10–L12.
- Settings screen copy rewritten for key security and free-vs-paid coaching.

---

## v2 — Learn deeper, review freely, understand live

### Added
- **📚 Chess Handbook** — 8 kid-friendly reference chapters: the board & coordinates; piece movement & values; special moves; check/checkmate/stalemate & every draw; SAN notation; the three game phases; tactics glossary; tournament rules & etiquette.
- **↺ Review any cleared level** — cleared rungs on the wall chart keep a Review button; replaying never resets banked progress or XP.
- **❓ Live in-match explainer** — with a Claude key: auto-commentary after every engine move (what it does/threatens), an on-demand "Why?" breakdown of the last moves (fed with engine centipawn data), and an **ask-the-coach box** for free-form questions mid-game. Built-in fallback explainer without a key.

---

## v1 — The academy opens

### Added
- **Adaptive placement test** — 1–3 realtime games vs Stockfish; result + average centipawn loss decide starting level (1–10) and provisional Elo.
- **10-level curriculum** — piece drills (L1–4), special-moves quiz (L5), mate-in-1 patterns (L6), opening-trends quiz (L7), rated arenas ~800/~1300/full strength (L8–10); mastery-gated auto level-up; step-back suggestion after repeated low-accuracy arena losses.
- **Realtime matches vs Stockfish WASM** — White/Black/random with board flip, optional 10/5/3-minute clocks with flag-fall, live eval bar, live accuracy %, hype quotes + SFX on strong moves, non-spoiler hints.
- **Elo tracking** — K=40 updates per rated game, curve on the dashboard.
- **Post-match coach report** — accuracy, blunder list with move numbers & centipawn losses, strengths, 3 improvement targets, motivational quote.
- **Opening repertoire trainer** — Italian, London, Najdorf, Caro-Kann; 3 clean runs = mastered.
- **Voice narration + sound effects** (toggleable).
- **PIN-protected parent/coach dashboard** — Elo curve, W/D/L, board time, accuracy trend, repertoire mastery, coach notes.
- **GitHub knowledge base** — per-match JSON (PGN, accuracy, blunders, report) + rolling profile committed to a repo of your choice.
- **Daily continuity** — browser-persisted profile, streak tracking, resume at the same level.
