/* Grandmaster Quest — board rendering (supports flipped view for Black) */
"use strict";

function buildBoard(el, onClick, flipped){
  el.innerHTML = "";
  const ranks = flipped ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
  const files = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  for(const r of ranks) for(const f of files){
    const sq = FILES[f] + r;
    const d = document.createElement("div");
    d.className = "sq " + (((f+r)%2) ? "d" : "l");
    d.dataset.sq = sq;
    const edgeFile = flipped ? 7 : 0, edgeRank = flipped ? 8 : 1;
    if(f===edgeFile || r===edgeRank){
      const c=document.createElement("span"); c.className="coord";
      c.textContent = (f===edgeFile ? r : "") + (r===edgeRank ? FILES[f] : "");
      d.appendChild(c);
    }
    d.addEventListener("click", ()=>onClick(sq,d));
    el.appendChild(d);
  }
}

function paint(el, occ, marks){
  marks = marks || {};
  el.querySelectorAll(".sq").forEach(d=>{
    const sq = d.dataset.sq;
    d.classList.remove("sel","hint","hintcap","star","lastmove","bad");
    const coord = d.querySelector(".coord"); d.innerHTML=""; if(coord) d.appendChild(coord);
    const pc = occ[sq];
    if(pc){ const s=document.createElement("span"); s.className="pc "+pc.c; s.textContent=UNI[pc.p][pc.c]; d.appendChild(s); }
    if(marks.sel===sq) d.classList.add("sel");
    if(marks.hints && marks.hints.includes(sq)) d.classList.add(occ[sq] ? "hintcap" : "hint");
    if(marks.stars && marks.stars.includes(sq)) d.classList.add("star");
    if(marks.last && marks.last.includes(sq)) d.classList.add("lastmove");
    if(marks.bad && marks.bad.includes(sq)) d.classList.add("bad");
  });
}

function chessOcc(game){
  const occ={};
  game.board().forEach((row,ri)=>row.forEach((pc,fi)=>{ if(pc) occ[FILES[fi]+(8-ri)]={p:pc.type,c:pc.color}; }));
  return occ;
}
