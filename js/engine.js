/* Grandmaster Quest — Stockfish engine wrapper
   Loads stockfish.js from CDN into a blob Web Worker (works on GitHub Pages,
   no build step, no files to vendor). All requests are serialized. */
"use strict";

const ENGINE_URLS = [
  "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js",
  "https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js"
];

const Engine = {
  worker:null, ready:false, queue:Promise.resolve(),

  async init(statusEl){
    if(this.worker) return true;
    for(const url of ENGINE_URLS){
      try{
        const code = await fetch(url).then(r=>{ if(!r.ok) throw 0; return r.text(); });
        const blob = new Blob([code], {type:"application/javascript"});
        this.worker = new Worker(URL.createObjectURL(blob));
        await this._cmdUntil("uci","uciok",8000);
        this.worker.postMessage("setoption name Ponder value false");
        await this._cmdUntil("isready","readyok",4000);
        this.ready = true;
        if(statusEl) statusEl.textContent = "Stockfish ready ✓ — realtime engine online";
        return true;
      }catch(e){
        console.warn("engine source failed", url, e);
        if(this.worker){ this.worker.terminate(); this.worker=null; }
      }
    }
    if(statusEl) statusEl.textContent = "⚠ Engine could not load (offline?). Matches disabled until it loads — drills still work.";
    return false;
  },

  _cmdUntil(cmd, doneToken, timeout){
    const w=this.worker;
    return new Promise((res,rej)=>{
      const lines=[];
      const t=setTimeout(()=>{ w.removeEventListener("message",h); rej(new Error("engine timeout: "+cmd)); }, timeout||15000);
      const h=e=>{
        const line = typeof e.data==="string" ? e.data : "";
        lines.push(line);
        if(line.startsWith(doneToken)){ clearTimeout(t); w.removeEventListener("message",h); res(lines); }
      };
      w.addEventListener("message",h);
      w.postMessage(cmd);
    });
  },

  /* serialize so eval + bestmove never interleave */
  _run(fn){ this.queue = this.queue.then(fn, fn); return this.queue; },

  setSkill(skill){
    return this._run(async ()=>{
      this.worker.postMessage("setoption name Skill Level value "+Math.max(0,Math.min(20,skill)));
      await this._cmdUntil("isready","readyok",4000);
    });
  },

  /* best move for the side to move in `fen` */
  bestMove(fen, movetimeMs){
    return this._run(async ()=>{
      this.worker.postMessage("position fen "+fen);
      const lines = await this._cmdUntil("go movetime "+(movetimeMs||500), "bestmove", (movetimeMs||500)+8000);
      const last = lines[lines.length-1];               // "bestmove e2e4 ponder ..."
      const m = last.split(/\s+/)[1];
      if(!m || m==="(none)") return null;
      return {from:m.slice(0,2), to:m.slice(2,4), promotion:m[4]||undefined};
    });
  },

  /* centipawn score from the SIDE-TO-MOVE's point of view */
  evalCp(fen, depth){
    return this._run(async ()=>{
      this.worker.postMessage("position fen "+fen);
      const lines = await this._cmdUntil("go depth "+(depth||8), "bestmove", 12000);
      let cp=0;
      for(const l of lines){
        const mMate = l.match(/score mate (-?\d+)/);
        const mCp   = l.match(/score cp (-?\d+)/);
        if(mMate) cp = (parseInt(mMate[1],10) >= 0 ? 1 : -1) * 1000;
        else if(mCp) cp = Math.max(-1000, Math.min(1000, parseInt(mCp[1],10)));
      }
      return cp;
    });
  }
};
