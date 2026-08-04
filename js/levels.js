/* Grandmaster Quest — curriculum & data */
"use strict";

const UNI = {p:{w:"♙",b:"♟"},n:{w:"♘",b:"♞"},b:{w:"♗",b:"♝"},r:{w:"♖",b:"♜"},q:{w:"♕",b:"♛"},k:{w:"♔",b:"♚"}};
const FILES = "abcdefgh";
const XP_PER_LEVEL = 100;

const HYPE = [
  "🔥 That move had grandmaster energy!",
  "⚡ Boom! The board just felt that.",
  "🧠 Big-brain play. Keep the pressure on!",
  "👑 Magnus would nod at that one.",
  "🎯 Sniper accuracy. Love it.",
  "🚀 You're cooking now!",
  "💪 Confident and correct — deadly combo.",
  "✨ Clean technique. That's how champions play.",
  "🏹 Straight to the target. Nothing wasted.",
  "🌟 That's the move a future GM makes."
];
const DRILL_HYPE = ["Nailed it! ⭐","Perfect path!","Smooth operator 😎","That's the pattern — locked in!","Chef's kiss 🤌"];
const hype = list => list[Math.floor(Math.random()*list.length)];

/* Stockfish "Skill Level" (0–20) → rough Elo for rating math & labels */
const SKILL_ELO = [500,650,750,850,950,1050,1150,1250,1350,1450,1550,1650,1750,1850,1950,2100,2250,2400,2550,2700,2850];
const eloForSkill = s => SKILL_ELO[Math.max(0,Math.min(20,s))];

const LEVELS = [
 {n:1, title:"Pawn Power", sub:"Marching & capturing with pawns", type:"drill", drills:[
   {name:"First march", desc:"Pawns move straight ahead — 1 square, or 2 from their start row. Collect both stars with your pawn.",
    pieces:[{sq:"e2",p:"P",c:"w",me:true}], targets:["e4","e5"], max:3},
   {name:"Diagonal strike", desc:"Pawns capture diagonally — never straight. Capture both enemy pawns!",
    pieces:[{sq:"d4",p:"P",c:"w",me:true},{sq:"e5",p:"P",c:"b"},{sq:"d6",p:"P",c:"b"}], targets:["e5","d6"], max:3},
   {name:"Pawn chain run", desc:"Weave forward: push, capture, push. Grab all three stars.",
    pieces:[{sq:"c2",p:"P",c:"w",me:true},{sq:"d5",p:"N",c:"b"}], targets:["c4","d5","d6"], max:4},
 ]},
 {n:2, title:"Knight Hops", sub:"The L-shaped jumper", type:"drill", drills:[
   {name:"Learn the L", desc:"Knights jump in an L: 2 + 1 squares, and can leap over anything. Collect all stars.",
    pieces:[{sq:"g1",p:"N",c:"w",me:true}], targets:["f3","e5"], max:3},
   {name:"Knight raid", desc:"Hop through the outpost and take down both enemy pieces.",
    pieces:[{sq:"b1",p:"N",c:"w",me:true},{sq:"c3",p:"P",c:"b"},{sq:"d5",p:"B",c:"b"}], targets:["c3","d5"], max:3},
   {name:"The grand tour", desc:"Four stars, five hops max. Plan the route before you jump!",
    pieces:[{sq:"d4",p:"N",c:"w",me:true}], targets:["e6","f4","e2","c3"], max:5},
 ]},
 {n:3, title:"Bishops & Rooks", sub:"Long-range lasers", type:"drill", drills:[
   {name:"Diagonal laser", desc:"Bishops slide any distance on diagonals — but can't jump. Collect the stars.",
    pieces:[{sq:"c1",p:"B",c:"w",me:true}], targets:["g5","d8"], max:3},
   {name:"Rook rails", desc:"Rooks slide on straight lines — files and ranks. Sweep up all stars.",
    pieces:[{sq:"a1",p:"R",c:"w",me:true}], targets:["a8","h8","h4"], max:3},
   {name:"Blocked path", desc:"Pieces can't pass through friends or enemies. Capture the blocker, then reach the star.",
    pieces:[{sq:"d1",p:"R",c:"w",me:true},{sq:"d5",p:"N",c:"b"}], targets:["d5","g5"], max:3},
 ]},
 {n:4, title:"Queen & King", sub:"Royalty on the move", type:"drill", drills:[
   {name:"Queen power", desc:"The queen = rook + bishop. Any straight or diagonal line. Collect all stars.",
    pieces:[{sq:"d1",p:"Q",c:"w",me:true}], targets:["h5","e8","a4"], max:4},
   {name:"Careful king", desc:"The king steps exactly one square any direction. Slow but mighty. Collect the stars.",
    pieces:[{sq:"e1",p:"K",c:"w",me:true}], targets:["e2","d3","c4"], max:4},
   {name:"Queen hunt", desc:"Use the queen's full range to capture all three enemy pieces fast.",
    pieces:[{sq:"a1",p:"Q",c:"w",me:true},{sq:"a7",p:"P",c:"b"},{sq:"f7",p:"N",c:"b"},{sq:"f2",p:"R",c:"b"}], targets:["a7","f7","f2"], max:4},
 ]},
 {n:5, title:"Special Moves", sub:"Castling · en passant · promotion", type:"quiz", quiz:[
   {q:"Castling moves the king TWO squares toward a rook, and the rook hops to the other side. When is it legal?",
    o:["Anytime you feel like it","Only if king & that rook haven't moved, no pieces between, and the king isn't in / passing through check","Only after move 20","Only when you're losing"], a:1,
    why:"All three conditions must be true. Castle early — a safe king is rule #1 of modern chess."},
   {q:"En passant: your pawn on the 5th rank can capture an enemy pawn that just jumped two squares past it. When must you do it?",
    o:["Whenever you remember","Immediately — only on the very next move","Before move 10","Only with the h-pawn"], a:1,
    why:"En passant is a now-or-never capture. Blink and the chance is gone forever."},
   {q:"Your pawn reaches the last rank. What happens?",
    o:["It falls off the board","It becomes a second king","It must promote — almost always to a queen","It goes back to start"], a:2,
    why:"Promotion! 99% of the time you pick a queen — but knights win games too."},
   {q:"Which castle is usually FASTER and more popular in modern play?",
    o:["Kingside (short) — O-O","Queenside (long) — O-O-O","They're identical","Castling is old-fashioned"], a:0,
    why:"Kingside needs only 2 pieces out of the way, so it's quicker — the go-to in most modern openings."},
 ]},
 {n:6, title:"Checkmate Patterns", sub:"Find the killer blow", type:"mate", mates:[
   {name:"Back-rank bomb", fen:"6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", tip:"The enemy king is trapped by his own pawns…"},
   {name:"Queen's guillotine", fen:"6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", tip:"Same cage — bigger blade."},
   {name:"Rook ladder", fen:"7k/1R6/8/8/8/8/R7/7K w - - 0 1", tip:"Two rooks climb rank by rank. Finish the ladder."},
   {name:"Royal escort", fen:"7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", tip:"Your king backs up the queen for the classic finish."},
 ]},
 {n:7, title:"Opening Trends", sub:"What the top players play in 2026", type:"quiz", quiz:[
   {q:"The 3 golden opening principles that never go out of style:",
    o:["Push all pawns, then attack","Control the center, develop pieces, castle early","Move the queen out first","Copy your opponent"], a:1,
    why:"Center + development + king safety. Every modern engine and every GM agrees."},
   {q:"Which 'quiet' 1.d4 system exploded in popularity from club level to world championship prep?",
    o:["The London System","The Grob (1.g4)","The Bongcloud","Scholar's Mate"], a:0,
    why:"The London System is everywhere now — solid setup, easy plans, even at the top."},
   {q:"At elite level, which classical 1.e4 opening made a huge comeback over the Ruy Lopez?",
    o:["The Italian Game (Giuoco Piano)","The Parham Attack","The Fried Liver only","King's Gambit"], a:0,
    why:"The Italian is the modern main stage — slow-burn positions rich in plans."},
   {q:"Engines changed opening style. Which idea did they make fashionable?",
    o:["Never touching flank pawns","Early h-pawn pushes (h4-h5!) to attack the castled king","Trading queens on move 2","Keeping the king in the center"], a:1,
    why:"AlphaZero-style h-pawn lunges are now mainstream — modern chess is braver on the wings."},
   {q:"Black's most feared fighting reply to 1.e4 at every level remains…",
    o:["The Sicilian Defence (1...c5)","1...a6 and hope","Resigning","1...f6"], a:0,
    why:"The Sicilian — especially the Najdorf — is still the sharpest scoring weapon in the database."},
 ]},
 {n:8,  title:"Opening Lab: White Weapons", sub:"Master one clean run of each White line", type:"rep", lines:["italian","london","vienna","qgd"]},
 {n:9,  title:"Opening Lab: Black Weapons", sub:"Master one clean run of each Black line", type:"rep", lines:["najdorf","carokann","scandi","kid"]},
 {n:10, title:"Arena: Rookie League",  sub:"Beat the engine (≈800) — 2 wins to advance", type:"play", winsNeeded:2, skill:2},
 {n:11, title:"Arena: Club Crusher",   sub:"Beat the engine (≈1300) — 3 wins to advance", type:"play", winsNeeded:3, skill:7},
 {n:12, title:"Grandmaster Track",     sub:"Full-strength engine — the endless summit",   type:"play", winsNeeded:999, skill:17},
];

/* -------- Opening repertoire (modern, club-tested) --------
   moves = full SAN sequence from the start; side = which color the student plays
   why   = one explanation per ply — used by the handbook walkthrough & trainer */
const REPERTOIRE = [
 {id:"italian", side:"w", name:"Italian Game — Giuoco Pianissimo",
  desc:"The modern top-level main stage. Slow build, rich plans: c3+d3, castle, then expand.",
  moves:["e4","e5","Nf3","Nc6","Bc4","Bc5","c3","Nf6","d3","d6","O-O","O-O"],
  why:["Grab the center and open lines for your bishop and queen.",
       "Black stakes an equal claim in the center.",
       "Develop with tempo — the knight attacks the e5 pawn.",
       "Black defends e5 and develops a piece at the same time.",
       "The Italian bishop! It aims straight at f7 — Black's weakest square.",
       "Black mirrors you: an active bishop eyeing f2.",
       "The modern signature move: prepare d4 to build a big center later.",
       "Black develops and counterattacks your e4 pawn.",
       "'Pianissimo' = very quiet: d3 supports e4 and frees the c1 bishop. Slow, but full of poison.",
       "Black matches the slow build, propping up e5.",
       "King safety first — always. Castling connects the rooks too.",
       "Both kings safe. Now the real maneuvering battle begins — this is where modern GMs earn their wins."]},
 {id:"london", side:"w", name:"London System",
  desc:"Today's most popular 1.d4 setup: Bf4, e3, solid triangle, attack later.",
  moves:["d4","d5","Bf4","Nf6","e3","e6","Nf3","Bd6","Bg3","O-O","Bd3","c5","c3","Nc6"],
  why:["Claim the center from the queenside.",
       "Black mirrors the claim.",
       "THE London move: bishop OUT before e3 would lock it behind the pawns.",
       "Black develops naturally.",
       "Build the famous pawn triangle (c3–d4–e3): rock solid.",
       "Black opens a path for the f8 bishop.",
       "Develop and prepare to castle.",
       "Black challenges your best piece — the London bishop.",
       "Keep the bishop! And if Black ever takes on g3, hxg3 opens the h-file for your rook.",
       "Black castles.",
       "Point the light bishop at h7 — the classic attacking diagonal against a castled king.",
       "Black strikes at the base of your pawn chain.",
       "Reinforce d4 — triangle complete. Your position is ready-made; now find the attack.",
       "Black finishes development. Typical plans for you: Ne5, Qf3–h3, kingside storm."]},
 {id:"najdorf", side:"b", name:"Sicilian Najdorf setup",
  desc:"The sharpest scoring defence to 1.e4 — the choice of world champions.",
  moves:["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"],
  why:["White grabs the center.",
       "The Sicilian! Fight for the d4 square from the side — an unbalanced, fighting game from move one.",
       "White develops toward d4.",
       "Control e5 and open the future for your light bishop.",
       "White opens the center.",
       "The Sicilian bargain: trade your side pawn for White's CENTER pawn — a great deal.",
       "White recaptures with the knight.",
       "Hit e4 immediately — make White react to you.",
       "White defends e4.",
       "THE Najdorf move. Quiet-looking, but it stops Nb5 and Bb5 and prepares ...e5 plus ...b5 queenside expansion. World champions have trusted this for 70 years."]},
 {id:"carokann", side:"b", name:"Caro-Kann — Advance, short system",
  desc:"Rock-solid vs 1.e4: get the bishop out BEFORE ...e6. A modern favourite.",
  moves:["e4","c6","d4","d5","e5","Bf5","Nf3","e6","Be2","Nd7"],
  why:["White grabs the center.",
       "Prepare ...d5 with a super-solid, low-risk structure.",
       "White builds a big center.",
       "Challenge it head-on.",
       "The Advance variation — White grabs space and locks the center.",
       "The KEY Caro-Kann idea: bishop OUT before ...e6 would wall it in forever.",
       "White develops.",
       "NOW solidify with ...e6 — your bishop is already free and happy.",
       "White develops calmly.",
       "Flexible: the knight supports ...c5 breaks and can reroute. Your position is a fortress with plans."]},
 {id:"vienna", side:"w", name:"Vienna Game & Gambit",
  desc:"The internet-era sensation: develop first, then strike with f4 like a prepared King's Gambit.",
  moves:["e4","e5","Nc3","Nf6","f4","d5","fxe5","Nxe4","Nf3","Be7","d4","O-O"],
  why:["Take the center.",
       "Black mirrors.",
       "The Vienna: develop the knight FIRST and keep the f4 strike in reserve — sneakier than the King's Gambit.",
       "Black develops naturally… right into your plan.",
       "Strike! The Vienna Gambit — hugely popular online because most opponents don't know the theory.",
       "Black's best reply is this center counter (grabbing your f-pawn instead loses to e5!).",
       "Take the center pawn.",
       "Black's knight jumps into the outpost.",
       "Develop, defend, and prepare d4 — you're fully coordinated.",
       "Black plays it safe.",
       "Build the big center with tempo.",
       "Black castles. You have space, a half-open f-file, and attacking chances — the Vienna dream."]},
 {id:"qgd", side:"w", name:"Queen's Gambit — classical main line",
  desc:"The timeless 1.d4 weapon (yes, the one from the show) — offer a pawn to rule the center.",
  moves:["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O","Nf3","Nbd7"],
  why:["Claim the center.",
       "Black claims back.",
       "The Queen's Gambit: offer a wing pawn to lure Black's grip off the center. It's not really a sacrifice — you usually regain it.",
       "Black declines solidly, keeping d5 protected.",
       "Develop and add pressure on d5.",
       "Black develops.",
       "Pin the knight — now d5 is harder to defend and Black's kingside feels the squeeze.",
       "Black calmly breaks the pin.",
       "Solid structure; the dark-square bishop is already outside.",
       "Black castles.",
       "Complete development — every piece has a job.",
       "The classical tabiya reached — the position every world champion since Steinitz has played. Plans: Rc1, cxd5, minority attack."]},
 {id:"scandi", side:"b", name:"Scandinavian Defence — Qa5 main line",
  desc:"Strike the center on move ONE. Simple plans, no theory maze — a club-player favourite vs 1.e4.",
  moves:["e4","d5","exd5","Qxd5","Nc3","Qa5","d4","Nf6","Nf3","c6"],
  why:["White takes the center.",
       "Hit it immediately! No waiting, no theory dodging — the whole point of the Scandinavian.",
       "White wins the pawn… temporarily.",
       "Take it right back. Yes, the queen comes out early — here it's the plan, not a mistake.",
       "White develops WITH tempo on your queen…",
       "…but a5 is the safe square: the queen eyes c3 and can't be chased easily.",
       "White builds the center.",
       "Develop and control e4.",
       "White develops.",
       "The system move: gives your queen a retreat (c7), blunts Nb5 tricks, and preps a granite ...Bf5/...e6 setup."]},
 {id:"kid", side:"b", name:"King's Indian Defence setup",
  desc:"The hypermodern counterpunch vs 1.d4: let White build the center — then burn it down.",
  moves:["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3","O-O"],
  why:["White claims the center.",
       "Control e4 from a distance — hypermodern style: influence the center before occupying it.",
       "White expands.",
       "Announce the fianchetto: your g7 bishop will breathe fire down the long diagonal all game.",
       "White develops.",
       "The dragon bishop takes its throne.",
       "White builds a HUGE center — and you allow it on purpose. It's a target, not a threat.",
       "Restrain e5 and prepare your counterstrike.",
       "White develops.",
       "Castle — then hit back with ...e5 or ...c5. Kasparov's and Fischer's favourite counterattack."]},
];

/* -------- Chess Handbook: the full technical foundation -------- */
const HANDBOOK = [
 {id:"board", icon:"🗺", title:"The board & coordinates", html:`
   <h3>The battlefield</h3>
   <p>The board is an 8×8 grid of 64 squares. Set it up so a <b>light square sits in each player's bottom-right corner</b> — "light on the right."</p>
   <h3>Naming squares</h3>
   <p>Columns are <b>files</b> (a–h, left to right from White's view). Rows are <b>ranks</b> (1–8, White's side to Black's side). Every square = file + rank.</p>
   <span class="ex">e4 = e-file, 4th rank — the most famous square in chess.<br>White queen starts on d1, Black queen on d8 — "queen on her own color."</span>
   <h3>Center, flanks, diagonals</h3>
   <p>The four middle squares (d4, d5, e4, e5) are the <b>center</b> — pieces control the most squares from there, which is why the whole opening battle is about it. The a–c files are the <b>queenside</b>, f–h the <b>kingside</b>.</p>`},
 {id:"pieces", icon:"♟", title:"How every piece moves & piece values", html:`
   <h3>Movement</h3>
   <ul>
     <li><b>Pawn ♙</b> — forward 1 square (2 from its start square), but captures <b>diagonally</b> only. Never backwards.</li>
     <li><b>Knight ♘</b> — an "L": 2 squares one way + 1 sideways. The <b>only piece that jumps</b> over others.</li>
     <li><b>Bishop ♗</b> — any distance on diagonals. Each bishop lives on one color forever.</li>
     <li><b>Rook ♖</b> — any distance on files and ranks (straight lines).</li>
     <li><b>Queen ♕</b> — rook + bishop combined: any straight or diagonal line.</li>
     <li><b>King ♔</b> — exactly 1 square in any direction. Can never move onto an attacked square.</li>
   </ul>
   <h3>Piece values (the trading calculator)</h3>
   <span class="ex">Pawn = 1 · Knight = 3 · Bishop = 3 · Rook = 5 · Queen = 9 · King = the game</span>
   <p>Use values before every trade: winning a rook (5) for a bishop (3) is called <b>winning the exchange</b>. Two rooks (10) slightly outgun a queen (9). Values bend with position — an attacking knight can outplay a sleeping rook.</p>`},
 {id:"special", icon:"✨", title:"Special moves: castling, en passant, promotion", html:`
   <h3>Castling (the only 2-piece move)</h3>
   <p>King slides <b>two squares</b> toward a rook; that rook hops to the square the king crossed. Kingside = <b>O-O</b>, queenside = <b>O-O-O</b>. All conditions must hold:</p>
   <ul>
     <li>Neither the king nor that rook has ever moved</li>
     <li>No pieces between them</li>
     <li>The king is not in check, and doesn't pass through or land on an attacked square</li>
   </ul>
   <h3>En passant ("in passing")</h3>
   <p>If an enemy pawn jumps two squares and lands <b>beside</b> your pawn on the 5th rank (4th for Black), you may capture it as if it had moved only one square — but <b>only on the very next move</b>. Miss it and the right is gone.</p>
   <h3>Promotion</h3>
   <p>A pawn reaching the last rank <b>must</b> become a queen, rook, bishop, or knight (your choice, even a second queen). Choosing a knight — <b>underpromotion</b> — occasionally wins by fork or avoids stalemate.</p>`},
 {id:"check", icon:"⚔", title:"Check, checkmate, stalemate & every draw", html:`
   <h3>Check</h3>
   <p>Your king is attacked. You <b>must</b> answer it immediately by one of exactly three ways: <b>move</b> the king, <b>block</b> the attack, or <b>capture</b> the attacker.</p>
   <h3>Checkmate — the win</h3>
   <p>The king is in check and none of the three escapes exist. Game over, attacker wins. Written with <b>#</b>.</p>
   <h3>Stalemate — the sneaky draw</h3>
   <p>The player to move is <b>not</b> in check but has <b>zero legal moves</b>. It's a draw — the #1 way winning beginners accidentally throw away victories. When far ahead, always leave the enemy king a move.</p>
   <h3>All the other draws</h3>
   <ul>
     <li><b>Threefold repetition</b> — same position occurs 3 times</li>
     <li><b>50-move rule</b> — 50 moves with no capture or pawn move</li>
     <li><b>Insufficient material</b> — e.g. king vs king, or king + bishop vs king (no mate possible)</li>
     <li><b>Agreement</b> — both players simply agree</li>
   </ul>`},
 {id:"notation", icon:"✍", title:"Reading & writing chess notation", html:`
   <h3>Algebraic notation (SAN)</h3>
   <p>Piece letter + destination square. Pieces: <b>K</b>ing, <b>Q</b>ueen, <b>R</b>ook, <b>B</b>ishop, <b>N</b> for knight. Pawns get no letter.</p>
   <span class="ex">e4 — pawn to e4<br>Nf3 — knight to f3<br>Bxc6 — bishop <b>captures</b> on c6 (x = capture)<br>exd5 — the e-pawn captures on d5<br>O-O — castle kingside · O-O-O — queenside<br>e8=Q — pawn promotes to queen<br>Qh5+ — check · Qxf7# — checkmate<br>Rad1 — the a-file rook (when both rooks could go)</span>
   <p>Annotators add feelings: <b>!</b> great move, <b>!!</b> brilliant, <b>?</b> mistake, <b>??</b> blunder. The scoresheet in every match here is written in SAN — read it back after games; it's how all chess books and databases speak.</p>`},
 {id:"phases", icon:"🕰", title:"The three phases: opening, middlegame, endgame", html:`
   <h3>Opening (moves ~1–12)</h3>
   <p>Three jobs, in order of importance: <b>control the center</b> with pawns and pieces, <b>develop</b> knights and bishops off the back rank, and <b>castle early</b>. Avoid moving the same piece twice or bringing the queen out early where it gets chased.</p>
   <h3>Middlegame</h3>
   <p>The battle of plans. Ask every move: what does my opponent threaten? Where are the weak pawns and open files? Rooks belong on open files; knights want protected central <b>outposts</b>; attacks target the enemy king's shelter.</p>
   <h3>Endgame</h3>
   <p>Few pieces left — now the <b>king becomes a fighter</b>: march it to the center. Passed pawns (no enemy pawn can stop them) must be pushed. Learn king+pawn vs king and the rook-ladder mate first; endgames are where grandmasters harvest points.</p>`},
 {id:"tactics", icon:"🎯", title:"Tactics glossary: the weapons", html:`
   <ul>
     <li><b>Fork</b> — one piece attacks two targets at once. Knights are fork machines (a knight hitting king + queen is the "royal fork").</li>
     <li><b>Pin</b> — a piece can't move because a bigger piece stands behind it on the line. Pinned to the king = absolutely can't move.</li>
     <li><b>Skewer</b> — a pin in reverse: the big piece is in front and must move, exposing the one behind.</li>
     <li><b>Discovered attack</b> — move one piece and unveil an attack from the piece behind it. With check, it's often crushing.</li>
     <li><b>Double check</b> — two pieces check at once; the king <b>must</b> move.</li>
     <li><b>Back-rank mate</b> — a rook or queen lands on the home rank while the king is fenced in by its own pawns. Give your king "luft" (an escape hole) in time.</li>
     <li><b>Hanging piece</b> — undefended and free to take. Before every move, scan: <b>checks, captures, threats</b> — in that order.</li>
   </ul>`},
 {id:"etiquette", icon:"🤝", title:"Tournament rules & etiquette", html:`
   <h3>Touch move</h3>
   <p>In serious chess, touch a piece and you <b>must move it</b>; touch an enemy piece and you must capture it if legal. Say "j'adoube" (adjust) before straightening a piece.</p>
   <h3>Clocks</h3>
   <p>Each player has their own countdown; make your move, then press the clock with the <b>same hand</b>. Run out of time — "flag fall" — and you lose (unless the opponent can't possibly mate, then it's a draw). Common controls: classical (90+ min), rapid (10–60 min), blitz (3–5 min), bullet (1–2 min).</p>
   <h3>Good sport basics</h3>
   <p>Shake hands before and after, resign gracefully by tipping your king or offering a hand, and never gloat — today's opponent is tomorrow's training partner. Analyzing the game together afterwards is how everyone levels up.</p>`},
 {id:"openings", icon:"📖", title:"Opening walkthroughs — step by step", html:`
   <p>Every line from the Opening Trainer, explained <b>move by move on a live board</b>. Pick a line, then step through with Next — each move comes with the WHY behind it.</p>
   <div class="row" id="owSel" style="margin:10px 0"></div>
   <div class="board" id="owBoard" style="margin:8px auto;max-width:360px"></div>
   <div class="row spread" style="max-width:360px;margin:8px auto">
     <button class="ghost" id="owPrev">← Prev</button>
     <span class="small dim" id="owStep">—</span>
     <button class="ghost" id="owNext">Next →</button>
   </div>
   <div class="bubble" id="owWhy" style="margin-top:8px">Pick a line above to begin.</div>`},
 {id:"endgame", icon:"🏁", title:"Endgame essentials", html:`
   <h3>Why endgames win games</h3>
   <p>Most kids' games are decided after the queens leave the board. Grandmasters are grandmasters largely because they convert endgames that others draw — and draw endgames that others lose.</p>
   <h3>The king wakes up</h3>
   <p>With few pieces left, the king becomes a fighting piece worth ~4 points. <b>March it to the center.</b> The player whose king arrives first usually wins.</p>
   <h3>Passed pawns must be pushed</h3>
   <p>A <b>passed pawn</b> has no enemy pawn that can block or capture it on its way to promotion. Push it, escort it with the king, and put your rook <b>behind</b> it (yours or theirs — behind is best).</p>
   <h3>The three endgames to master first</h3>
   <ul>
     <li><b>King + Queen vs King</b> — box the king to the edge with the queen a knight's-move away, walk your king up, deliver mate. Never stalemate!</li>
     <li><b>King + Rook vs King</b> — the "rook ladder": cut the king off rank by rank, mate on the edge.</li>
     <li><b>King + Pawn vs King</b> — learn <b>opposition</b>: kings facing off with one square between them; whoever does NOT have to move usually wins the fight for the promotion square.</li>
   </ul>
   <h3>Golden rules</h3>
   <ul>
     <li>Ahead in material? <b>Trade pieces, not pawns.</b> Behind? Trade pawns, not pieces.</li>
     <li>Rooks belong <b>behind passed pawns</b> and on the 7th rank.</li>
     <li>"Do not hurry" — in endgames, improving your worst piece beats rushing.</li>
   </ul>`},
];

const QUIZ_LOCAL_QUOTES = [
 "“Every chess master was once a beginner.” — Irving Chernev",
 "“When you see a good move, look for a better one.” — Emanuel Lasker",
 "“Chess is the gymnasium of the mind.” — Blaise Pascal",
 "“You may learn much more from a game you lose than from a game you win.” — Capablanca",
 "“Tactics flow from a superior position.” — Bobby Fischer",
];
