/* Grandmaster Quest — app core: state, storage, elo, sound, voice, GitHub KB, dashboard */
"use strict";

const $ = id => document.getElementById(id);

/* ---------------- profile ---------------- */
let P = null;
const DEFAULT_P = () => ({
  ver:3,
  name:"player1",
  level:1, xp:0, streak:0, lastDay:"",
  elo:null, eloHist:[],                       // null until placement or first rated game
  placed:false,
  drills:{}, quiz:{}, mates:{}, arena:{},
  stats:{w:0,l:0,d:0,g:0},
  boardSeconds:0, accHist:[],
  reports:[],
  repMastery:{},                              // lineId -> completions
  sfx:true, voice:false,
  parentPin:"",
  github:{owner:"",repo:"",token:"",branch:"main"},
  anthropicKey:"",
  secrets:{}                                   // {gh:{s,i,c}, ak:{s,i,c}} — AES-GCM encrypted with parent PIN
});

function loadP(){
  try{
    const raw = localStorage.getItem("gq:profile");
    P = raw ? Object.assign(DEFAULT_P(), JSON.parse(raw)) : DEFAULT_P();
  }catch(e){ P = DEFAULT_P(); }
  /* v3 migration: Opening Labs inserted at 8–9, arenas moved 8/9/10 → 10/11/12 */
  if(!P.ver || P.ver<3){
    const map={8:10,9:11,10:12};
    const na={}; Object.keys(P.arena||{}).forEach(k=>{ na[map[k]||k]=P.arena[k]; }); P.arena=na;
    [8,9,10].forEach(o=>{ if(P["r"+o]){ P["r"+map[o]]=P["r"+o]; delete P["r"+o]; } });
    if(P.level>=8) P.level=map[P.level]||P.level;
    P.secrets = P.secrets||{};
    P.ver=3;
  }
  const today = new Date().toDateString();
  if(P.lastDay && P.lastDay!==today){
    const diff = (new Date(today)-new Date(P.lastDay))/86400000;
    P.streak = diff<=1.5 ? P.streak+1 : 0;
  }
  P.lastDay = today;
  saveP();
}
let _saveT=null;
function saveP(){
  clearTimeout(_saveT);
  _saveT=setTimeout(()=>{ try{ localStorage.setItem("gq:profile", JSON.stringify(P)); }catch(e){} },200);
}

/* ---------------- secret vault (AES-GCM, key derived from parent PIN) ----------------
   Why: the site is public GitHub Pages and devices get shared. Tokens/keys are never
   written to the repo at all; with the vault they're not even readable in localStorage —
   only ciphertext is stored, decrypted in memory after a PIN prompt, once per session. */
const SEC = { gh:null, ak:null };
const _b64 = u8 => btoa(String.fromCharCode(...u8));
const _ub64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
async function _deriveKey(pin, salt){
  const km = await crypto.subtle.importKey("raw", new TextEncoder().encode("gq:"+pin), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2", salt, iterations:150000, hash:"SHA-256"}, km,
    {name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]);
}
async function encSecret(text, pin){
  const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await _deriveKey(pin,salt);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv}, key, new TextEncoder().encode(text)));
  return {s:_b64(salt), i:_b64(iv), c:_b64(ct)};
}
async function decSecret(blob, pin){
  const key=await _deriveKey(pin,_ub64(blob.s));
  const pt=await crypto.subtle.decrypt({name:"AES-GCM", iv:_ub64(blob.i)}, key, _ub64(blob.c));
  return new TextDecoder().decode(pt);
}
function hasSecret(kind){ return !!(SEC[kind] || (P.secrets&&P.secrets[kind]) || (kind==="ak"?P.anthropicKey:P.github.token)); }
async function getSecret(kind){
  if(SEC[kind]) return SEC[kind];
  const legacy = kind==="ak" ? P.anthropicKey : P.github.token;     // pre-v3 plaintext
  if(legacy){ SEC[kind]=legacy; return legacy; }
  const blob = P.secrets && P.secrets[kind];
  if(!blob) return null;
  for(let t=0;t<3;t++){
    const pin = window.prompt(kind==="gh" ? "Parent PIN to unlock GitHub sync:" : "Parent PIN to unlock the Claude coach:");
    if(pin==null) return null;
    try{ SEC[kind]=await decSecret(blob, pin.trim()); toast("Unlocked ✓"); return SEC[kind]; }
    catch(e){ toast("Wrong PIN"); SFX.error(); }
  }
  return null;
}
async function storeSecret(kind, value){
  if(!value){ return; }
  let pin=P.parentPin;
  if(!pin){
    pin=(window.prompt("Create a 4-digit parent PIN — it encrypts your keys on this device:")||"").trim();
    if(!/^\d{4}$/.test(pin)){ toast("PIN must be 4 digits — key NOT saved"); return false; }
    P.parentPin=pin;
  }
  P.secrets=P.secrets||{};
  P.secrets[kind]=await encSecret(value, pin);
  SEC[kind]=value;
  if(kind==="ak")P.anthropicKey=""; else P.github.token="";          // wipe any plaintext
  return true;
}

/* ---------------- elo ---------------- */
function eloUpdate(playerElo, oppElo, score /*1 win, .5 draw, 0 loss*/){
  const K = 40;
  const expected = 1/(1+Math.pow(10,(oppElo-playerElo)/400));
  return Math.round(playerElo + K*(score-expected));
}
function recordElo(newElo){
  P.elo = newElo;
  P.eloHist.push({d:Date.now(), e:newElo});
  P.eloHist = P.eloHist.slice(-60);
  saveP(); hud();
}

/* ---------------- sound fx + voice ---------------- */
let _ac=null;
function _ctx(){ if(!_ac) _ac=new (window.AudioContext||window.webkitAudioContext)(); return _ac; }
function beep(freq, dur, type){
  if(!P.sfx) return;
  try{
    const ac=_ctx(), o=ac.createOscillator(), g=ac.createGain();
    o.type=type||"triangle"; o.frequency.value=freq;
    g.gain.setValueAtTime(.14, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ac.currentTime+(dur||.12));
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+(dur||.12));
  }catch(e){}
}
const SFX = {
  move:   ()=>beep(340,.08),
  capture:()=>beep(190,.14,"sawtooth"),
  check:  ()=>{beep(520,.1); setTimeout(()=>beep(660,.12),110);},
  win:    ()=>{[440,554,659,880].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*140));},
  lose:   ()=>{[330,262,196].forEach((f,i)=>setTimeout(()=>beep(f,.18,"sine"),i*160));},
  error:  ()=>beep(140,.2,"square"),
  star:   ()=>{beep(700,.09); setTimeout(()=>beep(1050,.12),90);}
};
function say(text){
  if(!P.voice || !("speechSynthesis" in window)) return;
  try{
    const u=new SpeechSynthesisUtterance(text);
    u.rate=1.02; u.pitch=1.05;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){}
}

/* ---------------- toasts / overlay / hud ---------------- */
function toast(msg,ms=2600){ const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),ms); }
function overlay(emoji,title,text,btn,cb){
  $("ovEmoji").textContent=emoji; $("ovTitle").textContent=title; $("ovText").textContent=text; $("ovBtn").textContent=btn||"Let's go";
  $("overlay").classList.add("show");
  $("ovBtn").onclick=()=>{ $("overlay").classList.remove("show"); cb&&cb(); };
}
function hud(){
  $("hudLevel").textContent=P.level;
  $("hudElo").textContent=P.elo==null?"—":P.elo;
  $("hudXp").textContent=P.xp;
  $("hudXpBar").style.width=Math.min(100,(P.xp%XP_PER_LEVEL))+"%";
  $("hudStreak").textContent=P.streak;
  $("btnMute").textContent=P.sfx?"🔊":"🔇";
}
function addXP(n){ P.xp+=n; hud(); saveP(); }

const SCREENS=["screen-home","screen-setup","screen-drill","screen-quiz","screen-game","screen-rep","screen-report","screen-dash","screen-settings","screen-book"];
function show(id){ SCREENS.forEach(s=>$(s).classList.toggle("hidden",s!==id)); window.scrollTo({top:0}); }

/* ---------------- levels helpers ---------------- */
function levelDef(n){ return LEVELS.find(l=>l.n===n); }
function levelComplete(l){
  if(l.type==="drill") return l.drills.every((d,i)=>P.drills[l.n+"-"+i]);
  if(l.type==="quiz")  return l.quiz.every((q,i)=>P.quiz[l.n+"-"+i]);
  if(l.type==="mate")  return l.mates.every((m,i)=>P.mates[l.n+"-"+i]);
  if(l.type==="rep")   return l.lines.every(id=>(P.repMastery[id]||0)>=1);
  if(l.type==="play")  return (P.arena[l.n]||0) >= l.winsNeeded;
  return false;
}
function checkLevelUp(){
  const cur=levelDef(P.level);
  if(cur && levelComplete(cur) && P.level<LEVELS.length){
    P.level++; addXP(50); saveP(); hud();
    const nxt=levelDef(P.level);
    SFX.win();
    overlay("🏆","LEVEL UP → "+P.level, `"${cur.title}" mastered! Next: ${nxt.title} — ${nxt.sub}.`, "Bring it on", ()=>{ renderHome(); show("screen-home"); });
    return true;
  }
  return false;
}

/* ---------------- home ---------------- */
function renderHome(){
  hud();
  const hasHist = P.stats.g>0 || P.xp>0;
  $("homeGreeting").textContent = (hasHist?`Welcome back, ${P.name}`:`Welcome, ${P.name}`);
  $("homeBlurb").textContent = !P.placed
    ? "New here? Take the Placement Test — one to three quick real games that find your true starting level."
    : `You're on Level ${P.level}: ${levelDef(P.level).title}. Pick up right where you left off.`;
  const badges=[["🎯 Placed",P.placed],["♙ Pawn scholar",levelComplete(LEVELS[0])],["⚔ First win",P.stats.w>0],["🔥 3-day streak",P.streak>=3],["📖 Line mastered",Object.values(P.repMastery).some(v=>v>=3)]];
  $("homeBadges").innerHTML=badges.map(([t,on])=>`<span class="badge ${on?"on":""}">${t}</span>`).join("");

  const lad=$("ladder"); lad.innerHTML="";
  LEVELS.forEach(l=>{
    const done=levelComplete(l), now=l.n===P.level;
    const div=document.createElement("div");
    div.className="rung "+(done?"done":now?"now":"locked");
    let st = done?"CLEARED":now?"IN PLAY":"LOCKED";
    if(l.type==="play"&&(now||done)) st=`${Math.min(P.arena[l.n]||0,l.winsNeeded)}/${l.winsNeeded===999?"∞":l.winsNeeded} WINS`;
    if(l.type==="rep"&&(now||done)) st=`${l.lines.filter(id=>(P.repMastery[id]||0)>=1).length}/${l.lines.length} LINES`;
    div.innerHTML=`<span class="no">L${String(l.n).padStart(2,"0")}</span>
      <span class="nm"><b>${l.title}</b><span>${l.sub}</span></span><span class="st">${st}</span>`;
    if(now){ const b=document.createElement("button"); b.textContent="Play"; b.onclick=()=>startLevel(l,false); div.appendChild(b); }
    else if(done){ const b=document.createElement("button"); b.className="ghost"; b.textContent="↺ Review"; b.onclick=()=>startLevel(l,true); div.appendChild(b); }
    lad.appendChild(div);
  });
}
/* review=true replays a cleared level from its first mission (progress & XP already banked) */
function startLevel(l, review){
  if(l.type==="drill"){ const i=review?0:l.drills.findIndex((d,i)=>!P.drills[l.n+"-"+i]); startDrill(l, i<0?0:i); }
  else if(l.type==="quiz"){ const i=review?0:l.quiz.findIndex((q,i)=>!P.quiz[l.n+"-"+i]); startQuiz(l, i<0?0:i); }
  else if(l.type==="mate"){ const i=review?0:l.mates.findIndex((m,i)=>!P.mates[l.n+"-"+i]); startMate(l, i<0?0:i); }
  else if(l.type==="rep"){ openRepMenu(l); }
  else openSetup({mode:"arena", level:l});
}

/* ---------------- chess handbook ---------------- */
function openBook(topicId){
  const list=$("bookList"); list.innerHTML="";
  HANDBOOK.forEach(t=>{
    const b=document.createElement("div");
    b.className="bookitem"+(t.id===topicId?" on":"");
    b.innerHTML=`<span>${t.icon}</span><span>${t.title}</span>`;
    b.onclick=()=>showBookTopic(t.id);
    list.appendChild(b);
  });
  if(topicId){
    const t=HANDBOOK.find(x=>x.id===topicId);
    $("bookTitle").textContent=t.icon+" "+t.title;
    $("bookBody").innerHTML=t.html;
    if(topicId==="openings") initWalkthrough();
  } else {
    $("bookTitle").textContent="Pick a chapter →";
    $("bookBody").innerHTML='<p class="small dim">The full technical foundation lives here: board geometry, how every piece moves, special rules, notation, draws, tactics, and tournament etiquette.</p>';
  }
  show("screen-book");
}
function showBookTopic(id){ openBook(id); }

/* ---------------- opening walkthrough (inside handbook) ---------------- */
let OW=null;
function initWalkthrough(){
  const sel=$("owSel"); sel.innerHTML="";
  REPERTOIRE.forEach(line=>{
    const b=document.createElement("button"); b.className="ghost opt mini";
    b.textContent=(line.side==="w"?"♙ ":"♟ ")+line.name.split("—")[0].trim();
    b.onclick=()=>{ sel.querySelectorAll(".opt").forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); owLoad(line); };
    sel.appendChild(b);
  });
  buildBoard($("owBoard"), ()=>{}, false);
  paint($("owBoard"), chessOcc(new Chess()), {});
  $("owPrev").onclick=()=>owStepTo(OW?OW.idx-1:0);
  $("owNext").onclick=()=>owStepTo(OW?OW.idx+1:0);
  OW=null;
}
function owLoad(line){
  OW={line, idx:0};
  buildBoard($("owBoard"), ()=>{}, line.side==="b");
  owStepTo(0);
}
function owStepTo(idx){
  if(!OW){ toast("Pick a line first ☝"); return; }
  const L=OW.line;
  OW.idx=Math.max(0, Math.min(L.moves.length, idx));
  const g=new Chess(); let last=null;
  for(let i=0;i<OW.idx;i++) last=g.move(L.moves[i]);
  paint($("owBoard"), chessOcc(g), last?{last:[last.from,last.to]}:{});
  if(OW.idx===0){
    $("owStep").textContent=`Start · ${L.moves.length} moves`;
    $("owWhy").innerHTML=`<b>${L.name}</b> — ${L.desc}<br>Press <b>Next →</b> to walk through it.`;
  } else {
    const moveNo=Math.ceil(OW.idx/2), isWhite=OW.idx%2===1;
    const san=L.moves[OW.idx-1];
    const yours=(isWhite?"w":"b")===L.side;
    $("owStep").textContent=`${moveNo}${isWhite?".":"…"} ${san}  (${OW.idx}/${L.moves.length})`;
    $("owWhy").innerHTML=`<b>${moveNo}${isWhite?".":"…"} ${san}</b>${yours?" — YOUR move":""}<br>${L.why[OW.idx-1]}`;
    SFX.move();
    if(OW.idx===L.moves.length) $("owWhy").innerHTML+=`<br><br>🎓 Line complete! Now go play it from memory in the <b>📖 Opening trainer</b>.`;
  }
}

/* ---------------- GitHub knowledge base ---------------- */
const GH = {
  cfgOk(){ const g=P.github; return g && g.owner && g.repo && hasSecret("gh"); },
  api(path){ return `https://api.github.com/repos/${P.github.owner}/${P.github.repo}/contents/${path}`; },
  async headers(){
    const tok=await getSecret("gh");
    if(!tok) throw new Error("locked");
    return {"Authorization":"Bearer "+tok, "Accept":"application/vnd.github+json"};
  },

  async put(path, obj, msg){
    const url=this.api(path), H=await this.headers();
    let sha;
    const g=await fetch(url+"?ref="+(P.github.branch||"main"),{headers:H});
    if(g.ok){ sha=(await g.json()).sha; }
    const body={ message:msg, branch:P.github.branch||"main",
      content: btoa(unescape(encodeURIComponent(JSON.stringify(obj,null,2)))) };
    if(sha) body.sha=sha;
    const r=await fetch(url,{method:"PUT",headers:H,body:JSON.stringify(body)});
    if(!r.ok) throw new Error("GitHub "+r.status);
    return true;
  },

  async syncMatch(rec){
    if(!this.cfgOk()) return false;
    const base=`knowledge-base/${P.name}`;
    const ts=new Date().toISOString().replace(/[:.]/g,"-");
    await this.put(`${base}/matches/${ts}.json`, rec, `match: ${rec.result} vs ${rec.opponent}`);
    await this.put(`${base}/profile.json`, {
      name:P.name, level:P.level, elo:P.elo, eloHist:P.eloHist, stats:P.stats,
      accHist:P.accHist.slice(-30), repMastery:P.repMastery, updated:new Date().toISOString()
    }, "profile update");
    return true;
  },

  async syncAll(){
    if(!this.cfgOk()){ toast("Set up GitHub in ⚙ Settings first"); return; }
    try{
      await this.put(`knowledge-base/${P.name}/profile.json`, {
        name:P.name, level:P.level, elo:P.elo, eloHist:P.eloHist, stats:P.stats,
        accHist:P.accHist.slice(-30), repMastery:P.repMastery,
        reports:P.reports.slice(0,10), updated:new Date().toISOString()
      }, "full profile sync");
      toast("☁ Knowledge base synced ✓");
    }catch(e){ toast("GitHub sync failed — check repo/token"); }
  }
};

/* ---------------- Claude coach (optional) ---------------- */
function hasClaude(){ return hasSecret("ak"); }        // configured (may still be locked)
function claudeReady(){ return !!SEC.ak || !!P.anthropicKey; } // unlocked in memory this session
async function askClaude(prompt){
  const key=await getSecret("ak");
  if(!key) throw new Error("no key");
  const res=await fetch("https://api.anthropic.com/v1/messages",{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "x-api-key":key,
      "anthropic-version":"2023-06-01",
      "anthropic-dangerous-direct-browser-access":"true"
    },
    body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:800,messages:[{role:"user",content:prompt}]})
  });
  if(!res.ok) throw new Error("api "+res.status);
  const data=await res.json();
  return (data.content||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n");
}
function parseJSON(txt){
  try{ return JSON.parse(txt.replace(/```json|```/g,"").trim()); }
  catch(e){ const m=txt.match(/\{[\s\S]*\}/); if(m){ try{return JSON.parse(m[0]);}catch(_){}} return null; }
}

/* ---------------- settings ---------------- */
function openSettings(){
  $("setName").value=P.name;
  $("ghOwner").value=P.github.owner; $("ghRepo").value=P.github.repo;
  $("ghToken").value=""; $("ghToken").placeholder = hasSecret("gh") ? "•••• stored encrypted — type to replace" : "Fine-grained token (github_pat_…)";
  $("ghBranch").value=P.github.branch||"main";
  $("akey").value=""; $("akey").placeholder = hasSecret("ak") ? "•••• stored encrypted — type to replace" : "sk-ant-… (optional, paid)";
  $("setVoice").textContent="🔈 Voice: "+(P.voice?"on":"off");
  $("setSfx").textContent="🎵 Sound FX: "+(P.sfx?"on":"off");
  show("screen-settings");
}
function bindSettings(){
  $("btnSettings").onclick=openSettings;
  $("setBack").onclick=()=>{renderHome();show("screen-home");};
  $("setVoice").onclick=()=>{P.voice=!P.voice; $("setVoice").textContent="🔈 Voice: "+(P.voice?"on":"off"); if(P.voice)say("Voice coach online. Let's train, champion!"); saveP();};
  $("setSfx").onclick=()=>{P.sfx=!P.sfx; $("setSfx").textContent="🎵 Sound FX: "+(P.sfx?"on":"off"); SFX.move(); saveP(); hud();};
  $("setSave").onclick=async ()=>{
    P.name=($("setName").value.trim()||"player1").replace(/[^\w-]/g,"_");
    P.github.owner=$("ghOwner").value.trim();
    P.github.repo=$("ghRepo").value.trim();
    P.github.branch=$("ghBranch").value.trim()||"main";
    const ghT=$("ghToken").value.trim(), ak=$("akey").value.trim();
    if(ghT) await storeSecret("gh", ghT);
    if(ak)  await storeSecret("ak", ak);
    saveP(); toast("Settings saved ✓ (keys encrypted)"); renderHome(); show("screen-home");
  };
  $("btnMute").onclick=()=>{P.sfx=!P.sfx; hud(); saveP(); if(P.sfx)SFX.move();};
}

/* ---------------- parent dashboard ---------------- */
function openDash(){
  $("dashBody").classList.add("hidden");
  $("dashPinBox").classList.remove("hidden");
  $("dashPin").value="";
  $("dashPinMsg").textContent = P.parentPin ? "Enter the 4-digit parent PIN." : "First time: create a 4-digit parent PIN.";
  show("screen-dash");
}
function renderDash(){
  $("dashPinBox").classList.add("hidden");
  $("dashBody").classList.remove("hidden");
  $("dLevel").textContent=P.level; $("dElo").textContent=P.elo==null?"unrated":P.elo;
  $("dW").textContent=P.stats.w; $("dD").textContent=P.stats.d; $("dL").textContent=P.stats.l;
  $("dTime").textContent=Math.round(P.boardSeconds/60)+"m";
  const acc=P.accHist.slice(-10);
  $("dAcc").textContent=acc.length?Math.round(acc.reduce((a,b)=>a+b,0)/acc.length)+"%":"—";
  drawEloChart();
  $("dRep").innerHTML = REPERTOIRE.map(l=>{
    const m=P.repMastery[l.id]||0;
    return `<p>${l.name}: <b style="color:var(--ink)">${"★".repeat(Math.min(3,m))}${"☆".repeat(Math.max(0,3-m))}</b> ${m>=3?"(mastered)":""}</p>`;
  }).join("");
  $("dNotes").innerHTML = P.reports.length
    ? P.reports.map(r=>`<p>📅 ${r.d} — <b style="color:var(--ink)">${r.r.toUpperCase()}</b> vs ${r.opp||"engine"} (${r.acc||"?"}% acc): ${r.notes||""}</p>`).join("")
    : "<p>No matches yet.</p>";
}
function drawEloChart(){
  const svg=$("eloChart"); const H=P.eloHist;
  if(H.length<2){ svg.innerHTML='<text x="10" y="55" fill="#9AA7B0" font-size="11">Play rated matches to build the Elo curve.</text>'; return; }
  const es=H.map(h=>h.e), min=Math.min(...es)-30, max=Math.max(...es)+30;
  const X=i=>10+(i/(H.length-1))*300, Y=e=>100-((e-min)/(max-min))*90;
  let path="M"+H.map((h,i)=>X(i).toFixed(1)+","+Y(h.e).toFixed(1)).join(" L");
  svg.innerHTML=
    `<path d="${path}" fill="none" stroke="#F5B942" stroke-width="2"/>`+
    H.map((h,i)=>`<circle cx="${X(i)}" cy="${Y(h.e)}" r="2.6" fill="#F5B942"/>`).join("")+
    `<text x="10" y="12" fill="#9AA7B0" font-size="10">${max-30}</text>`+
    `<text x="10" y="106" fill="#9AA7B0" font-size="10">${min+30}</text>`;
}
function bindDash(){
  $("btnDashboard").onclick=openDash;
  $("dashBack1").onclick=()=>{renderHome();show("screen-home");};
  $("dashBack2").onclick=()=>{renderHome();show("screen-home");};
  $("dashPinGo").onclick=()=>{
    const v=$("dashPin").value.trim();
    if(!/^\d{4}$/.test(v)){ toast("PIN must be 4 digits"); return; }
    if(!P.parentPin){ P.parentPin=v; saveP(); toast("PIN created ✓"); renderDash(); }
    else if(P.parentPin===v){ renderDash(); }
    else { toast("Wrong PIN"); SFX.error(); }
  };
  $("dashSync").onclick=()=>GH.syncAll();
}
