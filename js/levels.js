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
 {n:8,  title:"Arena: Rookie League",  sub:"Beat the engine (≈800) — 2 wins to advance", type:"play", winsNeeded:2, skill:2},
 {n:9,  title:"Arena: Club Crusher",   sub:"Beat the engine (≈1300) — 3 wins to advance", type:"play", winsNeeded:3, skill:7},
 {n:10, title:"Grandmaster Track",     sub:"Full-strength engine — the endless summit",   type:"play", winsNeeded:999, skill:17},
];

/* -------- Opening repertoire (modern, club-tested) --------
   moves = full SAN sequence from the start; side = which color the student plays */
const REPERTOIRE = [
 {id:"italian", side:"w", name:"Italian Game — Giuoco Pianissimo",
  desc:"The modern top-level main stage. Slow build, rich plans: c3+d3, castle, then expand.",
  moves:["e4","e5","Nf3","Nc6","Bc4","Bc5","c3","Nf6","d3","d6","O-O","O-O"]},
 {id:"london", side:"w", name:"London System",
  desc:"Today's most popular 1.d4 setup: Bf4, e3, solid triangle, attack later.",
  moves:["d4","d5","Bf4","Nf6","e3","e6","Nf3","Bd6","Bg3","O-O","Bd3","c5","c3","Nc6"]},
 {id:"najdorf", side:"b", name:"Sicilian Najdorf setup",
  desc:"The sharpest scoring defence to 1.e4 — the choice of world champions.",
  moves:["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"]},
 {id:"carokann", side:"b", name:"Caro-Kann — Advance, short system",
  desc:"Rock-solid vs 1.e4: get the bishop out BEFORE ...e6. A modern favourite.",
  moves:["e4","c6","d4","d5","e5","Bf5","Nf3","e6","Be2","Nd7"]},
];

const QUIZ_LOCAL_QUOTES = [
 "“Every chess master was once a beginner.” — Irving Chernev",
 "“When you see a good move, look for a better one.” — Emanuel Lasker",
 "“Chess is the gymnasium of the mind.” — Blaise Pascal",
 "“You may learn much more from a game you lose than from a game you win.” — Capablanca",
 "“Tactics flow from a superior position.” — Bobby Fischer",
];
