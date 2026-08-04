/* Grandmaster Quest — modes: drills, quiz, mates, placement, realtime matches, repertoire, reports */
"use strict";

/* =================================================================
   DRILLS (piece-movement missions, custom light move generator)
   ================================================================= */
let D=null;
const sqToRC = sq => [FILES.indexOf(sq[0]), +sq[1]];
const rcToSq = (f,r) => (f>=0&&f<8&&r>=1&&r<=8) ? FILES[f]+r : null;
function pieceMoves(type, sq, occ){
  const [f,r]=sqToRC(sq), out=[];
  const push=(F,R)=>{ const s=rcToSq(F,R); if(!s)return false; if(occ[s]){ if(occ[s].c==="b")out.push(s); return false;} out.push(s); return true; };
  const slide=dirs=>dirs.forEach(([df,dr])=>{ let F=f+df,R=r+dr; while(push(F,R)){F+=df;R+=dr;} });
  if(type==="N")[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]].forEach(([df,dr])=>{const s=rcToSq(f+df,r+dr); if(s&&(!occ[s]||occ[s].c==="b"))out.push(s);});
  if(type==="K")[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].forEach(([df,dr])=>{const s=rcToSq(f+df,r+dr); if(s&&(!occ[s]||occ[s].c==="b"))out.push(s);});
  if(type==="R")slide([[1,0],[-1,0],[0,1],[0,-1]]);
  if(type==="B")slide([[1,1],[1,-1],[-1,1],[-1,-1]]);
  if(type==="Q")slide([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]);
  if(type==="P"){
    const s1=rcToSq(f,r+1);
    if(s1&&!occ[s1]){ out.push(s1); const s2=rcToSq(f,r+2); if(r===2&&s2&&!occ[s2])out.push(s2); }
    [[-1,1],[1,1]].forEach(([df,dr])=>{ const s=rcToSq(f+df,r+dr); if(s&&occ[s]&&occ[s].c==="b")out.push(s); });
  }
  return out;
}
function startDrill(l, idx){
  const def=l.drills[idx];
  D={l,idx,def, occ:{}, moves:0, left:[...def.targets], sel:null};
  def.pieces.forEach(pc=>{ D.occ[pc.sq]={p:pc.p.toLowerCase(),c:pc.c,type:pc.p,me:!!pc.me}; });
  $("drillTitle").textContent=`L${l.n} · ${def.name} (${idx+1}/${l.drills.length})`;
  $("drillDesc").textContent=def.desc;
  $("drillCoach").textContent="Tap your piece, then a glowing square. Grab every ★ within "+def.max+" moves!";
  $("drillMoves").textContent=`Moves: 0 / ${def.max}`;
  renderDrillDots();
  $("drillRetry").onclick=()=>startDrill(l,idx);
  buildBoard($("drillBoard"), drillClick, false);
  drillPaint();
  show("screen-drill");
}
function renderDrillDots(){ $("drillDots").innerHTML=D.def.targets.map(t=>`<span class="badge ${D.left.includes(t)?"":"on"}">★ ${t}</span>`).join(""); }
function drillPaint(marks){ paint($("drillBoard"), D.occ, Object.assign({stars:D.left},marks||{})); }
function drillClick(sq){
  if(!D)return;
  const pc=D.occ[sq];
  if(pc&&pc.me){ D.sel=sq; drillPaint({sel:sq, hints:pieceMoves(pc.type,sq,D.occ)}); return; }
  if(D.sel){
    const legal=pieceMoves(D.occ[D.sel].type,D.sel,D.occ);
    if(legal.includes(sq)){
      const mover=D.occ[D.sel]; delete D.occ[D.sel];
      const captured=D.occ[sq]; D.occ[sq]=mover; D.sel=null; D.moves++;
      $("drillMoves").textContent=`Moves: ${D.moves} / ${D.def.max}`;
      if(D.left.includes(sq)){ D.left=D.left.filter(t=>t!==sq); renderDrillDots(); SFX.star(); toast(hype(DRILL_HYPE)); }
      else if(captured){ SFX.capture(); toast("Captured! 🎯"); }
      else SFX.move();
      drillPaint({last:[sq]});
      if(D.left.length===0) return drillWin();
      if(D.moves>=D.def.max){ SFX.error(); $("drillCoach").textContent="Out of moves — every GM retries. Study the ★ pattern and go again!"; toast("So close! Tap ↺ Retry",3000); }
    } else { D.sel=null; drillPaint(); }
  }
}
function drillWin(){
  const key=D.l.n+"-"+D.idx, first=!P.drills[key];
  P.drills[key]=true; if(first)addXP(20); saveP();
  SFX.win(); const line=hype(HYPE); $("drillCoach").textContent=line; say(line);
  const l=D.l, next=D.idx+1;
  setTimeout(()=>{
    if(checkLevelUp())return;
    if(next<l.drills.length) overlay("⭐","Mission complete!",`+20 XP. Next up: "${l.drills[next].name}".`,"Next mission",()=>startDrill(l,next));
  },400);
}

/* =================================================================
   QUIZ
   ================================================================= */
let Q=null;
function startQuiz(l, idx){
  Q={l,idx,answered:false};
  const item=l.quiz[idx];
  $("quizTitle").textContent=`L${l.n} · ${l.title} (${idx+1}/${l.quiz.length})`;
  $("quizQ").textContent=item.q;
  $("quizWhy").classList.add("hidden"); $("quizNext").classList.add("hidden");
  const box=$("quizOpts"); box.innerHTML="";
  item.o.forEach((opt,i)=>{
    const b=document.createElement("button"); b.className="ghost"; b.style.textAlign="left"; b.textContent=opt;
    b.onclick=()=>{
      if(Q.answered)return;
      if(i===item.a){
        Q.answered=true; SFX.star();
        b.style.borderColor="var(--green)"; b.style.color="var(--green)";
        const key=l.n+"-"+idx, first=!P.quiz[key]; P.quiz[key]=true; if(first)addXP(10); saveP();
        $("quizWhy").textContent="✅ "+item.why; $("quizWhy").classList.remove("hidden");
        toast(hype(DRILL_HYPE));
        $("quizNext").classList.remove("hidden");
      } else { SFX.error(); b.style.borderColor="var(--coral)"; b.style.color="var(--coral)"; toast("Not that one — think again! 🤔"); }
    };
    box.appendChild(b);
  });
  show("screen-quiz");
}

/* =================================================================
   MATE-IN-1
   ================================================================= */
let M=null;
function startMate(l, idx){
  const def=l.mates[idx];
  M={l,idx,def, game:new Chess(def.fen), sel:null};
  $("drillTitle").textContent=`L${l.n} · ${def.name} (${idx+1}/${l.mates.length})`;
  $("drillDesc").textContent="White to move — find CHECKMATE in one move!";
  $("drillCoach").textContent="💡 "+def.tip;
  $("drillMoves").textContent="Mate in 1";
  $("drillDots").innerHTML="";
  $("drillRetry").onclick=()=>startMate(l,idx);
  buildBoard($("drillBoard"), mateClick, false);
  matePaint();
  show("screen-drill");
}
function matePaint(marks){ paint($("drillBoard"), chessOcc(M.game), marks); }
function mateClick(sq){
  const g=M.game, pc=g.get(sq);
  if(pc&&pc.color==="w"){ M.sel=sq; matePaint({sel:sq, hints:g.moves({square:sq,verbose:true}).map(m=>m.to)}); return; }
  if(M.sel){
    const mv=g.moves({square:M.sel,verbose:true}).find(m=>m.to===sq);
    if(mv){
      g.move(mv.san);
      matePaint({last:[mv.from,mv.to]});
      if(g.in_checkmate()){
        SFX.win();
        const key=M.l.n+"-"+M.idx, first=!P.mates[key]; P.mates[key]=true; if(first)addXP(25); saveP();
        $("drillCoach").textContent="CHECKMATE! "+hype(HYPE);
        const l=M.l, next=M.idx+1;
        setTimeout(()=>{
          if(checkLevelUp())return;
          if(next<l.mates.length)overlay("☠️","Checkmate delivered!",`+25 XP. Next pattern: "${l.mates[next].name}".`,"Next pattern",()=>startMate(l,next));
        },400);
      } else {
        SFX.error();
        toast(g.in_check()?"Check… but not mate! ↺":"Legal, but the king escapes! ↺",2600);
        setTimeout(()=>startMate(M.l,M.idx),900);
      }
    } else { M.sel=null; matePaint(); }
  }
}

/* =================================================================
   MATCH SETUP
   ================================================================= */
const QUICK_DIFFS=[["Rookie ~800",2],["Club ~1300",7],["Expert ~1800",12],["Beast ~2500",17]];
let SETUP={mode:"quick", level:null, color:"w", clock:0, skill:2};
function openSetup(opts){
  SETUP={mode:opts.mode, level:opts.level||null, color:"w", clock:0, skill:opts.level?opts.level.skill:2};
  $("setupTitle").textContent = opts.mode==="placement" ? "Placement · game "+(PL.games+1)
    : opts.mode==="arena" ? `Arena — ${opts.level.title}` : "Quick match";
  const diffRow=$("setupDiff"); diffRow.innerHTML="";
  if(opts.mode==="quick"){
    $("setupDiffHead").classList.remove("hidden");
    QUICK_DIFFS.forEach(([lab,sk],i)=>{
      const b=document.createElement("button"); b.className="ghost opt"+(i===0?" sel":""); b.textContent=lab;
      b.onclick=()=>{ diffRow.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); SETUP.skill=sk; };
      diffRow.appendChild(b);
    });
    SETUP.skill=QUICK_DIFFS[0][1];
  } else {
    $("setupDiffHead").classList.add("hidden");
    if(opts.mode==="placement") SETUP.skill=PL.skill;
  }
  $("setupNote").textContent = opts.mode==="placement"
    ? "The placement engine adapts between games — play your best real chess. 1 to 3 games."
    : opts.mode==="arena" ? `Engine strength for this level: ~${eloForSkill(SETUP.skill)} Elo. Rated match.` : "Rated match — your Elo updates with the result.";
  ["setupColor","setupClock"].forEach(id=>{
    const row=$(id);
    row.querySelectorAll(".opt").forEach((b,i)=>{
      b.classList.toggle("sel", i===0);
      b.onclick=()=>{ row.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
        if(id==="setupColor") SETUP.color=b.dataset.v; else SETUP.clock=+b.dataset.v; };
    });
  });
  SETUP.color="w"; SETUP.clock=0;
  show("screen-setup");
}

/* =================================================================
   REALTIME MATCH vs Stockfish
   ================================================================= */
let MS=null;
function startMatch(){
  if(!Engine.ready){ toast("Engine still loading — one moment ⏳"); Engine.init($("engineStatus")); return; }
  const color = SETUP.color==="r" ? (Math.random()<.5?"w":"b") : SETUP.color;
  MS={ mode:SETUP.mode, level:SETUP.level, skill:SETUP.skill, color,
       game:new Chess(), sel:null, over:false, busy:false,
       clock:SETUP.clock, times:{w:SETUP.clock,b:SETUP.clock}, tick:null,
       moveLog:[], good:0, hintsUsed:0, secs:0 };
  Engine.setSkill(MS.skill);
  $("gameLevelTag").textContent = (MS.mode==="placement"?"🎯 Placement game "+(PL.games+1)
    : MS.mode==="arena" ? `L${MS.level.n} · ${MS.level.title}` : "Quick match") + ` · vs ~${eloForSkill(MS.skill)}`;
  $("oppName").textContent=`Stockfish ~${eloForSkill(MS.skill)}`;
  $("accTag").textContent="accuracy —";
  $("gameCoach").className="bubble";
  $("gameCoach").textContent = MS.color==="w" ? "You're White — grab the center! ♙" : "You're Black — stay solid, then strike! ♟";
  $("moveList").innerHTML="— scoresheet —";
  $("evalFill").style.width="50%";
  buildBoard($("gameBoard"), gameClick, MS.color==="b");
  gamePaint();
  renderClocks();
  startTicking();
  show("screen-game");
  say(MS.color==="w"?"You are white. Good luck, champion!":"You are black. Good luck, champion!");
  if(MS.game.turn()!==MS.color) engineMove();
  else $("gameStatus").textContent="Your move";
}
function gamePaint(marks){ paint($("gameBoard"), chessOcc(MS.game), marks); }
function renderMoves(){
  const h=MS.game.history(); let out="";
  for(let i=0;i<h.length;i+=2) out+=`<b>${i/2+1}.</b> ${h[i]||""} ${h[i+1]||""}&nbsp;&nbsp;`;
  $("moveList").innerHTML=out||"— scoresheet —";
  $("moveList").scrollTop=1e6;
}
function fmtT(s){ s=Math.max(0,Math.ceil(s)); return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); }
function renderClocks(){
  const top=$("clockTop"), bot=$("clockBottom");
  if(!MS.clock){ top.textContent="--:--"; bot.textContent="--:--"; top.className="clock off"; bot.className="clock off"; return; }
  const mine=MS.times[MS.color], theirs=MS.times[MS.color==="w"?"b":"w"];
  bot.textContent=fmtT(mine);   bot.className="clock"+(mine<30?" low":"");
  top.textContent=fmtT(theirs); top.className="clock"+(theirs<30?" low":"");
}
function startTicking(){
  clearInterval(MS.tick);
  MS.tick=setInterval(()=>{
    if(MS.over){ clearInterval(MS.tick); return; }
    MS.secs+= .25;
    if(MS.secs%1===0){ P.boardSeconds++; }
    if(MS.clock){
      const side=MS.game.turn();
      MS.times[side]-=.25;
      if(MS.times[side]<=0){
        MS.times[side]=0; renderClocks();
        finishMatch(side===MS.color?"loss":"win", side===MS.color?"⏰ Your flag fell — time out!":"⏰ Engine flagged — you win on time!");
        return;
      }
      renderClocks();
    }
  },250);
}

function gameClick(sq){
  if(!MS||MS.over||MS.busy||MS.game.turn()!==MS.color)return;
  const pc=MS.game.get(sq);
  if(pc&&pc.color===MS.color){ MS.sel=sq; gamePaint({sel:sq,hints:MS.game.moves({square:sq,verbose:true}).map(m=>m.to)}); return; }
  if(MS.sel){
    const mv=MS.game.moves({square:MS.sel,verbose:true}).find(m=>m.to===sq);
    if(mv){
      const fenBefore=MS.game.fen();
      MS.game.move({from:mv.from,to:mv.to,promotion:"q"});
      const fenAfter=MS.game.fen();
      const san=MS.game.history().slice(-1)[0];
      MS.sel=null; renderMoves(); gamePaint({last:[mv.from,mv.to]});
      cheerFor(mv,san);
      if(endCheck())return;
      engineMove();                                  // queue reply first (snappy)
      scoreMove(fenBefore,fenAfter,san,MS.game.history().length); // then evals
    } else { MS.sel=null; gamePaint(); }
  }
}
function cheerFor(mv,san){
  let good=false;
  if(san.includes("#")||san.includes("+")){ good=true; SFX.check(); }
  else if(mv.flags.includes("c")||mv.flags.includes("e")){ good=true; SFX.capture(); }
  else if(mv.flags.includes("k")||mv.flags.includes("q")){ MS.good++; SFX.move(); toast("👑 Castled — king safety like a pro!"); return; }
  else if(san.includes("=")){ good=true; SFX.win(); }
  else SFX.move();
  if(good){ MS.good++; const line=hype(HYPE); toast(line); if(Math.random()<.35)say(line.replace(/[^\w\s'!.,-]/g,"")); }
}

/* accuracy pipeline: cp loss = max(0, evalBefore(stm POV) + evalAfter(new stm POV)) */
async function scoreMove(fenBefore, fenAfter, san, ply){
  try{
    const before=await Engine.evalCp(fenBefore,8);
    const after =await Engine.evalCp(fenAfter,8);
    if(!MS||MS.over&&MS.mode==="__never__")return;
    const loss=Math.max(0,Math.min(1000,before+after));
    MS.moveLog.push({n:Math.ceil(ply/2), san, loss});
    const avg=MS.moveLog.reduce((a,m)=>a+m.loss,0)/MS.moveLog.length;
    const acc=Math.max(0,Math.min(100,Math.round(100-avg/4)));
    $("accTag").textContent="accuracy "+acc+"%";
    /* eval bar from White POV */
    const stmAfter=fenAfter.split(" ")[1];
    const wcp = stmAfter==="w" ? after : -after;
    $("evalFill").style.width=(50+Math.max(-45,Math.min(45,wcp/22)))+"%";
    /* local coach reaction */
    if(!claudeReady()){
      const cb=$("gameCoach");
      if(loss>=200) cb.textContent="😬 That one stung — was anything hanging? Scan checks, captures, threats before you move.";
      else if(loss>=90) cb.textContent="Decent, but there was a stronger idea in there. Keep hunting!";
      else if(loss<=25 && Math.random()<.5) cb.textContent=hype(HYPE);
    }
  }catch(e){ /* eval optional */ }
}

async function engineMove(){
  if(MS.over)return;
  MS.busy=true;
  $("gameStatus").textContent="Engine thinking…";
  const mt = MS.skill<=4?300 : MS.skill<=9?500 : 900;
  let mv=null;
  try{ mv=await Engine.bestMove(MS.game.fen(), mt); }catch(e){ console.error(e); }
  if(MS.over){ MS.busy=false; return; }
  if(!mv){ // engine hiccup — random legal
    const legal=MS.game.moves({verbose:true});
    if(!legal.length){ MS.busy=false; endCheck(); return; }
    const r=legal[Math.floor(Math.random()*legal.length)]; mv={from:r.from,to:r.to,promotion:"q"};
  }
  const det=MS.game.move({from:mv.from,to:mv.to,promotion:mv.promotion||"q"});
  MS.busy=false;
  renderMoves(); gamePaint(det?{last:[det.from,det.to]}:{});
  const san=MS.game.history().slice(-1)[0]||"";
  if(san.includes("+"))SFX.check(); else if(det&&det.flags.match(/[ce]/))SFX.capture(); else SFX.move();
  if(endCheck())return;
  $("gameStatus").textContent = MS.game.in_check() ? "⚠️ CHECK — defend your king!" : "Your move";
  if(MS.game.in_check()) say("Check! Defend your king.");
  /* Live explainer: Claude if unlocked; otherwise the free built-in coach describes the move */
  if(claudeReady()){
    const hist=MS.game.history();
    askClaude(`You are a live chess coach for a kid/teen student playing ${MS.color==="w"?"White":"Black"}. The engine (${MS.color==="w"?"Black":"White"}) just played ${hist[hist.length-1]}.
FEN now: ${MS.game.fen()}
Last moves: ${hist.slice(-6).join(" ")}
In MAX 28 words: explain in simple words what that engine move does or threatens, and what the student should watch out for now. Plain text, friendly, no move spoilers for the student's best reply.`)
      .then(t=>{ if(MS&&!MS.over)$("gameCoach").textContent="🤖 "+t.trim().slice(0,240); }).catch(()=>{});
  } else {
    const hv=MS.game.history({verbose:true}), lastV=hv[hv.length-1];
    if(lastV){
      let s=`Engine played ${lastV.san}. `;
      if(lastV.san.includes("+")) s+="It's CHECK — deal with your king first. ";
      else if(lastV.captured) s+=`It captured your ${PIECE_NAMES[lastV.captured]} — can you take back or hit something bigger? `;
      else if(lastV.flags.includes("k")||lastV.flags.includes("q")) s+="It castled to safety. ";
      else s+="Ask yourself: what does that piece attack from its new square? ";
      s+="Scan checks, captures, threats before you reply.";
      $("gameCoach").textContent="🤖 "+s;
    }
  }
}

function endCheck(){
  const g=MS.game;
  if(!g.game_over())return false;
  let result,text;
  if(g.in_checkmate()){ result = g.turn()!==MS.color ? "win":"loss"; text = result==="win"?"CHECKMATE — you win! 🏆":"Checkmate — the engine got you this time."; }
  else if(g.in_stalemate()){ result="draw"; text="Stalemate — a draw!"; }
  else if(g.in_threefold_repetition()){ result="draw"; text="Draw by repetition."; }
  else if(g.insufficient_material()){ result="draw"; text="Draw — not enough material to mate."; }
  else { result="draw"; text="Draw."; }
  finishMatch(result,text);
  return true;
}

function finishMatch(result,text){
  if(MS.over)return;
  MS.over=true; clearInterval(MS.tick);
  if(result==="win"){SFX.win(); say("Victory! "+text);} else if(result==="loss"){SFX.lose(); say(text);} else say(text);
  $("gameStatus").textContent=text;

  const avg = MS.moveLog.length ? MS.moveLog.reduce((a,m)=>a+m.loss,0)/MS.moveLog.length : 120;
  const acc = Math.max(0,Math.min(100,Math.round(100-avg/4)));
  P.accHist.push(acc); P.accHist=P.accHist.slice(-40);

  P.stats.g++; P.stats[result[0]]++;
  addXP(result==="win"?100:result==="draw"?50:25);

  if(MS.mode==="placement"){ saveP(); placementAfterGame(result, avg, acc); return; }

  /* rated elo update */
  const opp=eloForSkill(MS.skill);
  const before = P.elo==null ? 800 : P.elo;
  const after = eloUpdate(before, opp, result==="win"?1:result==="draw"?0.5:0);
  recordElo(after);

  if(MS.mode==="arena" && result==="win") P.arena[MS.level.n]=(P.arena[MS.level.n]||0)+1;
  saveP();
  matchReport(result,text,{acc,avg,eloBefore:before,eloAfter:after,opp});
}

/* ---------------- hint ---------------- */
$("btnHint").onclick = async ()=>{
  if(!MS||MS.over||MS.busy||MS.game.turn()!==MS.color)return;
  MS.hintsUsed++;
  const cb=$("gameCoach"); cb.classList.add("think"); cb.textContent="💡 Scanning the board…";
  try{
    if(hasClaude()){
      const t=await askClaude(`Chess hint request. Student plays ${MS.color==="w"?"White":"Black"} (side to move). FEN: ${MS.game.fen()}. Legal moves: ${MS.game.moves().join(", ")}. Give ONE hint (max 18 words) pointing at the best idea WITHOUT stating the exact move. Plain text.`);
      cb.classList.remove("think"); cb.textContent="💡 "+t.trim().slice(0,200);
    } else {
      const best=await Engine.bestMove(MS.game.fen(), 400);
      cb.classList.remove("think");
      if(best){ cb.textContent=`💡 Take a hard look at your piece on ${best.from} — it has a big move.`; gamePaint({last:[best.from]}); }
      else cb.textContent="💡 Checks, captures, threats — in that order!";
    }
  }catch(e){ cb.classList.remove("think"); cb.textContent="💡 Checks, captures, threats — in that order!"; }
};

/* ---------------- "Why?" — explain the last move(s) ---------------- */
const PIECE_NAMES={p:"pawn",n:"knight",b:"bishop",r:"rook",q:"queen",k:"king"};
function localExplain(){
  const hv=MS.game.history({verbose:true});
  if(!hv.length) return "Nothing has happened yet — make your first move and I'll break it down!";
  const last=hv[hv.length-1];
  const who = last.color===MS.color ? "You" : "The engine";
  let s = `${who} played ${last.san}. `;
  if(last.san.includes("#")) s+="That's checkmate — the king is attacked with no escape, block, or capture. ";
  else if(last.san.includes("+")) s+="It gives check — the king is attacked and must be dealt with immediately (move, block, or capture). ";
  if(last.captured) s+=`It captured a ${PIECE_NAMES[last.captured]}${" (worth "+({p:1,n:3,b:3,r:5,q:9}[last.captured]||0)+" point"+(({p:1}[last.captured])?"":"s")+")"}. `;
  if(last.flags.includes("k")||last.flags.includes("q")) s+="It castled — king tucked away safely and the rook joins the game. ";
  if(last.flags.includes("p")) s+="A pawn promoted — a brand-new queen enters the battle! ";
  if(last.flags.includes("e")) s+="That was en passant — the sneaky pawn capture in passing. ";
  const ml=MS.moveLog[MS.moveLog.length-1];
  if(ml){
    if(ml.loss>=200) s+=`⚠ The engine thinks your last move (${ml.san}) gave away about ${(ml.loss/100).toFixed(1)} pawns of value — check for hanging pieces and threats you missed.`;
    else if(ml.loss<=30) s+=`Your last move (${ml.san}) was close to the engine's best — great instincts.`;
  }
  return s + " (Add a Claude API key in ⚙ Settings for deeper move-by-move explanations.)";
}
$("btnWhy").onclick = async ()=>{
  if(!MS) return;
  const cb=$("gameCoach");
  if(!hasClaude()){ cb.textContent="❓ "+localExplain(); return; }
  cb.classList.add("think"); cb.textContent="❓ Analyzing what just happened…";
  try{
    const hist=MS.game.history();
    const ml=MS.moveLog[MS.moveLog.length-1];
    const t=await askClaude(`You are a patient chess teacher for a kid/teen student playing ${MS.color==="w"?"White":"Black"}.
FEN: ${MS.game.fen()}
Recent moves: ${hist.slice(-8).join(" ")||"(none)"}
${ml?`Engine says the student's last move ${ml.san} lost ~${Math.round(ml.loss)} centipawns.`:""}
In MAX 60 words, explain simply: (1) what the last move or two actually did, (2) WHY it matters (threats, captures, plans), (3) one idea the student should be thinking about. Encouraging tone, plain text.`);
    cb.classList.remove("think"); cb.textContent="❓ "+t.trim().slice(0,420);
    say(t.trim().slice(0,200));
  }catch(e){ cb.classList.remove("think"); cb.textContent="❓ "+localExplain(); }
};

/* ---------------- Ask the coach anything (during the match) ---------------- */
async function askCoach(){
  if(!MS) return;
  const q=$("askBox").value.trim();
  if(!q) return;
  const cb=$("gameCoach");
  if(!claudeReady()){
    cb.textContent="🙋 To ask me questions mid-game, add a Claude API key in ⚙ Settings. Meanwhile: checks, captures, threats — scan them in that order every move!";
    return;
  }
  $("askBox").value="";
  cb.classList.add("think"); cb.textContent="🙋 Thinking about your question…";
  try{
    const t=await askClaude(`You are a friendly chess coach for a kid/teen student playing ${MS.color==="w"?"White":"Black"} in a live game.
FEN: ${MS.game.fen()}
Moves so far: ${MS.game.history().join(" ")||"(game start)"}
Student's question: "${q.slice(0,300)}"
Answer in MAX 70 words, simple and encouraging. Teach the idea; don't hand them the exact best move unless they explicitly ask for it. Plain text.`);
    cb.classList.remove("think"); cb.textContent="🙋 "+t.trim().slice(0,460);
    say(t.trim().slice(0,200));
  }catch(e){ cb.classList.remove("think"); cb.textContent="🙋 Hmm, I couldn't reach coach HQ — check the API key in ⚙ Settings."; }
}
$("askGo").onclick=askCoach;
$("askBox").addEventListener("keydown",e=>{ if(e.key==="Enter") askCoach(); });

/* =================================================================
   PLACEMENT TEST — adaptive, 1–3 realtime games
   ================================================================= */
let PL={active:false, games:0, skill:4, results:[]};
function startPlacement(){
  PL={active:true, games:0, skill:4, results:[]};
  overlay("🎯","Placement test",
    "You'll play 1–3 quick real games. The engine adapts to you between games and finds your true starting level and Elo. Play seriously — no pressure, every result teaches us something.",
    "Start game 1", ()=>openSetup({mode:"placement"}));
}
function placementAfterGame(result, avgAcpl, acc){
  PL.games++;
  PL.results.push({result, skill:PL.skill, acpl:avgAcpl, acc});
  const confidentLow  = avgAcpl>=260;                              // clearly needs fundamentals
  const confidentHigh = result==="win" && avgAcpl<70 && PL.skill>=10;
  if(confidentLow || confidentHigh || PL.games>=3){ placeNow(); return; }
  PL.skill = Math.max(0, Math.min(16, PL.skill + (result==="win"?4:result==="loss"?-3:1)));
  overlay("🎯",`Game ${PL.games} done — ${result}!`,
    `Accuracy ${acc}%. ${result==="win"?"Impressive — the next opponent gets stronger.":result==="loss"?"Good data — the next opponent eases up a bit.":"Solid — slight step up next."}`,
    "Start game "+(PL.games+1), ()=>openSetup({mode:"placement"}));
}
function placeNow(){
  const avg = PL.results.reduce((a,r)=>a+r.acpl,0)/PL.results.length;
  const bestBeat = PL.results.filter(r=>r.result==="win").reduce((a,r)=>Math.max(a,r.skill),-1);
  let lvl;
  if(avg>=260) lvl=1;
  else if(avg>=200) lvl=2;
  else if(avg>=150) lvl=3;
  else if(avg>=120) lvl=4;
  else if(avg>=95)  lvl=5;
  else if(avg>=80)  lvl=6;
  else if(avg>=65)  lvl=7;
  else lvl = bestBeat>=14 ? 12 : bestBeat>=8 ? 11 : bestBeat>=4 ? 10 : 8;   // 8 = Opening Lab for strong-but-unproven
  const base = bestBeat>=0 ? eloForSkill(bestBeat)+50 : eloForSkill(PL.skill)-120;
  const est  = 2200 - Math.round(7*avg);
  const elo  = Math.max(400, Math.min(2400, Math.round((base+est)/2)));
  P.level=lvl; P.placed=true;
  autoClearBelow(lvl);
  recordElo(elo);
  saveP(); PL.active=false;
  const msg = lvl<=9
    ? `You're placed at Level ${lvl}: ${levelDef(lvl).title}. We'll lock in the fundamentals for that level first, then climb — starting Elo ${elo}.`
    : `Strong play! Straight to Level ${lvl}: ${levelDef(lvl).title} at Elo ${elo}. The arena awaits.`;
  overlay("🏅","Placement complete", msg, "To the wall chart", ()=>{renderHome();show("screen-home");});
  GH.cfgOk() && GH.syncAll().catch(()=>{});
}
function autoClearBelow(n){
  LEVELS.forEach(l=>{
    if(l.n>=n)return;
    if(l.type==="drill")l.drills.forEach((d,i)=>P.drills[l.n+"-"+i]=true);
    if(l.type==="quiz") l.quiz.forEach((q,i)=>P.quiz[l.n+"-"+i]=true);
    if(l.type==="mate") l.mates.forEach((m,i)=>P.mates[l.n+"-"+i]=true);
    if(l.type==="rep")  l.lines.forEach(id=>P.repMastery[id]=Math.max(P.repMastery[id]||0,1));
    if(l.type==="play") P.arena[l.n]=l.winsNeeded;
  });
}

/* =================================================================
   MATCH REPORT (Stockfish-powered local report; Claude if key set)
   ================================================================= */
async function matchReport(result,text,ex){
  $("repTitle").textContent="Match report — "+(result==="win"?"Victory 🏆":result==="draw"?"Draw 🤝":"Tough loss 💪");
  $("repSummary").textContent="Reviewing your scoresheet…";
  $("repAcc").textContent=ex.acc+"%";
  $("repElo").textContent=ex.eloAfter+" ("+(ex.eloAfter>=ex.eloBefore?"+":"")+(ex.eloAfter-ex.eloBefore)+")";
  const blunders=MS.moveLog.filter(m=>m.loss>=200);
  $("repBlun").textContent=blunders.length;
  $("repGood").innerHTML="<li>…</li>"; $("repWork").innerHTML="<li>…</li>"; $("repQuote").textContent="";
  show("screen-report");

  const worst=[...MS.moveLog].sort((a,b)=>b.loss-a.loss).slice(0,3).filter(m=>m.loss>=90);
  const precise=MS.moveLog.filter(m=>m.loss<=30).length;
  let rep=null;
  if(hasClaude()){
    try{
      const out=await askClaude(
`Supportive chess coach reviewing a teen student's game. Student played ${MS.color==="w"?"WHITE":"BLACK"}, result ${result.toUpperCase()}, accuracy ${ex.acc}%, vs ~${ex.opp} engine.
Moves: ${MS.game.history().join(" ")}
Worst moves by engine centipawn loss: ${worst.map(m=>`move ${m.n} ${m.san} (-${Math.round(m.loss)}cp)`).join("; ")||"none big"}.
Respond ONLY JSON: {"summary":"2 friendly sentences","strengths":["…","…"],"improvements":["specific & actionable","…","…"],"quote":"short motivational line"}`);
      rep=parseJSON(out);
    }catch(e){}
  }
  if(!rep){
    const strengths=[];
    if(precise>=5) strengths.push(`${precise} engine-approved precise moves — real accuracy is building.`);
    if(MS.good>0) strengths.push(`${MS.good} aggressive moments (captures, checks, castling) — you play with intent.`);
    if(result==="win") strengths.push("You converted the win — finishing games is a skill of its own.");
    if(!strengths.length) strengths.push("You battled the full game — board time is how skill grows.");
    const improvements=worst.map(m=>`Move ${m.n} (${m.san}) gave away ~${(m.loss/100).toFixed(1)} pawns — before moving, scan checks, captures and threats.`);
    while(improvements.length<3) improvements.push(["Castle within your first 8 moves for king safety.","Develop knights and bishops before launching attacks.","When ahead in material, trade pieces — not pawns."][improvements.length]);
    rep={summary:text+" Accuracy "+ex.acc+"% against a ~"+ex.opp+" opponent — every game is training data for your brain.",
         strengths, improvements, quote:QUIZ_LOCAL_QUOTES[Math.floor(Math.random()*QUIZ_LOCAL_QUOTES.length)]};
  }
  $("repSummary").textContent=rep.summary;
  $("repGood").innerHTML=(rep.strengths||[]).map(s=>`<li>${s}</li>`).join("");
  $("repWork").innerHTML=(rep.improvements||[]).map(s=>`<li>${s}</li>`).join("");
  $("repQuote").textContent=rep.quote||"";
  say("Match report ready. "+ (rep.summary||""));

  P.reports.unshift({d:new Date().toLocaleDateString(), r:result, acc:ex.acc, opp:"~"+ex.opp, notes:(rep.improvements||[])[0]||""});
  P.reports=P.reports.slice(0,12); saveP();

  /* knowledge base sync */
  $("repSync").textContent="";
  if(GH.cfgOk()){
    $("repSync").textContent="☁ Syncing to GitHub knowledge base…";
    try{
      MS.game.header("White", MS.color==="w"?P.name:"Stockfish", "Black", MS.color==="b"?P.name:"Stockfish");
      await GH.syncMatch({
        date:new Date().toISOString(), mode:MS.mode, playedAs:MS.color==="w"?"white":"black",
        result, opponent:`Stockfish skill ${MS.skill} (~${ex.opp})`,
        eloBefore:ex.eloBefore, eloAfter:ex.eloAfter, accuracy:ex.acc,
        avgCentipawnLoss:Math.round(ex.avg), blunders:blunders.map(m=>({move:m.n,san:m.san,cpLoss:Math.round(m.loss)})),
        pgn:MS.game.pgn(), report:rep
      });
      $("repSync").textContent="☁ Saved to GitHub knowledge base ✓";
    }catch(e){ $("repSync").textContent="☁ GitHub sync failed — check settings."; }
  }

  /* level fit check: struggling badly at arena level? */
  if(MS.mode==="arena"){
    const key="r"+MS.level.n;
    P[key]=(P[key]||[]).concat([{result,acc:ex.acc}]).slice(-4); saveP();
    const recent=P[key];
    if(recent.length>=3 && recent.slice(-3).every(r=>r.result==="loss"&&r.acc<48)){
      setTimeout(()=>overlay("🧭","Coach suggestion",
        "Three tough losses in a row — champions retreat to advance. Want to replay an earlier level to sharpen up? (Your call — you can also keep fighting here.)",
        "Keep my level", ()=>{}),1200);
    }
  }
  setTimeout(()=>checkLevelUp(),800);
}

/* =================================================================
   OPENING REPERTOIRE TRAINER
   ================================================================= */
let R=null, REPCTX=null;   // REPCTX = the Opening Lab level that sent us here (or null)
function openRepMenu(reqLevel){
  R=null; REPCTX=reqLevel||null;
  $("repPlay").classList.add("hidden");
  $("repMenu").classList.remove("hidden");
  $("repTitle2").textContent = REPCTX ? `L${REPCTX.n} · ${REPCTX.title}` : "Opening trainer";
  const req = REPCTX ? REPCTX.lines : [];
  $("repMenu").innerHTML='<p class="small dim">'+(REPCTX
      ? 'Complete one clean run of every <b style="color:var(--amber)">REQUIRED</b> line to clear this level. Tip: study each line first in 📚 Handbook → Opening walkthroughs.'
      : "Pick a line, then play YOUR side's moves from memory. 3 clean run-throughs = mastered.")+'</p><div class="replines">'+
    REPERTOIRE.map(l=>{
      const m=P.repMastery[l.id]||0;
      const isReq=req.includes(l.id);
      return `<div class="repline" data-id="${l.id}">
        <span style="font-size:22px">${l.side==="w"?"♙":"♟"}</span>
        <span class="nm"><b>${l.name}${isReq?(m>=1?' <span style="color:var(--green)">✓</span>':' <span style="color:var(--amber)">· REQUIRED</span>'):""}</b><span>${l.desc}</span></span>
        <span class="ms">${"★".repeat(Math.min(3,m))}${"☆".repeat(Math.max(0,3-m))}</span></div>`;
    }).join("")+"</div>";
  $("repMenu").querySelectorAll(".repline").forEach(el=>el.onclick=()=>startRepLine(REPERTOIRE.find(l=>l.id===el.dataset.id)));
  buildBoard($("repBoard"), repClick, false);
  paint($("repBoard"), chessOcc(new Chess()), {});
  $("repProg").textContent="Pick a line →";
  show("screen-rep");
}
function startRepLine(line){
  R={line, idx:0, fails:0, game:new Chess()};
  $("repMenu").classList.add("hidden");
  $("repPlay").classList.remove("hidden");
  $("repTitle2").textContent=line.name;
  $("repLineDesc").textContent=line.desc;
  $("repCoach").textContent = line.side==="w" ? "You're White — you start. Play the book move!" : "You're Black — I'll play White's moves. Answer with the book move!";
  $("repRestart").onclick=()=>startRepLine(line);
  buildBoard($("repBoard"), repClick, line.side==="b");
  repPaint();
  repAdvanceOpp();
}
function repPaint(marks){ paint($("repBoard"), chessOcc(R.game), marks); }
function repMyTurn(){ return R.game.turn()===R.line.side; }
function repAdvanceOpp(){
  $("repProg").textContent=`Move ${Math.floor(R.idx/2)+1} of ${Math.ceil(R.line.moves.length/2)}`;
  if(R.idx>=R.line.moves.length) return repLineDone();
  if(!repMyTurn()){
    setTimeout(()=>{
      const san=R.line.moves[R.idx++];
      const det=R.game.move(san);
      SFX.move();
      repPaint(det?{last:[det.from,det.to]}:{});
      repAdvanceOpp();
    },500);
  }
}
function repClick(sq){
  if(!R||!repMyTurn()||R.idx>=R.line.moves.length)return;
  const pc=R.game.get(sq);
  if(pc&&pc.color===R.line.side){ R.sel=sq; repPaint({sel:sq,hints:R.game.moves({square:sq,verbose:true}).map(m=>m.to)}); return; }
  if(R.sel){
    const mv=R.game.moves({square:R.sel,verbose:true}).find(m=>m.to===sq);
    R.sel=null;
    if(!mv){ repPaint(); return; }
    const expected=R.line.moves[R.idx];
    const det=R.game.move({from:mv.from,to:mv.to,promotion:"q"});
    const played=R.game.history().slice(-1)[0];
    if(played===expected){
      const whyIdx=R.idx;
      R.idx++; R.fails=0; SFX.star();
      $("repCoach").textContent="✓ "+(R.line.why[whyIdx]||hype(DRILL_HYPE));
      repPaint({last:[det.from,det.to]});
      repAdvanceOpp();
    } else {
      R.game.undo(); R.fails++; SFX.error();
      repPaint({bad:[mv.from,mv.to]});
      if(R.fails===1) $("repCoach").textContent="Not the book move — try again! 🧠";
      else {
        const tmp=new Chess(R.game.fen()); const d2=tmp.move(expected);
        $("repCoach").textContent=`The book move starts from ${d2?d2.from:"?"} — find it!`;
        if(d2) repPaint({hints:[d2.from]});
      }
    }
  }
}
function repLineDone(){
  P.repMastery[R.line.id]=(P.repMastery[R.line.id]||0)+1;
  addXP(15); saveP(); SFX.win();
  const m=P.repMastery[R.line.id], ctx=REPCTX;
  say(m>=3?"Line mastered! Outstanding.":"Line complete!");
  if(checkLevelUp())return;                    // Opening Lab cleared → level-up overlay
  overlay(m>=3?"🏅":"📖", m>=3?"LINE MASTERED!":"Line complete!",
    `${R.line.name} — run-through ${m}${m>=3?" · fully mastered! +15 XP":" of 3 · +15 XP"}`,
    "Back to lines", ()=>openRepMenu(ctx));
}

/* =================================================================
   BINDINGS + BOOT
   ================================================================= */
function bindAll(){
  $("btnResume").onclick=()=>{
    if(!P.placed){ startPlacement(); return; }
    startLevel(levelDef(P.level));
  };
  $("btnQuick").onclick=()=>openSetup({mode:"quick"});
  $("btnPlacement").onclick=startPlacement;
  $("btnRepertoire").onclick=()=>openRepMenu();
  $("btnBook").onclick=()=>openBook();
  $("bookBack").onclick=()=>{renderHome();show("screen-home");};
  $("repBack").onclick=()=>{renderHome();show("screen-home");};
  $("setupBack").onclick=()=>{renderHome();show("screen-home");};
  $("setupGo").onclick=startMatch;
  $("drillBack").onclick=()=>{renderHome();show("screen-home");};
  $("quizBack").onclick=()=>{renderHome();show("screen-home");};
  $("quizNext").onclick=()=>{
    if(checkLevelUp())return;
    const next=Q.idx+1;
    if(next<Q.l.quiz.length)startQuiz(Q.l,next); else {renderHome();show("screen-home");}
  };
  $("btnResign").onclick=()=>{ if(MS&&!MS.over) finishMatch("loss","You resigned — resetting and learning is a champion move too."); };
  $("gameBack").onclick=()=>{
    if(MS&&!MS.over){ if(!confirm("Leave this match? It will count as a resignation.")) return; finishMatch("loss","Match abandoned."); }
    renderHome(); show("screen-home");
  };
  $("repHome").onclick=()=>{renderHome();show("screen-home");};
  $("repAgain").onclick=()=>openSetup(MS.mode==="arena"?{mode:"arena",level:MS.level}:{mode:"quick"});
  bindSettings();
  bindDash();
}

(function boot(){
  loadP();
  bindAll();
  renderHome();
  show("screen-home");
  Engine.init($("engineStatus"));
  if(P.streak>=1 && (P.stats.g>0||P.xp>0)) toast(`🔥 Day ${P.streak+1} — welcome back! Continuing at Level ${P.level}.`,3500);
  else if(!P.placed) toast("🎯 New player? Start with the Placement Test!",4000);
})();
