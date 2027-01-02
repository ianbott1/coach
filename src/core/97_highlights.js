/* Highlights (round 51): the game's big moments drawn on a pitch, as Football Manager's 2D match does, while you watch.
   Nothing here decides anything. The engine has already played the stretch: a goal at 23', a save at 27'; a sport's
   choreographer (HL_SPORT, e.g. soccer 72_highlights) turns each event into a few seconds of movement that ends the
   way the event did. Shown in the live view's #hlpitch, one clip after another; the next stretch waits for them.
   Tap the pitch to skip. Off, goals only, or goals and big chances, in the ? panel (S.highlights). Without a canvas
   (tests, a reduced-motion setting) nothing plays and nothing waits. */
const HL={cv:null, x:null, clips:[], cur:null, t0:0, raf:0, done:null, idle:null};
function hlMode(){ return (typeof watch!=="undefined"&&watch&&watch.hlm)||(S&&S.highlights)||"key" }   // round 136: a watch from the game page has its own (the big moments)
function hlCan(){
  if(typeof HL_SPORT==="undefined"||!HL_SPORT)return false;
  if(typeof requestAnimationFrame!=="function"||typeof document==="undefined"||!document.createElement)return false;
  if(typeof prefersReduced==="function"&&prefersReduced())return false;
  return true }
/* the pitch box in the live view: a place for the canvas, which moves in after each redraw (the redraw replaces the
   page; the canvas, and a clip half played, carry on) */
function hlBox(){ if(!hlCan()||hlMode()==="off")return ""; const big=typeof live!=="undefined"&&!!live; return `<div id="hlpitch" class="hlpitch${big?" big":""}" aria-label="Highlights"></div>` }   // round 111 (Ian: "a bigger field"): the full match breaks out of the page's column
/* 3D or 2D, chosen beside the score, in every state of a live match and of a rewatch: between plays, at a call, paused. It never goes away.
   When the 3D picture can't be drawn, or was given up for being slow, it says so in a line and offers another go (22 December 2026: with
   no graphics chip the button took itself off the page for good, and after a fall back to flat it still said "Switch to flat view") */
function hlViewWhy(){ const e=String(M3.err||""); if(M3.slowT||/^slow/.test(e))return ["3D was running too slowly here, so this is 2D for now.","Try 3D again"];
  if(/no graphics chip|no webgl/.test(e))return M3.softNo?["3D couldn't start here, so this is 2D. Closing other tabs with 3D in them can free it up.","Try 3D again"]:["3D needs graphics acceleration, and this browser has none or has it switched off. Showing 2D.","Try 3D anyway (slow)"]; return ["3D stopped, so this is 2D for now.","Try 3D again"] }
function hlViewSw(){ if(typeof m3On!=="function"||typeof document==="undefined"||!document.querySelector||!document.createElement||!m3Kind()||!hlCan()||hlMode()==="off"){ if(HL.sw&&HL.sw.parentNode)HL.sw.parentNode.removeChild(HL.sw); return } const L=typeof live!=="undefined"&&!!live, W=typeof watch!=="undefined"&&!!watch;
  const top=document.querySelector(".wtop"), box=document.getElementById("hlpitch"); if(!(L||W||box)||!(top||box))return; m3On();
  if(!HL.sw){ const d=document.createElement("div"); if(!d||!d.setAttribute||!d.appendChild)return; HL.sw=d; d.className="hlview"; d.setAttribute("role","group"); d.setAttribute("aria-label","Picture"); const mk=(t,f)=>{ const b=document.createElement("button"); b.type="button"; b.textContent=t; b.onclick=f; d.appendChild(b); return b }, go=v=>()=>{ if(m3Flat()!==v||(!v&&M3.ok===false))hlViewKeep(()=>{ if(!v&&M3.ok===false)m3Retry(); m3SetFlat(v) }); hlMount() };
    HL.sw2=mk("2D",go(true)); HL.sw3=mk("3D",go(false)); HL.swN=document.createElement("span"); HL.swN.setAttribute("role","status"); d.appendChild(HL.swN); HL.swR=mk("",()=>{ hlViewKeep(()=>{ m3Retry(); m3SetFlat(false) }); hlMount() }); HL.swR.className="hlvre" }
  const par=top?top.parentNode:box, nx=top?top.nextSibling:null; if(HL.sw.parentNode!==par||(top&&top.nextSibling!==HL.sw)){ try{ top?par.insertBefore(HL.sw,nx):par.appendChild(HL.sw) }catch(e){ return } }
  const no=!m3Flat()&&M3.ok===false, on3=!m3Flat()&&!no, w=no?hlViewWhy():on3&&M3.soft?["Drawn without a graphics card, so it will be slow.",""]:["",""]; HL.sw2.setAttribute("aria-pressed",String(!on3)); HL.sw3.setAttribute("aria-pressed",String(on3)); HL.swN.textContent=w[0]; HL.swR.textContent=w[1]; HL.swR.style.display=w[1]?"":"none"; hlCamBar(on3) }
/* round 174: the camera and the replay, under the picture. While a replay you asked for is up, the same row runs it */
function hlCamBar(on3){ const d=document.getElementById("hlpitch"); if(!d||!d.parentNode||!d.parentNode.insertBefore){ if(HL.swC&&HL.swC.parentNode)HL.swC.parentNode.removeChild(HL.swC); return } const mk=(t,f,l)=>{ const b=document.createElement("button"); b.type="button"; b.textContent=t; b.className="hlcb"; b.onclick=f; if(l)b.setAttribute("aria-label",l); return b };
  if(!HL.swC){ const c=HL.swC=document.createElement("div"); c.className="hlcam"; const l=document.createElement("label"); l.textContent="Camera "; const s=HL.swS=document.createElement("select"); s.onchange=()=>{ m3SetView(s.value); s.blur() }; l.appendChild(s); c.appendChild(l);
    HL.swP=mk("Replay",()=>{ if(!m3Replay())hlCamBar(true) },"Replay the last few seconds"); c.appendChild(HL.swP); HL.swF=mk("Stop and look round",()=>{ if(!m3FreeOn())hlCamBar(true) },"Stop the picture here and walk the camera round it"); c.appendChild(HL.swF); HL.swK=mk("Coach\u2019s view",()=>{ if(!m3Coach())hlCamBar(true) },"The last play again from above, stopped where it was decided"); c.appendChild(HL.swK); HL.swM=mk("Mark the ball",()=>{ M3.mark=!m3BallMark(); try{ localStorage.setItem("coach_mark",M3.mark?"1":"") }catch(e){} hlCamBar(true) },"A ring under the ball, or the puck"); c.appendChild(HL.swM); const R=HL.swB=document.createElement("span"); R.className="hlrp"; R.setAttribute("role","group"); R.setAttribute("aria-label","Replay controls");
    const go=f=>()=>{ const r=M3.rp; if(r&&r.man){ r.hand=1; f(r); m3BarTick(r) } };
    R.appendChild(mk("Start",go(r=>{ m3Seek(r.a); r.rate=r.rate||0.5 }),"Back to the start of the replay")); R.appendChild(mk("\u25C0",go(r=>{ r.rate=0; m3Seek(r.T-1/15) }),"One step back"));
    HL.swQ=mk("Pause",go(r=>{ if(r.T>=r.b)m3Seek(r.a); r.rate=r.rate?0:(r.was||0.5) }),"Stop or go on"); R.appendChild(HL.swQ); R.appendChild(mk("\u25B6",go(r=>{ r.rate=0; m3Seek(r.T+1/15) }),"One step on"));
    HL.swV=mk("Slow",go(r=>{ r.was=(r.was||0.5)<0.9?1:0.5; if(r.rate)r.rate=r.was }),"Speed of the replay"); R.appendChild(HL.swV);
    const g=HL.swG=document.createElement("input"); g.type="range"; g.min=0; g.max=1000; g.value=0; g.setAttribute("aria-label","Moment of the replay"); g.oninput=()=>{ const r=M3.rp; if(r&&r.man){ r.rate=0; m3Seek(r.a+(r.b-r.a)*g.value/1000); m3BarTick(r) } }; R.appendChild(g); HL.swJ=mk("Save the picture",()=>m3SnapSave(HL.swJ),"This moment as a picture, to keep or to send"); R.appendChild(HL.swJ); R.appendChild(mk("Back to the game",()=>{ if(M3.rp&&M3.rp.man)m3HoldEnd(true) })); c.appendChild(R) }
  if(HL.swC.previousSibling!==d){ try{ d.parentNode.insertBefore(HL.swC,d.nextSibling) }catch(e){ return } }   /* under the picture: above it, it slid beneath the score bar as the page followed the play */
  const r=M3.rp&&M3.rp.man?M3.rp:null; HL.swC.style.display=on3?"":"none"; m3OutBar(d,on3?r:null); if(!on3)return; const want=(r?(r.tele?["coach"]:[]).concat(M3_CAMS.slice(1),["goal","free"]):m3Kind()==="football"?M3_CAMS.concat(["behind"]):M3_CAMS), k=want.join()+m3Kind(); if(HL.swS._k!==k){ HL.swS._k=k; HL.swS.textContent=""; want.forEach(v=>{ const o=document.createElement("option"); o.value=v; o.textContent=m3CamName(v); HL.swS.appendChild(o) }) }
  HL.swS.value=r?r.view:m3View(); HL.swP.style.display=HL.swK.style.display=HL.swF.style.display=r?"none":""; m3FreeBind(); { const m=/^(soccer|hockey)$/.test(m3Kind()||""), t=m3Kind()==="hockey"?"Mark the puck":"Mark the ball"; HL.swM.style.display=m&&!r?"":"none"; if(HL.swM.textContent!==t)HL.swM.textContent=t; HL.swM.setAttribute("aria-pressed",String(!!(m&&m3BallMark()))) } HL.swB.style.display=r?"":"none"; if(r)m3BarTick(r) }
function m3BarTick(r){ if(!HL.swQ||M3.rp!==r)return; const t=r.rate?"Pause":"Play", v=(r.was||0.5)<0.9?"Slow":"Full speed"; if(HL.swQ.textContent!==t)HL.swQ.textContent=t; if(HL.swV.textContent!==v)HL.swV.textContent=v; if(document.activeElement!==HL.swG||r.rate)HL.swG.value=Math.round((r.T-r.a)/Math.max(0.01,r.b-r.a)*1000) }
/* 23 December 2026 (Ian, Instinct: "the page jumps"): between moments the picture folded away and everything under it leapt up and down (football 164 px, baseball 689). Once a match has shown
   its first moment the picture stays until the final whistle; football's flat view keeps its drive chart. */
/* the line under the picture keeps its place too once it has been there */
function hlLegShow(c){ const on=!!(c&&c.legend), G=HL.leg.style; if(on)HL.legUp=live; const keep=!on&&HL.legUp&&HL.legUp===live&&hlStays(); G.display=on||keep?"":"none"; if(keep)HL.leg.innerHTML="&nbsp;" }
function hlStays(){ if(typeof live==="undefined"||!live||live.done||hlMode()==="off")return false; if(HL.cur||typeof m3On==="function"&&m3On())HL.up=live; /* the 3D picture is there from the first second (24 December 2026, Grokbot: "a 70 px strip": the camera row on its own, before the first moment) */ if(HL.up!==live)return false; return !HL_SPORT.replaces||typeof m3On==="function"&&!!m3On() }
function hlMount(){ hlViewSw(); if(typeof m3AskMount==="function")m3AskMount();
  if(!hlCan())return; const box=document.getElementById&&document.getElementById("hlpitch"); if(!box)return;
  if(!HL.rs&&typeof window!=="undefined"&&window.addEventListener){ HL.rs=1; let t=0; window.addEventListener("resize",()=>{ clearTimeout(t); t=setTimeout(()=>{ if(document.getElementById("hlpitch"))hlMount() },120) }) }   // the picture follows the window (22 December: it kept its old size until the next play)
  if(!HL.cv){ const c=document.createElement("canvas"); if(!c||!c.getContext)return; HL.cv=c; HL.x=c.getContext("2d",typeof m3Cpu==="function"&&(M3.soft||M3.pref==="soft")?{willReadFrequently:true}:undefined); if(!HL.x){ HL.cv=null; return }
    c.className="hlcv"; c.onclick=()=>{ if(typeof M3!=="undefined"&&M3.op&&(M3.op.ij?m3OpSkip():m3ShNext()))return; if(typeof M3!=="undefined"&&M3.rp){ if(M3.rp.man&&(M3FC.mv>=0.012||m3FreeUp()))return; m3HoldEnd(true) } else hlSkip() }; }
  if(HL.cv.parentNode!==box){ try{ box.appendChild(HL.cv) }catch(e){ return } }
  if(!HL.leg&&document.createElement){ HL.leg=document.createElement("div"); HL.leg.className="hlleg"; HL.leg.setAttribute("style","font:500 11px/1.5 'Barlow',system-ui,sans-serif;color:#C9CEDA;padding:4px 2px 0") }
  if(HL.leg){ if(HL.leg.parentNode!==box){ try{ box.appendChild(HL.leg) }catch(e){} } HL.leg.innerHTML=HL.cur&&HL.cur.legend?hlLegendHTML(HL.cur.legend):""; hlLegShow(HL.cur) }
  // a sport with its own field on the live screen (football's, basketball's flow) shows the pitch only while a clip plays
  // football's replay plays on its own field: the drive chart steps aside while a clip runs (round 67)
  if(HL_SPORT.replaces&&box.parentNode&&box.parentNode.querySelector){ const f=box.parentNode.querySelector(HL_SPORT.replaces); if(f)f.style.display=HL.cur||hlStays()||(HL_SPORT.ambient&&hlMode()==="full")?"none":"" }   // round 111 (Grokbot: "a dim second field renders under the live one" after a switch to Full match): the full match keeps its own field up between drives, so the drive chart's stays hidden
  if(HL_SPORT.collapseIdle&&!(HL_SPORT.ambient&&hlMode()==="full")&&!hlStays()){ box.style.display=HL.cur?"":"none"; if(!HL.cur)return }   // round 98: the full match keeps the court up between moments
  else if(HL_SPORT.collapseIdle)box.style.display=""
  // round 102: the whole surface above the action bar on a laptop (at 1280x800 the bar hid a quarter of baseball's field,
  // home plate and the batter, and soccer's near touchline): a surface too tall for the room left is drawn narrower, centred
  let W=Math.max(240,Math.round(box.clientWidth||320)); const dpr=Math.min(2,window.devicePixelRatio||1);
  try{ const bar=document.querySelector(".actionbar"), big=box.classList&&box.classList.contains("big"), top=box.getBoundingClientRect().top+(window.scrollY||0), mbH=big?(()=>{ const m=document.getElementById("minibar"); return m&&m.offsetHeight>0?m.offsetHeight:30 })():0, room=(window.innerHeight||0)-(bar?bar.offsetHeight:0)-(big?10+mbH:top)-6;   // round 135: and the score strip that shows once the page has scrolled (it covered the field's top 30 px, its own score bug with it)
    if(room>0&&W*HL_SPORT.aspect>room)W=Math.max(Math.round(W*0.4),Math.floor(room/HL_SPORT.aspect));
    // round 111: the full match's surface as big as the window allows (its own bug carries the score and the clock); the page scrolls to it once a game, and again after each call (the call screen reflows the page: the field sat 34 px under the bar after one)
    if(big&&HL.bigFor!==live&&top>8&&(live.pb||HL.cur)){ HL.bigFor=live; HL.bigY=Math.max(0,top-6-mbH); try{ window.scrollTo(0,HL.bigY) }catch(e){} }
    /* 31 December 2026: the rows above the picture come and go once play starts (the chance before the game, 60 to 83 px on a phone), and the page stayed where it was, half a scoreboard showing at the top. Where the player has not scrolled since, the page keeps the picture where it put it. */
    else if(big&&HL.bigFor===live&&HL.bigY!=null&&(live.pb||HL.cur)&&Math.abs((window.scrollY||0)-HL.bigY)<2&&Math.abs(top-6-mbH-HL.bigY)>8){ HL.bigY=Math.max(0,top-6-mbH); try{ window.scrollTo(0,HL.bigY) }catch(e){} } }catch(e){}
  const H=Math.round(W*HL_SPORT.aspect);
  if(HL.cv.width!==W*dpr||HL.cv.height!==H*dpr){ HL.cv.width=W*dpr; HL.cv.height=H*dpr; HL.cv.style.width=W+"px"; HL.cv.style.height=H+"px"; HL.cv.style.display="block"; HL.cv.style.margin="0 auto" }
  if(!HL.cur)hlDraw(null,0);
  hlAmbient();
}
/* the full match: while no clip plays and the game runs, the sport's idle picture is redrawn every frame (round 68) */
/* round 98: where the pitch stays on the live screen (soccer, hockey) the play between moments runs in every mode, so the
   ice is never empty; a sport that shows its court only for a clip (basketball) keeps it up in the full match alone. The
   pace is the mode's own: only the full match waits longer between stretches. */
function hlAmbOn(){ return !!(HL_SPORT.ambient&&(hlMode()==="full"||((!HL_SPORT.collapseIdle||typeof m3On==="function"&&m3On())&&hlMode()!=="off"))) }
/* the page keeps step with the picture (22 December 2026; Instinct: "the page's score, clock and feed run ahead of the picture").
   The 3D view shows a moment about half a second after it is worked out, so what the page says of it waits in M3.pq until the
   picture gets there; the flat view shows it at once. hlHeld: the score as the drawing being made has it. */
function hlPage(fn){ if(typeof M3!=="undefined"&&M3.rec&&!HL.dry){ (M3.pq||(M3.pq=[])).push([HLK.now/1000,fn]); return } hlPageRun(1e15); fn() }
function hlPageRun(T){ const Q=typeof M3!=="undefined"&&M3.pq; while(Q&&Q.length&&Q[0][0]<=T){ const q=Q.shift(); try{ q[1]() }catch(e){} } }
function hlLate(){ return typeof M3!=="undefined"&&M3.ok&&M3.gl&&typeof m3On==="function"&&m3On()?M3_LAG*1000:0 }
function hlHeld(){ const H=live.hold; return H&&HL.held&&HL.held.H===H&&typeof M3!=="undefined"&&M3.rec?HL.held:H }
/* what is counted from how far the stretch has got (the stats) is counted to where the picture is */
function hlShown(fn){ const P=typeof live!=="undefined"&&live&&live.pb, z=P&&P.frozen==null?Math.min(hlLate(),Math.max(0,mNow()-P.at)):0; if(!z)return fn(); P.at+=z; try{ return fn() }finally{ P.at-=z } }
/* the next picture; a browser that has stopped giving them (the tab behind another, the window covered) gets one from a clock,
   or the match runs on under a picture that stands still */
function hlNext(k,fn){ hlNextOff(k); const go=()=>{ hlNextOff(k); fn() }; HL[k]=requestAnimationFrame(go); HL[k+"T"]=setTimeout(go,900) }
function hlNextOff(k){ if(HL[k])cancelAnimationFrame(HL[k]); if(HL[k+"T"])clearTimeout(HL[k+"T"]); HL[k]=0; HL[k+"T"]=0 }
function hlAmbient(){
  if(HL.amb||!hlAmbOn()||HL.cur)return;
  const loop=()=>{ HL.amb=0; if(HL.cur||!hlAmbOn()||typeof live==="undefined"||!live||live.done||!HL.cv||!HL.cv.isConnected)return;
    hlDraw(null,0); hlNext("amb",loop) };
  hlNext("amb",loop) }
/* will this stretch play clips? Asked before the page is drawn, so it can keep the result back (round 66); the clips
   are kept for hlPlay */
/* ===== Round 148 (engine 48): STAGE THE MOMENTS =====
   All three reviewers put this first. Muse: "the series already knows how to stage one moment (the baseball
   grand slam); it needs to stage three per game, every game."

   WHAT WAS WRONG. Every sport's choreographer picks its clips PER STRETCH and caps them there (hlTrim 3 in
   "key", 5 in "all"). Nothing ever looked at the GAME. So a quiet game staged almost nothing, and the stretch
   that decided it was staged no differently from any other, because no stretch knows it is the important one.

   WHAT THIS DOES. It gives the game a moment budget, three staged stretches, and raises the staging only where
   the game has fallen behind that pace. Nothing here invents a second model of the game: the only number it
   reads is `liveTau`, the fraction of the game still to play, which is how "behind the pace" is worked out.

   A correction worth keeping, because the first version of this header described a mechanism that was not here.
   It said leverage was the swing in the game's own live win chance (`liveChance`). It never was: `hlWP` and
   `hlSwing` were written, described in the notes and in a commit, and then never called by anything. They are
   deleted. The rule below is the whole of it, and it reads the clock and the score, not the win chance.

   THE RULE, and why it is shaped like this:
     - a stretch that CHANGED THE LEAD is lifted when the player's own mode left it empty. That is Muse's "the
       decisive play always shown": online we cannot know which lead change is the last one, but the last one IS
       the decisive play, so covering every one of them covers it without foresight. It is a FLOOR and not an
       override: a stretch the player's mode already staged is left exactly as it was, which is why hockey and
       both footballs show the same clip counts on this build as on the one before it.
     - while the game is behind its pace of three, a stretch the player's mode left EMPTY is lifted, whether or
       not it scored. Uniformly, and that is the point. Lifting it only where a goal had just gone in would make
       the richer staging itself announce the goal, which is exactly the suspense rule in CLAUDE.md ("never
       reveal a goal or whose chance it is before the ball arrives"). Uniform means a 0-0 game gets its three out
       of saves and misses, which is the game that needed them most.
     - otherwise the player's own setting, untouched.

   ADDITIVE ONLY. The richer mode is "all", never "full": in all seven pickers "all" is a superset of "key"
   (it drops the closeness gate and raises the per-stretch trim), and "full" means something else entirely
   (baseball and basketball return [] in "full" because every at-bat or possession plays instead). So no
   stretch can ever be staged with FEWER clips than before, which is what keeps round 147's skip-clip result
   (13 of 13 goals crossed by a skip) true.

   Gated on engine 48 the way football/72_highlights.js:41 gates on 34: a season in progress keeps its own
   engine and a career takes this at its next summer. */
function hlLead(L,d){
  try{
    const D=(L&&L.drives)||[], i=D.indexOf(d); if(i<0)return false;
    const now=liveScore(d); if(!now||now[0]===undefined)return false;
    let pv=null; for(let k=i-1;k>=0;k--){ const s=liveScore(D[k]); if(s&&s[0]!==undefined){ pv=s; break } }
    if(!pv)return now[0]!==now[1];
    const w=(s)=>s[0]>s[1]?1:s[0]<s[1]?-1:0;
    return w(now)!==0&&w(now)!==w(pv);
  }catch(e){ return false } }
/* the moment budget: three a game, paced by how much game is left */
const HL_PER_GAME=3;
function hlBehind(L,d){
  try{
    const n=(L.hlStaged||0), tau=Math.max(0,Math.min(1,liveTau(d)));
    return n < HL_PER_GAME*(1-tau);
  }catch(e){ return false } }
/* THE one place a stretch's clips are chosen, so the live game, the overtime tail, the game page's
   watch and tools/measure/moments.js all ask the same question and share one counter.

   A FLOOR, NOT A CAP, and that is the whole design. Only a stretch the player's own mode left with
   NOTHING is escalated. A game already staging moments is untouched: the first rule I wrote escalated
   any stretch while the game was behind pace, which pushed hockey's median from 14 clips to 18 in
   games that were never short, work the reviewers never asked for. It also makes the suspense rule
   hold by construction rather than by argument: an escalation adds a clip exactly where there was no
   clip, so there is nothing for a player to compare it against and read a goal off.

   Counting here and not in the callers is what stops hlWillPlay and hlPlay counting one stretch
   twice: hlPlay reuses HL.pending. */
function hlClipsFor(L,d,baseMode){
  const base=baseMode||hlMode();
  let c=[]; try{ c=HL_SPORT.clips(L,d,base)||[] }catch(e){ c=[] }
  if(!c.length&&L&&d&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=48
     &&base!=="off"&&base!=="all"&&base!=="full"&&base!=="pb"){
    let want=false; try{ want=hlLead(L,d)||hlBehind(L,d) }catch(e){}
    if(want){ try{ c=HL_SPORT.clips(L,d,"all")||[] }catch(e){ c=[] } }
  }
  /* ONCE PER STRETCH. hlWillPlay asks, stores HL.pending, and hlPlay asks again whenever the pending it
     finds is not this drive's, so six of the seven sports reached here TWICE for the same stretch (soccer 18
     of 18), measured in a real browser by tools/measure/callpath.js. Counting both spends the floor at twice
     the rate and takes the moments back off the quiet games this build exists for. The node harness cannot
     see any of it: hlCan() is false there, so hlWillPlay returns before it ever asks for clips. */
  if(c.length&&L){ if(!L.hlSeen)L.hlSeen=[];
    if(L.hlSeen.indexOf(d)<0){ L.hlSeen.push(d); L.hlStaged=(L.hlStaged||0)+1; L.hlClips=(L.hlClips||0)+c.length } }
  return c; }
function hlWillPlay(L,drive){
  HL.pending=null;
  if(!hlCan()||hlMode()==="off"||!L||L.ff||L.ask||!drive)return false;
  // not the pitch box: the screen before may be a call, with none; the live view drawn next has one (hlPlay checks)
  let clips=hlClipsFor(L,drive);
  if(!clips.length)return false;
  HL.pending={drive:drive,clips:clips}; return true }
/* the clips are over (or skipped): the score, the run of play, the sound and the flash */
function hlRelease(quiet){
  if(typeof live==="undefined"||!live||!live.hold)return; const h=live.hold; live.hold=null;
  if(typeof feelSpell==="function")feelSpell(live,h.h,h.a,HL.sounded,HL.scored); HL.sounded=false; HL.scored=false;   // a clip that made its own sound (round 70) leaves the flash only
  if(!quiet&&typeof render==="function")render() }
/* the clips of the drives the engine adds at the end (overtime, a shoot-out), one after another; ms they take */
function hlPlayTail(L,drives){
  if(!hlCan()||hlMode()==="off"||!L)return 0;
  let clips=[]; drives.forEach(d=>{ clips=clips.concat(hlClipsFor(L,d)) });   // round 148: the tail is overtime and the shoot-out, where the lead changes for the last time
  if(!clips.length)return 0;
  HL.pending={drive:drives[0],clips:clips}; return hlPlay(L,drives[0]) }
/* this stretch's clips; returns how long they take (ms), for the next stretch to wait */
/* round 113 (Ian: "switching speeds goes into effect at the beginning of the next drive"): a speed change takes hold in
   the clip on screen. The clip keeps how far it has got, the rest of it and the clips queued behind it take the new pace,
   and the next stretch waits for what's left (the wait was set when the stretch began) */
function hlDurOf(c){ const k=Math.sqrt(1/Math.max(0.2,hlMult())); return c.rtS&&(c.own||hlMode()==="full")&&typeof fullRT==="function"?Math.round(c.rtS*1000*(hlReelOn()?hlReelShare(c):fullRT())):Math.round(c.base*Math.min(1.6,k)) }
function hlRescale(){ const c=HL.cur; if(!c||!c.dur||c.dur<=1||(c.base==null&&c.rtS==null))return; if(typeof live!=="undefined"&&live&&live.pb)return;   // a played stretch (pbRescale) keeps its own clock
  const t=Math.min(1,(mNow()-HL.t0)/c.dur); if(t>=1)return; const at=c.life?hlLifeT(c,t):t; hlClipDur(c); let t2=at;
  if(c.life){ const n=c.life[c.life.length-1], m=hlClipMs(c,0,at); c.l0=Math.min(c.l0,m); c.dur=Math.max(1,Math.round(n-c.l0)); t2=(m-c.l0)/(n-c.l0) } HL.t0=mNow()-t2*c.dur;   /* the move goes on from the same moment */
  (HL.clips||[]).forEach(hlClipDur);
  const rest=Math.round(mWait((1-t2)*c.dur+(HL.clips||[]).reduce((a,x)=>a+x.dur+250,0)+250));
  if(typeof live!=="undefined"&&live&&live.timer&&!live.paused&&!live.done&&!live.pb&&!live.ask){ clearTimeout(live.timer); live.timer=setTimeout(liveTick,Math.max(typeof liveGap==="function"?liveGap():0,rest)) } }
function hlPlay(L,drive){
  if(!hlCan()||hlMode()==="off"||!L||L.ff||L.ask||!drive)return 0;
  const box=document.getElementById&&document.getElementById("hlpitch"); if(!box)return 0;
  let clips=[]; if(HL.pending&&HL.pending.drive===drive)clips=HL.pending.clips; else clips=hlClipsFor(L,drive);
  HL.pending=null;
  if(!clips.length)return 0;
  box.style.display=""; HL.cur={dur:1}; hlMount();
  clips.forEach(hlClipDur);   // slower watching, longer clips (never longer than half again); a clip that knows its real seconds runs them on the full match's pace   // round 111: a clip that knows its real seconds (football's drives) runs them on the full match's pace
  HL.clips=clips.slice(1); hlStart(clips[0]);
  return mWait(clips.reduce((t,c)=>t+c.dur+250,0));
}
/* round 73: which goal of the game this is for its scorer (Instinct: "He had a hat-trick and the game said nothing");
   name(x) names a goal's scorer as the run of play does. The third is a hat-trick on the banner. */
function hlGoalNo(L,e,name){ const n=name(e); if(!n)return 1; let k=0;
  for(const d of (L&&L.drives)||[])for(const x of d.ev||[]){ if(x.k==="goal"&&x.side===e.side&&name(x)===n)k++; if(x===e||x.k===e.k&&x.side===e.side&&x.m!=null&&x.m===e.m&&x.u===e.u)return k } return k+1 }   /* a full match draws copies of its goals (soccer pbClips): by sameness alone none was ever found, and a second goal was called a hat-trick (28 December 2026) */
function hlGoalWord(k,nm){ return k===3?`HAT-TRICK! ${nm}`:k===4?`FOUR GOALS! ${nm}`:k>4?`${k} GOALS! ${nm}`:`GOAL! ${nm}` }
/* ---- round 73: Rewatch plays the clips on the pitch (Instinct: "Rewatch is text only ... the pitch is the best thing
   in the game"). The rewatch reads the run of play row by row; a drive's clips play as its first row comes up, and the
   row waits for them, as the live game's stretch does. Which rows are whose: the script of the first k drives is the
   first rows of the whole script, so the rows drive k adds are where that prefix grows. A sport whose rows don't
   build that way gets no clips, and the text rewatch is as it was. */
function hlWatchPlan(w){
  const g=w&&w.g, drives=g&&g.drives;
  if(!hlCan()||hlMode()==="off"||!drives||!drives.length||typeof driveScript!=="function")return null;
  const full=w.script.map(r=>JSON.stringify(r)), end=[];
  try{ for(let k=1;k<=drives.length;k++){ const s=driveScript(g,drives.slice(0,k)); let n=0; while(n<s.length&&n<full.length&&JSON.stringify(s[n])===full[n])n++; end.push(n) } }catch(e){ return null }
  for(let k=1;k<end.length;k++)if(end[k]<end[k-1])return null;
  if(end[end.length-1]!==full.length)return null;
  return {end:end, next:0} }
/* the row r is about to show: the clips of every drive up to the one it belongs to, not yet played; ms they take */
function hlWatchAt(r){
  if(typeof watch==="undefined"||!watch||!watch.hl||hlMode()==="off")return 0;
  /* round 148: the watch carries the budget's counter (P.staged), because this L is rebuilt on every row:
     left on L it would reset each time, the budget would read "behind" for ever, and a rewatch would stage
     more moments than the live game did. One rule, one count, both ways round. */
  const P=watch.hl, g=watch.g, L={g:g, drives:g.drives, pre:watch.pre, pre0:watch.pre0, hlStaged:P.staged||0, hlClips:P.clipped||0, hlSeen:P.seen||(P.seen=[])};
  let own=P.end.findIndex(e=>e>r); if(own<0)own=P.end.length-1;
  // a drive that adds no rows of its own goes with the one before it (round 75: a last inning with no new row, the home
  // side not batting in the ninth, never played its clips)
  while(own+1<P.end.length&&P.end[own+1]===P.end[own])own++;
  if(P.next>own)return 0;
  let clips=[]; for(let k=P.next;k<=own;k++){ clips=clips.concat(hlClipsFor(L,g.drives[k])) }
  P.staged=L.hlStaged; P.clipped=L.hlClips;
  const d=g.drives[P.next]; P.next=own+1;
  if(!clips.length)return 0;
  HL.pending={drive:d,clips:clips}; return hlPlay(L,d) }
/* round 72: one clock (Instinct: the clip said 74' while the header said 70'). While a clip plays, the header shows the
   clip's own time, as the held score moves on with its goals (round 70); each sport says it in the header's words */
function hlHeadClock(c){ try{ return c&&HL_SPORT.headClock?HL_SPORT.headClock(c)||null:null }catch(e){ return null } }
function hlStart(c){ if(c&&typeof c.onStart==="function"){ try{ c.onStart() }catch(e){} }   // round 101: a clip that marks what the screen showed (football's full match)
  { const k=hlHeadClock(c); if(k&&typeof live!=="undefined"&&live&&live.hold&&live.hold.clock!==k){ const first=!live.hold.clock; live.hold.clock=k;
    // round 107: a sport that can set its header in place does, the first clip too (football's header was a drive behind: Muse)
    if(HL_SPORT.headLive){ try{ const e=document.querySelector(".wlabel"); if(e)HL_SPORT.headLive(e,k) }catch(x){} }
    else if(!first&&typeof render==="function")render() } }
  // round 107: the line under the field follows the clip (HL_SPORT.footText: football's drive on the field)
  try{ const ft=HL_SPORT.footText&&HL_SPORT.footText(c); if(ft){ HL.foot=ft; const on=typeof live!=="undefined"&&live&&!live.done; HL.footG=on?live.g:typeof watch!=="undefined"&&watch?watch.g:null; HL.footN=on?live.drives.length:0; const e=document.querySelector(".fpos"); if(e&&e.textContent!==ft)e.textContent=ft } }catch(e){}
  // ...and the header's clock, when the sport sets it in place, with no held score too (your own drive's lead-up)
  if(HL_SPORT.headLive&&typeof live!=="undefined"&&live&&!live.done&&!(live.hold)){ const k=hlHeadClock(c); if(k){ try{ const e=document.querySelector(".wlabel"); if(e)HL_SPORT.headLive(e,k) }catch(x){} } }
  // the rewatch's header follows the clip's time too (round 73)
  if(typeof watch!=="undefined"&&watch&&watch.hl&&(typeof live==="undefined"||!live||live.done)){ const k=hlHeadClock(c); if(watch.hlClock!==k){ watch.hlClock=k; HL.cur=c; if(typeof render==="function")render() } }
  HL.cur=c; if(HL.leg){ HL.leg.innerHTML=c.legend?hlLegendHTML(c.legend):""; hlLegShow(c) } HL.t0=mNow(); hlNext("raf",hlFrame) }
/* a score worth seeing twice: a goal, a touchdown, a home run, a dunk (not a shoot-out's) */
function hlBig(c){ return !!c&&!c.so&&(c.kind==="goal"||c.kind==="td"||c.hr===true||(HL_SPORT.m3==="basketball"&&!!c.made&&(!!c.last||(typeof M3!=="undefined"&&M3.evs.some(e=>e.dunk&&e.kind==="rel"))))) }
/* and the near things television shows again (23 December: soccer replayed its four goals and none of forty other chances): off the post, off the line, the big
   save, one on one with the keeper; in hockey one good save in three. Once, from one camera, and never within thirty seconds of the last (M3.nrT) */
function hlNear(c){ if(!c||c.so||typeof M3==="undefined"||!M3.rec||(c.kind!=="miss"&&c.kind!=="save"))return false; if(c._nr==null){ const k=HL_SPORT.m3, x=c.text||"", y=k==="soccer"?/the post|on the line|to deny|tips over|saves well|keeper to beat/.test(x)||!M3.oldNr&&/^(wide|over)$/.test(c.how||"")&&c.plan!=="distance"&&(strHash("nw|"+(c.nm||"")+"|"+(c.f||0))>>>0)%2===0 /* and the ones that only just miss (31 December 2026) */:k==="hockey"&&c.kind==="save"&&(strHash("nr|"+(c.nm||"")+"|"+(c.f||0))>>>0)%3===0;
    /* and a free kick at goal, or a penalty kept out: always (31 December 2026, Ian: "For free kicks that are shots it would be good to be able to show a replay because that's a big chance") */
    const fk=k==="soccer"&&!M3.oldNr&&(c.plan==="fk"&&c.how!=="wall"||c.plan==="pen"); c._nr=fk||y&&HLK.now/1000-(M3.nrT==null?-99:M3.nrT)>30?1:0 } return !!c._nr }
/* a clip under a pause: its clock stands still (round 174). What is left of this one and those behind it, in ms */
function hlStopped(){ return typeof live!=="undefined"&&!!live&&!live.done&&!!live.paused&&!!live.hlStop&&!!HL.cur }
function hlRest(){ const c=HL.cur; return mWait((c?Math.max(0,c.dur-(mNow()-HL.t0)):0)+(HL.clips||[]).reduce((a,x)=>a+x.dur+250,0)+250) }
function hlFrame(){
  const c=HL.cur; if(!c)return; { const n=mNow(), z=hlStopped(); if(z&&HL.stopAt)HL.t0+=n-HL.stopAt; HL.stopAt=z?n:0 } const t0=Math.min(1,(mNow()-HL.t0)/c.dur), t=c.life?hlLifeT(c,t0):t0;
  const RH=typeof M3!=="undefined"&&M3.rp;   /* the match is held (a replay, a stop): nothing is let go until it runs again */
  // the score on the page changes as the ball goes in, in the last clip of the stretch (round 67: Ian, "see the score
  // change as you cross the touchdown line"); earlier clips' goals show in the clip's own score bug
  // round 70: with clips still to come, a goal moves the held score on by one (c.after), so it ticks up as they go in
  const rv0=c.reveal!=null?c.reveal:HL_SPORT.reveal, z0=hlLate(), rv=rv0==null||!z0||t0>=0.985?rv0:(c.life?hlLifeT(c,Math.max(0,t0-z0/c.dur)):t0-z0/c.dur)>=rv0?rv0:2;   /* in 3D, when the picture gets there */
  // round 72: a clip that has shown a score says so, and the full-screen flash after it stays away: it covered the rows
  // just as they changed, a second "GOAL!" over the one the clip had shown (Instinct: "harder to read")
  if(rv!=null&&t>=rv&&(c.after||c.scores))HL.scored=true;
  if(!RH&&rv!=null&&t>=rv&&typeof live!=="undefined"&&live&&live.hold){
    if(!HL.clips.length&&!live.finishing){ if(c.after&&!c._ticked&&HL_SPORT.sound){ c._ticked=1; try{ if(HL_SPORT.sound(c))HL.sounded=true }catch(e){} } hlRelease() }
    else if(c.after&&!c._ticked){ c._ticked=1; live.hold.h=c.after[0]; live.hold.a=c.after[1]; if(HL_SPORT.sound){ try{ if(HL_SPORT.sound(c))HL.sounded=true }catch(e){} } if(typeof render==="function")render() } }
  /* the picture is drawn after the page has let the score go, so both change on the same frame: drawn before it, the picture's own score was a frame behind the page's, which on a slow
     machine is a second or more (Instinct, 27 December 2026: "the card said 3, the picture said 0-0 and field goal try") */
  if(HL.cur!==c)return;
  hlDraw(c,t); if(typeof m3Cue==="function"&&(hlBig(c)||hlNear(c)))m3Cue(c,t>=(c.reveal!=null?c.reveal:HL_SPORT.reveal),t>=0.965);
  if(t<1||(typeof M3!=="undefined"&&M3.rp&&M3.rp.c===c)){ hlNext("raf",hlFrame); return }   // a replay cued on the very last frame (a slow phone) still plays
  // a beat on the last frame, then the next clip
  // (in 3D the picture runs on through it: it stood still for a quarter of a second between every two plays, with a wipe stopped half way across)
  if(typeof m3On==="function"&&m3On()){ const on=()=>{ if(HL.cur!==c)return; hlDraw(c,1); hlNext("raf",on) }; hlNext("raf",on) }
  setTimeout(()=>{ if(HL.cur!==c)return; const n=HL.clips.shift(); if(n)hlStart(n); else { HL.cur=null; hlDraw(null,0); hlMount(); hlRelease() } },mWait(250));
}
function hlSkip(){
  if(!HL.cur)return; HL.cur=null; HL.clips=[]; hlNextOff("raf"); hlDraw(null,0); hlMount(); hlRelease();
  // the next stretch was waiting for the clips: it comes now
  if(typeof live!=="undefined"&&live&&!live.done&&!live.paused&&!live.ask&&live.timer){ clearTimeout(live.timer); live.timer=setTimeout(liveTick,Math.min(400,liveGap())) }
  // a rewatch waiting on them goes on (round 73)
  if(typeof watch!=="undefined"&&watch&&watch.hlWait&&watch.timer){ clearTimeout(watch.timer); watch.timer=setTimeout(()=>{ watch.hlWait=false; watch.i++; tickWatch() },300) }
}
function hlDraw(c,t){
  const cv=HL.cv, x=HL.x; if(!cv||!x)return; if(typeof M3!=="undefined"&&M3.ask&&!cv.isConnected)return; if(typeof AWY!=="undefined"&&!AWY.on){ shwBar(); if(!c&&M3.op&&M3.op.P&&m3On()&&awyDraw())return } const dpr=cv.width/(parseFloat(cv.style.width)||cv.width);
  x.setTransform(dpr,0,0,dpr,0,0); const W=cv.width/dpr, H=cv.height/dpr;
  HLK.t=t; if(!(typeof live!=="undefined"&&live&&(live.pb&&live.pb.frozen!=null||hlStopped())&&HLK.now))HLK.now=mNow();   // round 103: a full match paused mid-stretch holds still (the ring round the man on the ball stops pulsing too); stepping plays on
  if(typeof M3!=="undefined"&&M3.errC!==undefined&&(M3.errC!==(HL.cur||null)||!M3.errC&&Date.now()-(M3.errT||0)>4000)&&M3.errN<=5&&M3.gl&&!M3.gl.isContextLost()){ M3.errC=undefined; M3.ok=true; M3.err=null; M3.camS=null; hlViewSw() }   /* one clip that would not draw does not cost him the 3D picture for the rest of the game: the next one tries again; a full match, which has no clips, tries again after four seconds */
  /* drawn by the processor, a picture holds the page up for as long as it takes: the buttons get a turn after each one (24 December 2026, Muse: clicks timed out) */
  const sf=typeof m3On==="function"&&M3.soft&&M3.gl, s0=sf?performance.now():0; if(sf&&s0<(M3.nx||0)&&s0>(M3.nx||0)-400)return; const rest=()=>{ if(sf){ const n=performance.now(); M3.nx=n+Math.max(6,Math.min(300,(n-s0)*0.6)); M3.sc=M3.sc==null?n-s0:M3.sc+(Math.min(600,n-s0)-M3.sc)*0.1; if(n-(M3.sa||(M3.sa=n))>3000){ M3.sa=n; const w=M3.sw||600; M3.sw=M3.sc>95?Math.max(400,Math.round(w*0.82)):M3.sc<48?Math.min(1000,Math.round(w*1.18)):w } } };   /* as sharp as this processor can keep up with */
  if(typeof m3On==="function"&&m3On()){ if(typeof reelSee==="function")reelSee(); try{ m3Hold(); m3Frame(x,W,H,dpr,q=>{ if(c){ HL_SPORT.frame(q,W,H,c,t); if(AWY.on)awyHud() } else if(M3.op&&m3OpOn()){ m3OpDraw(q,W,H); return } else HL_SPORT.idle(q,W,H); m3Between(W,H) },c||(M3.op?"open":"live")); rest(); return }catch(e){ if(typeof AWY!=="undefined"&&AWY.on){ AWY.err=String(e&&e.stack||e); AWY.on.fail=1; M3.rec=false; return } /* a play from another match that would not draw: on to the next part, and yours keeps its picture */ M3.err=String(e&&e.stack||e); M3.errs=(M3.errs||[]).concat(M3.err).slice(-6); M3.ok=false; M3.rec=false; M3.errC=HL.cur||null; M3.errT=Date.now(); M3.errN=(M3.errN||0)+1; hlViewSw() } }
  try{ hlPitch(x,W,H,dpr);
    /* round 154: the weather. The tint sits between the surface and the players, so a side is drawn ON the
       wet pitch rather than under the rain; the falling goes over everything at the end, because rain between
       the camera and the pitch is what reads as rain. Both are no-ops indoors and before engine 54. This is
       the one place every sport draws its surface, so all four outdoor games are covered here. */
    if(typeof wxPaintTint==="function")wxPaintTint(x,W,H);
    if(c)HL_SPORT.frame(x,W,H,c,t); else HL_SPORT.idle(x,W,H); hlFinish(x,W,H);
    if(typeof wxPaintFall==="function")wxPaintFall(x,W,H,(HL.wxT=(HL.wxT||0)+0.033)) }catch(e){}
}
/* ---- round 101: the full match as events in time (soccer, hockey) ----
   Their engines play a stretch of minutes at once, with its goals and chances at their own minutes and the home side's
   share of the play (d.mom). The full match plays the stretch on a running clock: the play between moments, then each
   goal or chance as its clip at the minute it came, the clock stopped while it plays, the score moving as it goes in.
   HL_SPORT.evPB gives the sport's clock (t0, span, clock) and the between-moments length (ms). */
/* round 111 (Ian: "At slow full match the match should basically take as long as it would take to watch the match in
   real time - for example, 90 minutes for a soccer game"; "Normal should feel like typical viewing pace"): a sport that
   plays at real speeds (evPB.rt) runs the play between moments as a share of real time: Slow 1, Normal 1/2, Fast 1/4,
   Very fast 1/10 (soccer measured 19 wall seconds a game minute on Slow, 14 on Normal). The moments keep their length. */
const FULL_RT={slow:1,normal:0.5,fast:0.25,rapid:0.1};
/* 23 December 2026 (Ian, on Normal: "the game often cuts to a new scene instead of playing continuously even on full game mode", "I don't see inbound passes or
   people dribbling down", "I don't think that all the fouls are shown even though I'm watching a full game"): in 3D Normal ran at life speed and left out half the
   game to keep to half its length. Where a sport says so (HL_SPORT.whole) Normal in 3D is the whole of it, nothing cut; Fast is half, Very fast the best of it. */
const FULL_W={slow:1,normal:1,fast:1,rapid:1};
/* ---- round 183: one clock for the match (Ian, 27 December 2026: "I switched to very fast in several sports and it didn't seem to change the speed of the 3D footage"; "Sometimes the
   scene randomly cuts rather than playing continuously") ----
   Fast and Very fast in 3D left play out and ran the rest at life speed: 27 game seconds in half a minute on Normal, 29 on Fast. Now they show what Normal shows, all of it, and the
   clock itself runs faster: mNow() is the time of day until a match in 3D is on Fast or Very fast, and then it goes at MATCH_X. The picture, the score, the panels and the calls all
   read this one clock, so none gets ahead of another; a wait in match time becomes a wait in real time through mWait(). Pictures you hold yourself (stop and look round), the line-ups,
   the breaks and the huddles run at life speed. */
const MATCH_X={slow:1,normal:1,fast:2,rapid:4}, MCK={w:0,v:0,r:1,in:0};
function m3Ff(){ return typeof m3On==="function"&&hlMode()==="full"&&(typeof live!=="undefined"&&!!live&&!live.done||typeof watch!=="undefined"&&!!watch&&!!watch.hl)&&!!m3On() }
function mRate(){ const x=MATCH_X[(typeof S!=="undefined"&&S&&S.watchSpeed)||"normal"]||1; if(x===1||MCK.in)return MCK.in?MCK.r:1; MCK.in=1; try{ return !m3Ff()||M3.op||M3.ask||M3.rp&&(M3.rp.man||M3.rp.show)||typeof live!=="undefined"&&live&&live.ask?1:x }catch(e){ return 1 }finally{ MCK.in=0 } }
function mNow(){ const w=Date.now(); if(!MCK.w){ MCK.w=w; MCK.v=w } MCK.v+=(w-MCK.w)*MCK.r; MCK.w=w; MCK.r=mRate(); return MCK.v }
function mWait(ms){ return ms/mRate() }
/* a stoppage that began with the very first picture of a stretch (the draw inside render) holds the clock before the timer for the stretch is set: what is left of it is waited for too, or the next call came up in the middle of it (1 January 2027) */
function hlStopLeft(){ const R=typeof M3!=="undefined"&&M3.rp; return R&&R.stop?Math.max(0,R.ms-R.el):0 }
/* what of the match is shown at this speed: in 3D Fast and Very fast show what Normal does */
function hlSpd(){ const k=(typeof S!=="undefined"&&S&&S.watchSpeed)||"normal"; return (k==="fast"||k==="rapid")&&hlMode()==="full"&&typeof m3On==="function"&&m3On()?"normal":k }
function hlMult(){ const m=typeof speedMult==="function"?speedMult():1; return hlSpd()==="normal"?Math.min(m,0.52):m }
function fullRT(){ const k=hlSpd(); if(typeof HL_SPORT!=="undefined"&&HL_SPORT&&HL_SPORT.whole&&typeof m3On==="function"&&hlMode()==="full"&&m3On())return FULL_W[k]||1; return FULL_RT[k]||0.5 }
function hlEvAmb(d){ const E=HL_SPORT.evPB, sp=hlMult(); return E.rt?E.span(d)*60000*fullRT():E.ms(d)/Math.pow(Math.max(0.25,sp),0.75) }
/* ---- the 3D full match at real speed, cut like a broadcast ----
   Normal ran the game at twice life, Very fast at ten times, and a fifth to a quarter of all running was faster than any
   man has run (docs/AUDIT-3D-2026-12-22.md). In 3D the men move at real speed at every setting; the length a setting gives
   is kept by leaving quiet play out, with a cut. Each sport lists the stretches worth watching, [{a,b,w}] in game seconds
   and how much each matters; hlReel fills the time there is with the best of them (o.adj: a liking for play that follows
   on, so there are fewer cuts) and gives what is left to their lead-ins. The flat view and Slow are as they were. */
function hlReelOn(){ return hlMode()==="full"&&fullRT()<0.99&&typeof m3On==="function"&&!!m3On() }
/* how much of a clip in real seconds the 3D view shows. On Normal never less than what it says it needs (c.needS: football, every snap from the set to the whistle). 24 December 2026, from a film: first and ten, an
   incompletion, and the next picture was third and ten */
function hlReelShare(c){ const n=c.needS>0&&hlSpd()==="normal"?(c.needS+0.05)/c.rtS:0; return Math.min(1,Math.max(fullRT()*1.25,n)) }
function hlReel(B,a0,a1,bud,o){ const S=a1-a0, gap=(o&&o.gap)||3, adj=(o&&o.adj)||0; if(!(bud<S-0.05))return [[a0,a1]];
  const len=W=>W.reduce((t,q)=>t+q[1]-q[0],0), put=(W,q)=>{ const z=W.concat([[q[0],q[1]]]).sort((x,y)=>x[0]-y[0]), R=[z[0].slice()]; for(let k=1;k<z.length;k++){ const l=R[R.length-1]; if(z[k][0]-l[1]<gap)l[1]=Math.max(l[1],z[k][1]); else R.push(z[k].slice()) } return R };
  const least=Math.min(bud,(o&&o.least)||3);   // no shot shorter than this
  let W=[], C=B.filter(q=>q.b>a0+0.02&&q.a<a1-0.02).map(q=>{ const e=Math.min(a1,q.b); return [Math.max(a0,Math.min(q.a,e-least)),a1-e<0.3?a1:e,q.w] });
  while(C.length){ let bi=0, bv=-1e9; C.forEach((q,i)=>{ const v=q[2]+(adj&&W.some(z=>q[0]-z[1]<gap&&z[0]-q[1]<gap)?adj:0); if(v>bv){ bv=v; bi=i } }); const q=C.splice(bi,1)[0], n=put(W,q); if(len(n)<=bud)W=n; else if(!W.length)W=[[Math.max(q[0],q[1]-bud),q[1]]] }
  if(!W.length)W=[[a1-bud,a1]];
  for(let it=0;it<40;it++){ let L=bud-len(W), mv=0; if(L<0.02)break; const e=L/W.length;
    for(let i=0;i<W.length&&L>0.001;i++){ const room=W[i][0]-(i?W[i-1][1]:a0); if(room<=0)continue; let x=Math.min(e,L,room); if(i&&room-x<gap)x=room<=L?room:Math.max(0,Math.min(x,room-gap)); W[i][0]-=x; L-=x; mv+=x }
    W=W.reduce((R,q)=>{ const l=R[R.length-1]; if(l&&q[0]-l[1]<1e-6)l[1]=q[1]; else R.push(q); return R },[]);
    if(mv<0.01){ const z=W[W.length-1]; z[1]=Math.min(a1,z[1]+L); break } }
  return W }
/* the game second at share x of the reel, and which stretch it is in */
function hlReelAt(W,x){ let s=Math.max(0,Math.min(1,x))*W.reduce((t,q)=>t+q[1]-q[0],0); for(let i=0;i<W.length;i++){ const n=W[i][1]-W[i][0]; if(s<=n||i===W.length-1)return [W[i][0]+Math.min(n,s),i]; s-=n } return [0,0] }
/* a new stretch: the picture cuts (m3Frame), and the men's speed limits start afresh (each sport compares hlRk) */
function hlReelCut(key,i,jump){ if(!jump)return; HL.rk=key+"|"+i; if(typeof m3Hint==="function")m3Hint({reel:HL.rk}) }
function hlRk(){ return HL.rk||"" }
/* a game's length in seconds as it is being shown: real seconds in the 3D, the setting's share of them in the flat view */
function hlEvSec(d){ return hlReelOn()?HL_SPORT.evPB.span(d)*60:hlEvAmb(d)/1000 }
function hlEvReel(L,d,q){ const E=HL_SPORT.evPB; if(!E.rt||!E.beats||!hlReelOn())return null; const r=fullRT(); if(q.reel&&q.reel.r===r)return q.reel;
  const n=E.span(d)*60, a=q.f0*n, b=q.f1*n; let B=[]; try{ B=E.beats(L,d,q)||[] }catch(e){} return q.reel={r,a,W:hlReel(B,a,b,Math.min((b-a)*r,q.ms/1000),{gap:3,adj:HL_SPORT.whole?1.6:0.45,least:B.least})} }
/* the view changed in the middle of a stretch: the two run on different clocks, so the picture stays at the same moment of the game */
function hlViewKeep(go){ const P=typeof live!=="undefined"&&live&&live.pb, at=HL_SPORT&&HL_SPORT.gameAt; if(!P||!P.d||!at||live.done){ go(); return }
  const el=()=>P.frozen!=null?P.frozen:mNow()-P.at; let g0=null; try{ g0=at(el()) }catch(e){} const r0=fullRT(); go(); if(fullRT()!==r0&&typeof pbRescale==="function")pbRescale(); if(g0==null)return;
  try{ let a=0, b=P.ms; for(let i=0;i<40;i++){ const m=(a+b)/2; if(at(m)<g0)a=m; else b=m } b=Math.min(P.ms,b+2);   /* past the cut, never a hair before it: that showed a frame from up to a minute back */
    if(P.frozen!=null)P.frozen=b; else { P.at=mNow()-b; if(live.timer&&!live.paused){ clearTimeout(live.timer); live.timer=setTimeout(liveTick,mWait(Math.max(0,pbEnd(P)-b)+hlLate())) } } }catch(e){} }
function hlEvAt(el){ const d=live.pb.d, P=hlEvPlan(live,d); let i=P.seg.findIndex(q=>el<q.at+q.ms+(q.k==="clip"?250:0)); if(i<0)i=P.seg.length-1; const q=P.seg[i], t=Math.max(0,Math.min(1,(el-q.at)/Math.max(1,q.ms)));
  if(q.k==="clip")return i*2+1+t*0.9; const R=hlEvReel(live,d,q), n=HL_SPORT.evPB.span(d)*60, f=R?hlReelAt(R.W,t)[0]/n:q.f0+(q.f1-q.f0)*t; return i*2+(q.f1>q.f0?(f-q.f0)/(q.f1-q.f0):t)*0.99 }
/* a clip at life speed (the 3D view): its move is timed by the ground the men and the ball have to cover, so nobody has to
   run faster than a man can to be in the picture. T: the ms at each of N+1 even steps through the clip */
function hlLife(c){ const G=HL_SPORT.clipLife; if(!G||c.so&&!c.sk||c.rtS!=null||typeof m3On!=="function"||!m3On())return null; if(G.arc){ try{ return G.arc(c) }catch(e){ return null } } const N=G.rec?48:60, F=[], D=[], base=c.dur/N; if(G.join)c.join=G.join;
  try{ for(let i=0;i<=N;i++)F.push(G.rec?hlLifeRec(c,i/N):HL_SPORT.frame(null,1,1,c,i/N)) }catch(e){ return null } if(!F[0]||!F[0].att)return null;
  for(let i=0;i<N;i++){ const a=F[i], b=F[i+1], v=[]; ["att","def"].forEach(k=>a[k]&&(Array.isArray(a[k])?a[k].map((p,j)=>[p,b[k][j]]):Object.keys(a[k]).map(j=>[a[k][j],b[k][j]])).forEach(([p,q])=>{ if(p&&q)v.push(Math.hypot((q[0]-p[0])*G.L,(q[1]-p[1])*G.W)) })); v.sort((x,y)=>y-x);
    D.push(Math.max(base,G.least?G.least(c,i/N,1/N):0,(v[2]||0)/G.v*1000,Math.min(v[0]||0,(v[2]||0)*1.6)/(G.v*1.25)*1000,a.b&&b.b?Math.hypot((b.b[0]-a.b[0])*G.L,(b.b[1]-a.b[1])*G.W)/G.b*1000:0)) }
  const T=[0]; D.forEach((q,i)=>{ let s=0, n=0; for(let k=-2;k<=2;k++){ const z=D[i+k]; if(z!=null){ s+=z*(3-Math.abs(k)); n+=3-Math.abs(k) } } T.push(T[i]+Math.max(q,s/n)) });
  /* soccer: the shot is struck at 0.7 of the clip and there at 0.85, at its own pace; the men carry on at theirs (lifeM) */
  c.lifeM=null; const Z=G.shot?G.shot(c):null; if(Z&&N===60){ c.lifeM=T; const U=T.slice(0,43); for(let i=43;i<=N;i++)U.push(U[i-1]+(i<=51?Z.fl/9:Z.tail/9)); return U } return T }
/* the same question put to a sport that only draws: one frame into the 3D view's recorder, nothing shown */
function hlLifeRec(c,t){ const W=1000, H=1000*(HL_SPORT.aspect||0.5), x=HL.nul||(HL.nul=document.createElement("canvas").getContext("2d")), K=["men","ball","hud","hint","bug","rec"], old=K.map(k=>M3[k]); M3.men=[]; M3.ball=null; M3.hud=[]; M3.hint={}; M3.bug=0; M3.rec=true; HL.dry=1;
  try{ HL_SPORT.frame(x,W,H,c,t); const att={}, n={}; M3.men.forEach(q=>{ const b=q.kit.fill+"|"+(q.o&&q.o.num!=null?q.o.num:"i"), k=n[b]=(n[b]||0)+1; att[b+"#"+k]=[q.px/W,q.py/H] }); return {att,b:M3.ball?[M3.ball.px/W,M3.ball.py/H]:null} } finally{ HL.dry=0; K.forEach((k,i)=>{ M3[k]=old[i] }) } }
/* the highlights at a fast speed cut to the end of the move and play that at life speed: the last eight seconds on Fast, five on Very fast */
const hlKickOf=c=>HL_SPORT.clipLife&&HL_SPORT.clipLife.shot?HL_SPORT.clipLife.shot(c):null;   /* a kick in a shoot-out starts with the man at the ball */
function hlClipDur(c){ c.dur=hlDurOf(c); c.life=null; c.join=0; c.l0=0; const z=hlLife(c), sp=speedMult(); if(z){ const n=z[z.length-1]; c.life=z; c.l0=hlMode()!=="full"&&sp>0.9?Math.max(0,n-(sp>1.5?5000:8000)):0; if(c.sk&&hlKickOf(c))c.l0=Math.max(0,n-hlKickOf(c).fl-hlKickOf(c).tail-(sp>1.5?1600:4200)); c.dur=Math.round(n-c.l0); if(c.l0>0)c.join=0 } return c.dur }
function hlLifeT(c,u){ const T=c.life, n=T.length-1, a=c.l0||0, m=a+Math.max(0,Math.min(1,u))*(T[n]-a); let i=1; while(i<n&&T[i]<m)i++; return (i-1+(m-T[i-1])/Math.max(1e-6,T[i]-T[i-1]))/n }
/* the ms between two moments of a clip */
function hlClipMs(c,a,b){ if(!c.life)return (b-a)*c.dur; const T=c.life, n=T.length-1, at=t=>{ const z=Math.max(0,Math.min(1,t))*n, i=Math.min(n-1,Math.floor(z)); return T[i]+(T[i+1]-T[i])*(z-i) }; return at(b)-at(a) }
function hlEvPlan(L,d){ if(d._ev)return d._ev; HL_CUR_L=L; const S=HL_SPORT.evPB; let clips=[]; try{ clips=HL_SPORT.clips(L,d,S.mode||"all")||[] }catch(e){}
  const sp=hlMult(), k=Math.sqrt(1/Math.max(0.2,sp)), t0=S.t0(d), span=S.span(d); let more=0;
  clips.forEach(c=>{ c.dur=Math.round(c.base*Math.min(1.6,k)); const m=c.e&&c.e.m; c.f=c.e&&c.e.pk?0.004:m!=null&&!(c.e&&c.e.so)?Math.max(0.03,Math.min(0.97,((S.when?S.when(c):m-0.5)-t0)/span)):0.9; c.life=null; c.join=0; c.l0=0; const z=hlLife(c); if(z){ const n=z[z.length-1]; c.l0=fullRT()<0.15?Math.max(0,n-7000):0; more+=n-c.l0-c.dur; c.life=z; c.dur=Math.round(n-c.l0) } });   // very fast: the picture cuts to the last seven seconds of the move
  clips.sort((a,b)=>a.f-b.f);
  for(let i=1;i<clips.length;i++)if(clips[i].f<clips[i-1].f+0.04)clips[i].f=Math.min(0.985,clips[i-1].f+0.04);   // round 103: two in one minute, a moment apart (no play squeezed to nothing between them)
  const amb0=hlEvAmb(d), amb=more>0?Math.max(amb0*0.4,amb0-more):amb0, seg=[];   // what the clips take at life speed comes out of the quiet play: the match is as long as it was
   let pf=0, at=0;
  clips.forEach(c=>{ const a=Math.max(0,(c.f-pf)*amb); seg.push({k:"amb",f0:pf,f1:c.f,at:at,ms:a}); at+=a; seg.push({k:"clip",c:c,at:at,ms:c.dur,f:c.f}); at+=c.dur+250; pf=c.f });
  const a=(1-pf)*amb; seg.push({k:"amb",f0:pf,f1:1,at:at,ms:a}); at+=a;
  return d._ev={seg:seg,tot:at,clips:clips} }
/* the shots the full match showed (not the goals: those are credited by name already): [side 0/1, "s", roster slot] */
function hlEvNames(L,d){ if(!d||!d._ev)return null; const g=L.g, out=[];
  // round 103: a goal shows who passed to the scorer (soccer: the move's last pass; [side, "a", roster slot or -1, minute])
  d._ev.clips.forEach(c=>{ if(c.kind!=="goal"||!c.idxA||!c.tm||!c.rec)return; const n=c.rec.length, p=c.plan!=="pen"&&c.plan!=="fk"&&n>=2?c.rec[n-2]:-1, i=p>=0?c.idxA[p]:-1;
    out.push([c.tm===g.home?0:1,"a",i>=0?i:-1,c.m]) });
  d._ev.clips.forEach(c=>{ if(c.kind==="goal"||c.kind==="red"||!c.who||!c.tm)return; const tm=c.tm, R=(SEA.roster&&SEA.roster[tm])||[];   // c.tm: the side that shot
    const i=R.findIndex(p=>p&&p.n===c.who); if(i>=0)out.push([tm===g.home?0:1,"s",i]) });
  return out }
function hlEvPlayback(L,d){ if(!HL_SPORT.evPB||!d||d.seg==null||typeof d.seg!=="number"||d.so||(HL_SPORT.evPB.skip&&HL_SPORT.evPB.skip(d)))return 0; return Math.round(hlEvPlan(L,d).tot) }
/* the clock runs through a chance: it stood for as long as the chance took to draw and then went on. What the chance takes is spread over the play before it, so it comes to the second of the shot as the shot gets there (1 January 2027). f: how far through the stretch; c, ms: in a chance, and how far into it. Gives the f the clock shows */
function hlRunF(d,f,c,ms,q0){ const S=HL_SPORT.evPB, P=d&&d._ev; if(!S||!S.run||!P)return f; const i=c?P.seg.findIndex(q=>q.c===c)-1:q0?P.seg.indexOf(q0):P.seg.findIndex(q=>q.k==="amb"&&f<q.f1), q=P.seg[i], n=P.seg[i+1]; if(!q||q.k!=="amb"||!n||q.reel)return f;
  const D=hlClipMs(n.c,0,n.c.reveal!=null?n.c.reveal:HL_SPORT.reveal), A=q.ms, w=q.f1-q.f0; if(!(A>0)||!(w>0))return f; let lo=q.f0; (S.fixed?S.fixed(d):[]).forEach(z=>{ if(z>lo&&z<q.f1&&(q.f1-z)/w*A>2.5*D)lo=z }); if(!c&&f<=lo)return f;
  const a=(q.f1-lo)/w*A, r=c?a+Math.min(D,ms||0):(f-lo)/w*A; return lo+(q.f1-lo)*Math.min(1,r/(a+D)) }
let hlEvKey="", hlEvLab=0, hlEvClk="";
function hlEvDraw(x,W,H){
  const PB=live.pb, d=PB.d, P=hlEvPlan(live,d), S=HL_SPORT.evPB, el=PB.frozen!=null?PB.frozen:mNow()-PB.at;
  let i=P.seg.findIndex(q=>el<q.at+q.ms+(q.k==="clip"?250:0)); if(i<0)i=P.seg.length-1; const q=P.seg[i];
  // the score: the goals of the clips already past, and this one's once it has gone in
  let h=PB.h0, a=PB.a0; const goal=c=>{ if(c.after){ h=c.after[0]; a=c.after[1] } };
  P.seg.slice(0,i).forEach(z=>{ if(z.k==="clip")goal(z.c) });
  let clock; const H0=live.hold, hold=()=>{ if(!H0)return; HL.held=Object.assign({},H0,{H:H0,h,a,clock}); hlPage(()=>{ if(live&&live.hold===H0){ H0.h=h; H0.a=a; H0.clock=clock; if(typeof lwRefresh==="function")lwRefresh() } }) };
  if(q.k==="clip"){ const u=Math.min(1,(el-q.at)/Math.max(1,q.ms)), lf=!!q.c.life, t=lf?hlLifeT(q.c,u):u, rv0=q.c.reveal!=null?q.c.reveal:HL_SPORT.reveal, rv=rv0;   // the 3D picture runs M3_LAG behind: what the page says and the sound wait for it in hlPage
    if(rv!=null&&t>=rv&&HL_SPORT.feedClips&&q.c.text&&typeof hlFeedTick==="function"){ const c0=q.c; hlFeedTick(()=>[{k:"c|"+d.seg+"|"+c0.f, m:S.clock(d,c0.f), team:c0.tm||"", text:c0.text, big:c0.kind==="goal"?"goal":null}]) }   // round 111: the clip's line in the play by play
    if(rv!=null&&t>=rv){ goal(q.c); if(q.c.after&&!q.c._snd){ q.c._snd=1; const g0=live.g; hlPage(()=>{ if(!live||live.g!==g0)return; try{ if(HL_SPORT.sound)HL_SPORT.sound(q.c); else if(typeof sfx==="function"){ const mine=(q.c.e&&q.c.e.side==="home")===(live.g.home===S.myTeam); sfx(mine?"score":"against",1) } }catch(e){} }) } }
    clock=S.run?S.clock(d,hlRunF(d,q.f,q.c,Math.min(el-q.at,q.ms))):(HL_SPORT.headClock&&HL_SPORT.headClock(q.c))||S.clock(d,q.f); HL.clk=clock;
    hold();
    if(q.c.l0>0)hlReelCut("c|"+d.seg+"|"+i,0,true); HL_SPORT.frame(x,W,H,q.c,t); if(typeof m3Cue==="function"&&(hlBig(q.c)||hlNear(q.c)))m3Cue(q.c,rv0!=null&&t>=rv0,t>=0.965) }
  else { let f=q.f0+(q.f1-q.f0)*Math.min(1,(el-q.at)/Math.max(1,q.ms)); const R=hlEvReel(live,d,q);
    if(R){ const z=hlReelAt(R.W,(el-q.at)/Math.max(1,q.ms)); f=Math.max(q.f0,Math.min(q.f1,z[0]/(S.span(d)*60))); hlReelCut("e|"+d.seg+"|"+i,z[1],z[1]>0||R.W[0][0]>R.a+0.05) } clock=S.clock(d,hlRunF(d,f,null,0,q)); HL.clk=null;
    hold();
    if(HL_SPORT.amb)HL_SPORT.amb(x,W,H,d,f) }   // round 103: the stretch and how far through it (soccer plays its touches from them)
  // the page follows: a redraw when the score moves, the clock in the header otherwise
  hlPage(()=>{ if(!live||live.pb!==PB)return; const k=h+"|"+a; if(k!==hlEvKey){ const first=!hlEvKey; hlEvKey=k; if(!first)setTimeout(()=>{ if(live&&live.pb&&typeof render==="function")render() },0) }
  if(clock!==hlEvClk||Date.now()-hlEvLab>500){ hlEvLab=Date.now(); hlEvClk=clock; try{ const lb=document.querySelector(".wtop .wlabel"); const ck=lb&&lb.querySelector(".wclk"); if(ck)ck.textContent=clock; else if(lb){ const t=lb.textContent||"", j=t.indexOf("·"); lb.innerHTML=`<span class="live"></span>${esc(clock)}${j>=0?" "+esc(t.slice(j).replace(/\s+/g," ")):""}` } if(typeof miniBar==="function")miniBar() }catch(e){} } });
}
/* ---- the drawing kit (round 64: the pitches and players drawn to Football Manager's standard) ----
   The surface (grass, wood, ice, dirt, lines, nets) is painted once per size into an offscreen canvas and copied
   each frame; textures come from a seeded generator, never Math.random, so a frame is the same every time. */
const HLK={surf:null, key:"", t:0, now:0};
function hlPitch(x,W,H,dpr){
  const k=W+"x"+H+"@"+dpr+(HL_SPORT.park&&HL_SPORT.park.id?"|"+HL_SPORT.park.id():"");   /* each ballpark is its own surface */
  if(HLK.key!==k||!HLK.surf){ let c=null; try{ c=document.createElement("canvas") }catch(e){}
    if(c&&c.getContext){ c.width=Math.round(W*dpr); c.height=Math.round(H*dpr); const g=c.getContext("2d");
      if(g){ g.setTransform(dpr,0,0,dpr,0,0); HL_SPORT.pitch(g,W,H); HLK.surf=c; HLK.key=k } } }
  if(HLK.surf&&HLK.key===k){ x.save(); x.setTransform(1,0,0,1,0,0); x.drawImage(HLK.surf,0,0); x.restore() } else HL_SPORT.pitch(x,W,H);
}
/* a soft dark edge, as a broadcast camera sees a pitch under lights */
function hlFinish(x,W,H){
  const g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.hypot(W,H)*0.62);
  g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.28)"); x.fillStyle=g; x.fillRect(0,0,W,H) }
function hlHex(c){ return "#"+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("") }
function hlShade(hex,a){ const c=hlRGB(hex); return hlHex(a>=0?c.map(v=>v+(255-v)*a):c.map(v=>v*(1+a))) }
function hlLum(hex){ const c=hlRGB(hex).map(v=>{ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4) }); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2] }
/* speckle: n flecks of light and dark over a box, from a seed */
function hlSpeckle(x,L,T,w,h,n,seed,a){
  const r=mulberry32(seed>>>0);
  for(let i=0;i<n;i++){ const px=L+r()*w, py=T+r()*h, s=0.6+r()*1.4, d=r()<0.5;
    x.fillStyle=d?`rgba(0,0,0,${a*(0.4+r()*0.6)})`:`rgba(255,255,255,${a*(0.3+r()*0.5)})`; x.fillRect(px,py,s,s) } }
/* mown grass: bands (vertical or horizontal), each with a soft sheen across it, then fine speckle */
function hlGrass(x,L,T,w,h,o){
  o=o||{}; const n=o.bands||12, vert=o.vertical!==false, base=o.base||"#2E7D3A", alt=o.alt||"#358A42";
  x.fillStyle=base; x.fillRect(L,T,w,h);
  for(let i=0;i<n;i++){ const a=vert?[L+i*w/n,T,w/n,h]:[L,T+i*h/n,w,h/n];
    const g=vert?x.createLinearGradient(a[0],0,a[0]+a[2],0):x.createLinearGradient(0,a[1],0,a[1]+a[3]);
    const c=i%2?alt:base; g.addColorStop(0,hlShade(c,-0.04)); g.addColorStop(0.5,hlShade(c,0.03)); g.addColorStop(1,hlShade(c,-0.04));
    x.fillStyle=g; x.fillRect(a[0],a[1],a[2]+0.5,a[3]+0.5) }
  hlSpeckle(x,L,T,w,h,Math.round(w*h/40),o.seed||7,0.07);
  // light from above the main stand: a little brighter at the top
  const lg=x.createLinearGradient(0,T,0,T+h); lg.addColorStop(0,"rgba(255,255,230,.06)"); lg.addColorStop(1,"rgba(0,0,0,.08)"); x.fillStyle=lg; x.fillRect(L,T,w,h) }
/* painted lines: slightly translucent, with a faint shadow so they sit on the grass */
function hlLines(x,lw,fn){ x.save(); x.lineCap="round"; x.lineJoin="round";
  x.strokeStyle="rgba(0,0,0,.18)"; x.lineWidth=lw+1.2; x.translate(0.6,0.8); fn(); x.translate(-0.6,-0.8);
  x.strokeStyle="rgba(246,250,242,.92)"; x.lineWidth=lw; fn(); x.restore() }
/* a goal net seen from above: a frame and a mesh */
function hlNet(x,gx,y0,y1,depth,dir){ if(typeof M3!=="undefined"&&M3.paint)return;
  const x1=gx+depth*dir; x.save(); x.fillStyle="rgba(255,255,255,.10)"; x.fillRect(Math.min(gx,x1),y0,Math.abs(depth),y1-y0);
  x.strokeStyle="rgba(255,255,255,.35)"; x.lineWidth=0.6; const st=Math.max(2,Math.abs(depth)/4);
  for(let yy=y0;yy<=y1+0.1;yy+=st){ x.beginPath(); x.moveTo(gx,yy); x.lineTo(x1,yy); x.stroke() }
  for(let k=0;k<=Math.abs(depth)+0.1;k+=st){ x.beginPath(); x.moveTo(gx+k*dir,y0); x.lineTo(gx+k*dir,y1); x.stroke() }
  x.strokeStyle="#F7F7F2"; x.lineWidth=2; x.beginPath(); x.moveTo(gx,y0); x.lineTo(x1,y0); x.lineTo(x1,y1); x.lineTo(gx,y1); x.stroke(); x.restore() }
/* a team's kit on the pitch: the shirt is the club's own colour (not the text colour lightened for a dark page), the
   trim and number contrast with it */
function hlKit(team,alt){
  const raw=(LEAGUE.colors&&LEAGUE.colors[team])||alt||"#888888", fill=alt||raw, L=hlLum(fill);
  return {fill:fill, trim:L>0.45?"#14161C":"#F6F4EE", num:L>0.45?"#14161C":"#FFFFFF"} }
/* a player from above: a shadow, a shaded disc in the kit, a trim ring, the number; the one the moment is about gets
   a ring and his name. o: {num, label, hot, dir (radians: which way he faces), alpha} */
function hlPlayer(x,px,py,r,kit,o){
  if(typeof M3!=="undefined"&&M3.rec){ M3.men.push({px,py,r,kit,o}); return }
  o=o||{}; x.save(); if(o.alpha!=null)x.globalAlpha=o.alpha;
  // a keeper's dive: the body laid out along the dive, a blur behind it
  // round 80: laid out, not grown (Ian: the goalie grew as he dived): longer by up to 45% and thinner, about the same size
  if(o.dive){ const a=o.dive.ang, k=1+o.dive.k*0.45, wd=0.9/Math.sqrt(k); x.translate(px,py); x.rotate(a);
    x.beginPath(); x.ellipse(r*0.3,r*0.4,r*k*1.02,r*wd*0.95,0,0,Math.PI*2); x.fillStyle="rgba(0,0,0,.28)"; x.fill();
    for(let q=2;q>=1;q--){ x.globalAlpha=(o.alpha!=null?o.alpha:1)*0.12*q; x.beginPath(); x.ellipse(-q*r*0.45*o.dive.k,0,r*k,r*wd,0,0,Math.PI*2); x.fillStyle=kit.fill; x.fill() }
    x.globalAlpha=o.alpha!=null?o.alpha:1; const g=x.createLinearGradient(0,-r,0,r); g.addColorStop(0,hlShade(kit.fill,0.25)); g.addColorStop(1,hlShade(kit.fill,-0.3));
    x.beginPath(); x.ellipse(0,0,r*k,r*wd,0,0,Math.PI*2); x.fillStyle=g; x.fill(); x.lineWidth=Math.max(1,r*0.2); x.strokeStyle=kit.trim; x.stroke();
    x.restore(); return }
  x.beginPath(); x.ellipse(px+r*0.28,py+r*0.38,r*1.02,r*0.82,0,0,Math.PI*2); x.fillStyle="rgba(0,0,0,.28)"; x.fill();
  // round 121 (Ian: hockey players need sticks): a stick toward the puck, the blade on it when it's his, drawn under him
  if(o.stick){ const dx=o.stick[0]-px, dy=o.stick[1]-py, dd=Math.hypot(dx,dy), a=Math.atan2(dy,dx)+(dd<r*2.6?0:o.hand||0.45), len=dd<r*2.6?Math.max(r*1.3,dd):r*2.5;
    const ex=px+Math.cos(a)*len, ey=py+Math.sin(a)*len, ba=a+(o.hand<0?-1.35:1.35);
    x.lineCap="round"; x.strokeStyle="#2B2620"; x.lineWidth=Math.max(1.2,r*0.26); x.beginPath(); x.moveTo(px+Math.cos(a)*r*0.5,py+Math.sin(a)*r*0.5); x.lineTo(ex,ey); x.stroke();
    x.strokeStyle="#111"; x.lineWidth=Math.max(1.8,r*0.38); x.beginPath(); x.moveTo(ex,ey); x.lineTo(ex+Math.cos(ba)*r*0.75,ey+Math.sin(ba)*r*0.75); x.stroke(); x.lineCap="butt" }
  if(o.hot){ const ph=(HLK.now%900)/900, rr=r*(1.55+0.35*Math.sin(ph*Math.PI*2));
    x.beginPath(); x.arc(px,py,rr,0,Math.PI*2); x.strokeStyle="rgba(255,226,92,.9)"; x.lineWidth=Math.max(1.5,r*0.22); x.stroke() }
  if(o.dir!=null){ x.beginPath(); const a=o.dir; x.moveTo(px+Math.cos(a)*r*1.45,py+Math.sin(a)*r*1.45);
    x.lineTo(px+Math.cos(a+0.55)*r*0.95,py+Math.sin(a+0.55)*r*0.95); x.lineTo(px+Math.cos(a-0.55)*r*0.95,py+Math.sin(a-0.55)*r*0.95); x.closePath();
    x.fillStyle=kit.trim; x.globalAlpha=(o.alpha!=null?o.alpha:1)*0.85; x.fill(); x.globalAlpha=o.alpha!=null?o.alpha:1 }
  const g=x.createRadialGradient(px-r*0.35,py-r*0.4,r*0.1,px,py,r*1.05); g.addColorStop(0,hlShade(kit.fill,0.28)); g.addColorStop(0.7,kit.fill); g.addColorStop(1,hlShade(kit.fill,-0.3));
  x.beginPath(); x.arc(px,py,r,0,Math.PI*2); x.fillStyle=g; x.fill();
  x.lineWidth=Math.max(1,r*0.2); x.strokeStyle=kit.trim; x.stroke();
  x.beginPath(); x.arc(px,py,r+x.lineWidth/2,0,Math.PI*2); x.lineWidth=0.8; x.strokeStyle="rgba(0,0,0,.45)"; x.stroke();
  if(o.num!=null&&r>=4.5){ x.font=`700 ${Math.round(r*(String(o.num).length>1?0.95:1.15))}px 'Barlow Condensed',Impact,sans-serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle=kit.num; x.fillText(String(o.num),px,py+r*0.06) }
  if(o.sub&&!o.label){ const fs=Math.max(8,Math.round(r*1.05)); x.font=`600 ${fs}px 'Barlow Condensed',Impact,sans-serif`; x.textAlign="center"; x.textBaseline="top";
    x.lineWidth=3; x.strokeStyle="rgba(0,0,0,.7)"; x.strokeText(o.sub,px,py+r+2); x.fillStyle="#fff"; x.fillText(o.sub,px,py+r+2) }
  if(o.label){ const fs=Math.max(10,Math.round(r*1.5)); x.font=`700 ${fs}px 'Barlow Condensed',Impact,sans-serif`; x.textAlign="center"; x.textBaseline="middle";
    const tw=x.measureText(o.label).width, ty=py-r-fs*0.9; x.fillStyle="rgba(10,12,18,.78)";
    hlRound(x,px-tw/2-6,ty-fs*0.62,tw+12,fs*1.24,fs*0.4); x.fill(); x.fillStyle=kit.fill; x.fillRect(px-tw/2-6,ty+fs*0.62-2,tw+12,2);
    x.fillStyle="#fff"; x.fillText(o.label,px,ty+1) }
  x.restore() }
function hlRound(x,l,t,w,h,r){ x.beginPath(); x.moveTo(l+r,t); x.lineTo(l+w-r,t); x.quadraticCurveTo(l+w,t,l+w,t+r); x.lineTo(l+w,t+h-r); x.quadraticCurveTo(l+w,t+h,l+w-r,t+h);
  x.lineTo(l+r,t+h); x.quadraticCurveTo(l,t+h,l,t+h-r); x.lineTo(l,t+r); x.quadraticCurveTo(l,t,l+r,t); x.closePath() }
/* the ball: its shadow on the ground (further and softer the higher it is), a trail behind it, the ball shaded.
   trail: screen points, oldest first. o: {fill, ring, kind:"ball"|"puck"|"oval"} */
function hlBall(x,px,py,r,lift,trail,o){
  if(typeof M3!=="undefined"&&M3.rec){ M3.ball={px,py,lift:lift||0,o:o||{}}; return }
  o=o||{}; const fill=o.fill||"#FFFFFF";
  if(trail&&trail.length>1){ for(let i=1;i<trail.length;i++){ const a=i/trail.length; x.beginPath(); x.moveTo(trail[i-1][0],trail[i-1][1]); x.lineTo(trail[i][0],trail[i][1]);
    x.strokeStyle=`rgba(255,255,255,${0.42*a})`; x.lineWidth=r*1.3*a; x.lineCap="round"; x.stroke() } }
  const sh=1+lift*0.06; x.beginPath(); x.ellipse(px+lift*0.5,py+lift*0.75,r*sh,r*0.8*sh,0,0,Math.PI*2); x.fillStyle=`rgba(0,0,0,${Math.max(0.12,0.38-lift*0.012)})`; x.fill();
  const by=py-lift, R=r*(1+Math.min(0.5,lift*0.02));
  if(o.kind==="puck"){ x.beginPath(); x.ellipse(px,by,R*1.15,R*0.85,0,0,Math.PI*2); x.fillStyle="#0E0F12"; x.fill(); x.strokeStyle="#3A3D45"; x.lineWidth=1; x.stroke(); return }
  const g=x.createRadialGradient(px-R*0.35,by-R*0.35,R*0.1,px,by,R); g.addColorStop(0,hlShade(fill,0.5)); g.addColorStop(1,hlShade(fill,-0.35));
  x.beginPath(); if(o.kind==="oval")x.ellipse(px,by,R*1.35,R*0.85,o.rot||0,0,Math.PI*2); else x.arc(px,by,R,0,Math.PI*2); x.fillStyle=g; x.fill();
  x.lineWidth=0.9; x.strokeStyle=o.ring||"rgba(0,0,0,.6)"; x.stroke() }
/* a line the ball travelled or will travel: dashed for a pass, solid for a shot */
function hlPath(x,pts,col,dash,w){ if(typeof M3!=="undefined"&&M3.rec)return; if(!pts||pts.length<2)return; x.save(); x.setLineDash(dash||[]); x.lineWidth=w||1.6; x.strokeStyle=col; x.lineCap="round";
  x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.restore() }
/* a club's letters as a scoreboard has them (24 December 2026: the bug said NG for the Giants, LU for Leeds and MS for three different colleges). The ones everybody knows are written out; the rest by rule:
   a state college keeps its ST, a compass point its first letter, and a soccer club goes by its first name unless another club shares it */
const TV_AB=(s=>{ const o={}; s.split(",").forEach(x=>{ const q=x.split("="); o[q[0]]=q[1] }); return o })("Miami=MIA,NY Jets=NYJ,Jacksonville=JAX,Brooklyn=BKN,New York=NYK,Utah=UTA,Oklahoma City=OKC,Golden State=GSW,Phoenix=PHX,New Orleans=NO,Florida=FLA,Montreal=MTL,Nashville=NSH,Calgary=CGY,Winnipeg=WPG,Washington=WSH,Vegas=VGK,St. Louis=STL,Columbus=CBJ,Texas=TEX,Chicago Cubs=CHC,Chicago White Sox=CWS,"
  +"Los Angeles=LA,Texas A&M=TAMU,Ole Miss=MISS,Mississippi St=MSST,Mississippi State=MSST,Missouri=MIZZ,Georgia=UGA,Kentucky=UK,Kansas=KU,Michigan=MICH,Minnesota Golden=MINN,North Carolina=UNC,NC State=NCST,Virginia Tech=VT,Virginia=UVA,Georgia Tech=GT,Boston College=BC,Penn State=PSU,Notre Dame=ND,Wake Forest=WAKE,Texas Tech=TTU,West Virginia=WVU,Ohio State=OSU,Michigan State=MSU,Florida State=FSU,Arizona State=ASU,Kansas State=KSU,Iowa State=ISU,Oklahoma State=OKST,Oregon State=ORST,Oklahoma=OU,"
  +"Seton Hall=HALL,St. John's=SJU,Saint Joseph's=JOES,Saint Louis=SLU,Bethune-Cookman=BCU,Florida A&M=FAMU,Florida Atlantic=FAU,South Florida=USF,East Carolina=ECU,Manchester City=MCI,Manchester United=MUN,Sheffield United=SHU,Sheffield Wednesday=SHW,Nottingham Forest=NFO,Aston Villa=AVL,West Ham United=WHU,West Bromwich Albion=WBA,Queens Park Rangers=QPR,Crystal Palace=CRY,Bristol City=BRC,Bristol Rovers=BRR,Wolverhampton Wanderers=WOL,Brighton & Hove Albion=BHA,Brighton=BHA,Preston North End=PNE,Mansfield Town=MNS,Newport County=NPT,Blackburn Rovers=BLB,Blackpool=BPL,Carlisle United=CRL,Northampton Town=NTN,Port Vale=PTV,Southend United=STD,South Shields=SSH,Southport=SPT,Stoke City=STK,Stockport County=STP,Brackley Town=BKL,Braintree Town=BTR,Oxford City=OXC,Salisbury=SBY,Cheltenham Town=CTM,Chelmsford City=CHM,Chesham United=CSM,Walton & Hersham=WHE,Harrogate Town=HGT,Hartlepool United=HPL,Harborough Town=HBT,Hornchurch=HCH,Worksop Town=WKS,Farnborough=FBO,Farnham Town=FNM,Maidenhead United=MHD,Maidstone United=MST,AFC Totton=TTN,Milton Keynes Dons=MKD,Burnley=BUR,Burton Albion=BRT,Barnsley=BAR,Barnet=BNT,Barrow=BRW,Chesterfield=CHF,Chester=CHR,Chelsea=CHE,AFC Wimbledon=WIM");
const tvTwin=(()=>{ let M=null; return w=>{ if(!M){ M={}; const F={}; Object.keys(LEAGUE.colors||{}).forEach(t=>F[t.split(" ")[0]]=1); Object.keys(F).forEach(f=>{ const k=f.slice(0,3); M[k]=(M[k]||0)+1 }) } return M[w.slice(0,3)]>1 } })();   /* does another college begin with the same three letters */
/* the colleges as their scoreboards have them: letters of their own, none shared by two in one league */
let TV_COL=null; const tvCol=t=>{ if(!TV_COL){ TV_COL={}; ("California=CAL,Arkansas=ARK,Tennessee=TENN,Vanderbilt=VAN,Maryland=MD,Minnesota=MINN,Northwestern=NU,Washington=WASH,Wisconsin=WISC,Arizona=ARIZ,Colorado=COLO,Louisville=LOU,Louisiana=UL,Clemson=CLEM,Stanford=STAN,Pittsburgh=PITT,Boise State=BSU,Colorado State=CSU,Fresno State=FRES,San Diego St=SDSU,San Diego State=SDSU,Texas State=TXST,Utah State=USU,Washington St=WSU,Washington State=WSU,Charlotte=CLT,North Texas=UNT,Temple=TEM,Tulane=TULN,Tulsa=TLSA,Air Force=AF,New Mexico=UNM,Northern Ill=NIU,Northern Illinois=NIU,San Jose State=SJSU,App State=APP,Appalachian State=APP,Arkansas State=ARST,Coastal Car=CCU,Coastal Carolina=CCU,Ga State=GAST,Georgia State=GAST,Georgia South=GASO,Georgia Southern=GASO,James Madison=JMU,Marshall=MRSH,Old Dominion=ODU,South Alabama=USA,Ball State=BALL,Bowling Green=BGSU,Buffalo=BUFF,Central Mich=CMU,Central Michigan=CMU,Eastern Mich=EMU,Eastern Michigan=EMU,Western Mich=WMU,Western Michigan=WMU,Kent State=KENT,Miami (OH)=M-OH,Jacksonville St=JVST,Jacksonville State=JVST,Kennesaw State=KENN,Louisiana Tech=LT,Middle Tenn=MTSU,Middle Tennessee=MTSU,Missouri State=MOST,New Mexico St=NMSU,New Mexico State=NMSU,Sam Houston=SHSU,Western Ky=WKU,Western Kentucky=WKU,South Carolina=SC,Nebraska=NEB,Rutgers=RUTG,Purdue=PUR,Syracuse=SYR,Houston=HOU,Baylor=BAY,Cincinnati=CIN,Oregon=ORE,Binghamton=BING,Bryant=BRY,Maine=ME,UMass Lowell=UML,UMass=MASS,New Hampshire=UNH,Vermont=UVM,Memphis=MEM,Wichita State=WICH,Florida Gulf Coast=FGCU,North Florida=UNF,West Florida=UWF,Queens=QUOC,George Mason=GMU,George Washington=GW,Georgetown=GTWN,La Salle=LAS,Loyola Chicago=LUC,Loyola Maryland=L-MD,Loyola Marymount=LMU,Rhode Island=URI,St. Bonaventure=SBU,Creighton=CREI,Providence=PROV,UConn=CONN,Villanova=VILL,Eastern Washington=EWU,Idaho=IDHO,Idaho State=IDST,Montana State=MTST,Northern Arizona=NAU,Northern Colorado=UNCO,Portland State=PRST,Southern Utah=SUU,Utah Tech=UTTC,Utah Valley=UVU,Weber State=WEB,Charleston Southern=CHSO,Charleston=COFC,Gardner-Webb=GWEB,High Point=HPU,UNC Asheville=UNCA,UNC Wilmington=UNCW,UNC Greensboro=UNCG,USC Upstate=UPST,Cal Baptist=CBU,Cal Poly=CP,CSU Bakersfield=CSUB,Cal State Fullerton=CSUF,Long Beach State=LBSU,Sacramento State=SAC,UC Irvine=UCI,UC Riverside=UCR,UC San Diego=UCSD,UC Santa Barbara=UCSB,UC Davis=UCD,Campbell=CAMP,Hampton=HAMP,North Carolina A&T=NCAT,Northeastern=NE,Stony Brook=STBK,Stonehill=STO,William & Mary=W&M,Cleveland State=CLEV,Detroit Mercy=DETM,IU Indy=IUIN,Milwaukee=MILW,Green Bay=GB,Northern Kentucky=NKU,Robert Morris=RMU,Wright State=WRST,Youngstown State=YSU,Brown=BRWN,Dartmouth=DART,Harvard=HARV,Princeton=PRIN,Canisius=CAN,Manhattan=MAN,Marist=MRST,Niagara=NIAG,Quinnipiac=QUIN,Sacred Heart=SHU,Fairfield=FAIR,Fairleigh Dickinson=FDU,Coppin State=COPP,Delaware State=DSU,Maryland Eastern Shore=UMES,Morgan State=MORG,Morehead State=MORE,Norfolk State=NORF,Northwestern State=NWST,NC Central=NCCU,South Carolina State=SCST,Bradley=BRAD,Drake=DRKE,Evansville=EVAN,Murray State=MUR,Northern Iowa=UNI,Southern Illinois=SIU,SIU Edwardsville=SIUE,Valparaiso=VALP,Grand Canyon=GCU,Central Connecticut=CCSU,Chicago State=CHIC,Le Moyne=LEM,Mercyhurst=MERC,Mercer=MER,Eastern Illinois=EIU,Western Illinois=WIU,Lindenwood=LIN,Southeast Missouri=SEMO,Southeastern Louisiana=SELA,Southern=SOU,Southern Indiana=USI,UT Martin=UTM,UT Arlington=UTA,Tennessee State=TNST,Tennessee Tech=TNTC,Gonzaga=GONZ,American=AMER,Boston University=BU,Bucknell=BUCK,Holy Cross=HC,The Citadel=CIT,Western Carolina=WCU,East Texas A&M=ETAM,Houston Christian=HCU,Incarnate Word=UIW,New Orleans=UNO,McNeese=MCN,Nicholls=NICH,Texas A&M-Corpus Christi=AMCC,UTRGV=RGV,Alabama A&M=AAMU,Alabama State=ALST,Alcorn State=ALCN,Arkansas-Pine Bluff=UAPB,Grambling State=GRAM,Jackson State=JKST,Prairie View A&M=PV,Texas Southern=TXSO,Kansas City=KC,North Dakota=UND,South Dakota State=SDST,South Dakota=SDAK,Oral Roberts=ORU,St. Thomas=STMN,Louisiana-Monroe=ULM,Southern Miss=USM,Abilene Christian=ACU,Austin Peay=APSU,Central Arkansas=CARK,Eastern Kentucky=EKU,Little Rock=LR,North Alabama=UNA,Tarleton State=TAR,West Georgia=WGA,Portland=PORT,Saint Mary's=SMC,Saint Peter's=SPU,San Diego=USD,San Francisco=SF,Santa Clara=SCU,Hofstra=HOF,Mount St. Mary's=MSM,Utah=UTAH,Lipscomb=LIP,Ohio State=OSU,NC State=NCSU").split(",").forEach(x=>{ const q=x.split("="); TV_COL[q[0]]=q[1] }) } return TV_COL[t] };
function tvAbb(t){ t=String(t||""); if(/ All-Stars$/.test(t))return t.replace(/ All-Stars$/,"").toUpperCase(); const pro=/^(NY|LA) ([A-Z])/.exec(t); if(pro)return pro[1]+pro[2]; const L=typeof LEAGUE!=="undefined"?LEAGUE.id:""; if(L==="mlb"&&t==="Sacramento")return "ATH"; if(LEAGUE.abbr&&LEAGUE.abbr[t])return LEAGUE.abbr[t]; const col=L==="cfb"||L==="ncaab"; if(col&&tvCol(t))return tvCol(t); if(!(col&&/^(Miami|Utah|Washington|Florida|Columbus|New Orleans)$/.test(t)&&t!=="Miami"&&t!=="Florida"&&t!=="Utah")&&TV_AB[t])return TV_AB[t];
  const w=t.replace(/&/g," ").replace(/[^A-Za-z .-]/g,"").replace(/[.-]/g," ").split(" ").filter(Boolean); if(!w.length)return ""; if(t.length<=4)return t.toUpperCase().replace(/ /g,"");
  if(col){ const n=w.length; if(n>1&&/^(State|St)$/.test(w[n-1]))return ((n>2?w.slice(0,n-1).map(x=>x[0]).join(""):w[0].slice(0,2))+"ST").toUpperCase(); if(n>1&&/^(North|South|East|West|Northern|Southern|Eastern|Western|Central|New)$/.test(w[0]))return (w[0][0]+w[1].slice(0,3)).toUpperCase(); if(n>1&&/^(Tech|A)$/.test(w[1]))return (w[0].slice(0,2)+(w[1]==="Tech"?"T":"AM")).toUpperCase(); if(n>1&&/^(Saint|St)$/.test(w[0]))return ("S"+w[1].slice(0,3)).toUpperCase(); return (n>2?w.map(x=>x[0]).join("").slice(0,4):w[0].slice(0,tvTwin(w[0])?4:3)).toUpperCase() }
  if(L==="epl")return (/^(AFC|FC)$/.test(w[0])?w[1]:w[0]).slice(0,3).toUpperCase(); return w.length>1?w.map(x=>x[0]).join("").slice(0,3).toUpperCase():w[0].slice(0,3).toUpperCase() }
/* the score bug, top left, as a broadcast has it: two colour chips, the abbreviations, the score, the clock */
function hlBug(x,W,H,o){
  if(typeof M3!=="undefined"&&M3.rec){ M3.bug=1; if(o.bk||o.clock)M3.bugL={g:o.home+"|"+o.away,clock:o.clock,bk:o.bk,sc:[o.hs,o.as],t:HLK.now}; M3.hud.push(q=>hlBug(q,W,H,o)); return }
  if(o.fb&&HL_SPORT.headTick)HL_SPORT.headTick(o.fb); if(typeof voxScore==="function"){ if(o.fb&&o.fb.pos!=null)VOX.pos=o.fb.pos?o.away:o.home; voxScore(o) }
  const fs=Math.max(10,Math.round(W/44)), pad=fs*0.5, ab=tvAbb;
  x.save(); x.font=`700 ${fs}px 'Barlow Condensed',Impact,sans-serif`; x.textBaseline="middle";
  /* the visitors first and the home side second, as American television has it and as the page's own header reads; soccer the other way (23 December 2026: every sport's
     had the home side first). OD: which side stands in each half. The bar and the boxes are the club's own colour, whatever shirt it plays in */
  const OD=hlBug.old||LEAGUE.id==="epl"?[0,1]:[1,0], own=(t,k)=>{ const c=!hlBug.old&&LEAGUE.colors&&LEAGUE.colors[t]; return c?{fill:c}:k }, CK=[own(o.home,o.hk),own(o.away,o.ak)];
  const cells=[]; OD.forEach(s=>cells.push([ab(s?o.away:o.home),CK[s]],[String(s?o.as:o.hs),null]));
  const bk=o.bk, KW=bk?(bk.max?fs*1.5:bk.pp?fs*3.2:0):0, LW=bk?(bk.max?1.75:2.35)*fs*(fs<13?1.4:1):0; /* basketball's: the shot clock, fouls or the bonus, timeouts */
  const cw=cells.map(([s],i)=>x.measureText(s).width+pad*2+(bk&&i%2===0?LW:0)), clk=o.clock?x.measureText(o.clock).width+pad*2:0, B=o.bs, bw=B?fs*2.1+pad+fs*1.9+(x.measureText("0-0").width+pad*2):0;
  const F=o.fb, fq=F?F.q+(F.clk?" "+F.clk:""):"", fa=F&&F.at?(F.at[0]?ab(F.at[0])+" ":"")+F.at[1]:"", fw=F?[x.measureText(F.q+(F.clk?" 00:00":"")).width+pad*2,F.dn?x.measureText(F.dn).width+pad*2:0,fa?x.measureText(fa).width+pad*2:0]:[0,0,0]; /* football's: the quarter and clock, the down, the spot */
  const tw=cw.reduce((a,b)=>a+b,0)+clk+KW+bw+fw[0]+fw[1]+fw[2]+6, h=fs*1.7, l=8, t=8; HLK.bugR=l+tw; HLK.bugB=t+h; HLK.bugN=HLK.now;
  x.fillStyle="rgba(10,12,18,.82)"; hlRound(x,l,t,tw,h,4); x.fill();
  let cx=l; cells.forEach(([s,k],i)=>{ if(k){ x.fillStyle=k.fill; x.fillRect(cx,t+3,3,h-6) }
    if(i%2===1){ x.fillStyle="rgba(255,255,255,.1)"; x.fillRect(cx,t,cw[i],h) }
    x.fillStyle="#fff"; x.textAlign="center"; const kx=bk&&i%2===0?LW*0.54:0; x.fillText(s,cx+cw[i]/2+(k?1.5:0)-kx,t+h/2+1-(kx&&bk.max?fs*0.1:0));
    if(kx){ const s2=OD[i/2], X=cx+cw[i]-LW*0.64, F0=x.font, bo=bk.bon&&bk.bon[s2]; x.font=`700 ${Math.max(8,Math.round(fs*(bo?0.52:0.6)))}px 'Barlow Condensed',Impact,sans-serif`; x.fillStyle=bo?"#F4C95D":"rgba(255,255,255,.72)"; x.fillText(bo?bo===true?"BONUS":bo:bk.lab?bk.lab[s2]:"F "+bk.fl[s2],X,t+h/2+1); x.font=F0;
      const n=bk.max, bwT=(cw[i]-fs*0.9)/n; for(let j=0;j<n;j++){ x.fillStyle=j<bk.to[s2]?"#F4C95D":"rgba(255,255,255,.2)"; x.fillRect(cx+fs*0.45+1.5+j*bwT,t+h-fs*0.24,bwT*0.72,Math.max(1.5,fs*0.11)) } }
    cx+=cw[i]+(i===1?6:0) });
  if(F){ let fx=cx; x.fillStyle="rgba(255,226,92,.95)"; x.fillText(fq,fx+fw[0]/2,t+h/2+1); fx+=fw[0]; const pk=F.pos==null?null:CK[F.pos?1:0];
    if(F.dn){ x.fillStyle=pk?pk.fill:"rgba(255,255,255,.14)"; x.fillRect(fx,t,fw[1],h); x.fillStyle=pk&&hlLum(pk.fill)>0.5?"#12141A":"#fff"; x.fillText(F.dn,fx+fw[1]/2,t+h/2+1); fx+=fw[1] }
    if(fa){ x.fillStyle="#E9ECF2"; x.fillText(fa,fx+fw[2]/2,t+h/2+1) }
    [0,1].forEach(s=>{ const at=OD[0]===s?0:1, X0=l+(at?cw[0]+cw[1]+6:0), w=cw[at*2]; for(let i=0;i<3;i++){ x.fillStyle=i<(F.to?F.to[s]:3)?"#F4C95D":"rgba(255,255,255,.2)"; x.fillRect(X0+w/2+(i-1)*fs*0.5-fs*0.19+1.5,t+h-fs*0.24,fs*0.38,Math.max(1.5,fs*0.11)) }
      if(F.pos===s){ x.fillStyle="#F4C95D"; x.beginPath(); x.ellipse(X0+w/2+1.5,t+fs*0.2,fs*0.24,fs*0.12,0,0,Math.PI*2); x.fill() } }) }
  if(o.clock){ x.fillStyle="rgba(255,226,92,.95)"; x.fillText(o.clock,cx+clk/2,t+h/2+1) }
  if(bk&&bk.pp){ const K=CK[bk.pp.s?1:0]; x.fillStyle=K?K.fill:"#C22A2A"; x.fillRect(cx+clk,t,KW,h); x.fillStyle=K&&hlLum(K.fill)>0.5?"#12141A":"#fff"; x.fillText((bk.pp.n>1?"5v3":"PP")+(bk.pp.t?" "+bk.pp.t:""),cx+clk+KW/2,t+h/2+1) }
  if(bk&&bk.max){ const u5=bk.sc!=null&&bk.sc<=5; x.fillStyle=u5?"#C22A2A":"rgba(255,255,255,.1)"; x.fillRect(cx+clk,t+3,KW-4,h-6); if(bk.sc!=null){ x.fillStyle=u5?"#fff":"#FF9A3D"; x.fillText(String(bk.sc),cx+clk+(KW-4)/2,t+h/2+1) } }
  if(B){ let bx=cx+clk+fs*1.05; const s=fs*0.36, my=t+h/2; /* the bases, the outs, the count, as every baseball telecast has them */
    [[s*1.25,s*0.55],[0,-s*0.75],[-s*1.25,s*0.55]].forEach(([dx,dy],i)=>{ x.beginPath(); x.moveTo(bx+dx,my+dy-s); x.lineTo(bx+dx+s,my+dy); x.lineTo(bx+dx,my+dy+s); x.lineTo(bx+dx-s,my+dy); x.closePath(); x.fillStyle=B.on[i]?"#F4C95D":"rgba(255,255,255,.2)"; x.fill() });
    bx+=fs*1.05+pad; [0,1,2].forEach(i=>{ x.beginPath(); x.arc(bx+fs*0.25+i*fs*0.62,my,fs*0.2,0,Math.PI*2); x.fillStyle=i<B.outs?"#F4C95D":"rgba(255,255,255,.22)"; x.fill() });
    bx+=fs*1.9; if(B.cnt){ x.fillStyle="#fff"; x.textAlign="left"; x.fillText(B.cnt,bx+pad*0.6,my+1) } }
  x.restore() }
/* what is written along the bottom of the picture, and where: each piece says where it is, and the next stands on top of it rather than over it (Ian and Instinct, 31 December 2026: a banner over the name tag and the player card, two lines of words on top of each other) */
function hlHold(k,l,y,w,h){ (HLK.bx=HLK.bx||{})[k]=[l,y,w,h,HLK.now] }
function hlClear(l,y,w,h,ks){ const B=HLK.bx; if(!B||hlClear.old)return y; for(let n=0;n<3;n++){ let m=0; ks.split(" ").forEach(k=>{ const b=B[k]; if(b&&Math.abs(HLK.now-b[4])<250&&l<b[0]+b[2]+4&&l+w>b[0]-4&&y<b[1]+b[3]+4&&y+h>b[1]-4){ y=b[1]-h-6; m=1 } }); if(!m)break } return y }
/* the moment's headline, bottom centre: slides up in the team's colour and holds. s: 0..1 of its own time */
function hlBanner(x,W,H,text,kit,s){
  if(typeof M3!=="undefined"&&M3.rec){ M3.hud.push(q=>hlBanner(q,W,H,text,kit,s)); return }
  if(!text)return; if(typeof voxHear==="function")voxHear("B",text); const e=hlEase(Math.min(1,s*4)), fs=Math.max(15,Math.round(W/27)), bh=fs*1.6; let y=H-bh-10;
  x.save(); x.globalAlpha=e; x.font=`800 ${fs}px 'Barlow Condensed',Impact,sans-serif`; const tw=Math.min(W-24,x.measureText(text).width+fs*1.6), l=(W-tw)/2;
  y=hlClear(l,y,tw,bh,"bat pit"); hlHold("ban",l,y,tw,bh); y+=(1-e)*(bh+14); HLK.boxB=[l,y,tw,bh,HLK.now]; if(HLK.banX!==text||HLK.now-(HLK.banN||0)>1500){ HLK.banX=text; HLK.ban0=HLK.now } HLK.banN=HLK.now; x.fillStyle="rgba(10,12,18,.86)"; hlRound(x,l,y,tw,bh,6); x.fill();
  if(kit){ x.fillStyle=kit.fill; x.fillRect(l,y,6,bh); x.fillRect(l+tw-6,y,6,bh) }
  x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#fff"; x.fillText(text,W/2,y+bh/2+1,tw-fs); x.restore() }
/* the key: each side's named players by number. L: [{team, kit:{fill}, list:[[no,name],...]}] */
function hlLegendHTML(L){ return L.filter(x=>x&&x.list&&x.list.length).map(x=>`<div><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${x.kit.fill};margin-right:5px;vertical-align:0"></span><b style="color:#fff">${esc(x.team)}</b> ${x.list.map(([n,nm])=>`<span${typeof live!=="undefined"&&live&&!live.done?` class="lsp" data-lsp="${esc(x.team)}|${esc(nm)}" role="button" tabindex="0"`:""} style="white-space:nowrap;margin-left:4px"><b style="font-family:'IBM Plex Mono',monospace;color:#F4C95D">${n}</b> ${esc(nm)}</span>`).join(" ")}</div>`).join("") }
/* a side's players by roster slots: [[shirt no, surname]] for the given roster indices */
/* round 97: a roster place as it plays tonight: a hurt starter's backup, a hurt backup's starter (Grokbot: an injured man
   on the ice; measured in clips: hockey 144 of 900, soccer 65 of 237, football 80 of 343 named a hurt man) */
let HL_CUR_L=null;   // round 121: the game whose clips are being made (a live game keeps who was hurt for it: hurt0)
function hlFit(team,i){ const R=SEA&&SEA.roster&&SEA.roster[team]; if(!R||i==null||i<0||!SEA.talent||!SEA.talent.inj||!SEA.talent.inj[team])return i;
  const H=HL_CUR_L&&HL_CUR_L.hurt0&&HL_CUR_L.hurt0[team]?HL_CUR_L.hurt0[team]:new Set(SEA.talent.active(team).map(x=>x.idx));
  if(typeof sportHlFit==="function"){ const v=sportHlFit(R,i,H); if(v!==undefined)return v }   // round 119 (pro football four deep: football 11_deep)
  if(!H.has(i))return i; const n=typeof POS!=="undefined"?POS.length:0, o=i<n?i+n:i-n;
  return R[o]&&!H.has(o)?o:i }
function hlNamed(team,idxs){ const R=SEA&&SEA.roster&&SEA.roster[team]; if(!R)return []; return idxs.map(i=>R[i]?[shirtNo(team,i),String(R[i].n).split(" ").slice(-1)[0]]:null) }
/* a stretch's clips cut to n: every goal stays (round 70: a two-goal stretch showed one, the cap took the later goal
   when saves came first); chances fill what's left, in minute order */
function hlTrim(out,n){ const goals=out.filter(c=>c.kind==="goal").length; let room=Math.max(0,n-goals); return out.filter(c=>c.kind==="goal"||c.e&&c.e.cp||room-->0) }
/* the two sides' kits, told apart on grass: a clash (or a green shirt) sends the away side to its change kit */
function hlKits(home,away){
  const d=(a,b)=>{ const A=hlRGB(a),B=hlRGB(b); return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]) };
  const green=h=>{ const c=hlRGB(h); return c[1]>c[0]+25&&c[1]>c[2]+15 };
  const hc=(LEAGUE.colors&&LEAGUE.colors[home])||"#C8102E", ac=(LEAGUE.colors&&LEAGUE.colors[away])||"#1D428A";
  const H=hlKit(home,green(hc)?"#F4F1E8":hc);
  let A=hlKit(away,ac); if(green(ac)||d(ac,H.fill)<110)A=hlKit(away,hlLum(H.fill)>0.35?"#1A1D26":"#F4F1E8");
  return [H,A] }
/* the shirts as television has them (23 December 2026), for the 3D view: the flat view's were chosen to tell dots apart on a green pitch, so a green home side played in
   white everywhere (Boston's basketball too) and baseball's visitors wore the whites. Football and hockey: the visitors in white; baseball and college basketball: the home
   side in white; pro basketball both in their colours where they can be told apart. Soccer's are right as they are */
function hlKitsTV(K,home,away){ const O=hlKits(home,away); if(hlKitsTV.old||K==="soccer"&&typeof KIT3D==="undefined")return O;
  if(K==="soccer"){ /* each in its own shirt, as real sides travel; only when the two would be mistaken does the visitor change, to white or to dark */ const C=LEAGUE.colors||{}, own=t=>(KIT3D[t]||{}).s||C[t], h=own(home)||O[0].fill, a=own(away)||O[1].fill, df=(x,y)=>{ const A=hlRGB(x),B=hlRGB(y); return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]) }, green=z=>{ const c=hlRGB(z); return c[1]>c[0]+25&&c[1]>c[2]+15 };
    return [hlKit(home,h),hlKit(away,df(a,h)>=150&&!green(a)?a:df(h,"#F4F1E8")>=150?"#F4F1E8":"#1A1D26")] } const C=LEAGUE.colors||{}, hc=typeof KIT3D!=="undefined"&&(KIT3D[home]||{}).s||C[home]||O[0].fill, ac=C[away]||O[1].fill, WH="#F7F5EE", WA="#F5F4EF", DK="#1A1D26", far=(a,b)=>{ const A=hlRGB(a),B=hlRGB(b); return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])>=110 };
  const hw=K==="baseball"||K==="basketball"&&LEAGUE.id==="ncaab"; if(hw)return [hlKit(home,WH),hlKit(away,far(ac,WH)?ac:DK)];
  if(K==="basketball")return [hlKit(home,hc),hlKit(away,far(ac,hc)?ac:far(hc,WA)?WA:DK)];
  return [hlKit(home,hc),hlKit(away,far(hc,WA)?WA:far(ac,hc)?ac:DK)] }
/* the line of commentary across the top, under the bug's height when there is one */
function hlTicker(x,W,H,text,top){
  if(typeof M3!=="undefined"&&M3.rec){ M3.hud.push(q=>hlTicker(q,W,H,text,top)); return }
  if(!text)return; if(typeof voxHear==="function")voxHear("T",text); if(/^(1st|2nd|3rd|OT|SO|Q\d|\d)?\s*\d+:\d\d$/.test(text)&&typeof M3!=="undefined"&&M3.bugged&&top<=8&&HLK.bugN&&Math.abs(HLK.now-HLK.bugN)<400)return;   /* the clock is in the bug already */ const fs=Math.max(10,Math.round(W/52)); x.save(); x.font=`500 ${fs}px 'Barlow',system-ui,sans-serif`; x.textBaseline="middle"; x.textAlign="left";
  /* 31 December 2026 (Instinct: "captions end in ..." on a phone): a line too long for the picture goes onto a second one */
  let tt=text, t1=""; if(x.measureText(tt).width>W-24&&!hlTicker.old){ const w=tt.split(" "); let a=w.shift(); while(w.length>1&&x.measureText(a+" "+w[0]).width<=W-24)a+=" "+w.shift(); if(w.length){ t1=a; tt=w.join(" ") } } while(tt.length>8&&x.measureText(tt).width>W-24)tt=tt.slice(0,-2); if(tt!==text&&(!t1||!text.endsWith(tt)))tt=tt.replace(/\s*\S*$/,"")+"\u2026";
  const h=fs*(t1?2.95:1.7), tw=Math.max(x.measureText(tt).width,t1?x.measureText(t1).width:0)+16, rt=top<=8&&typeof M3!=="undefined"&&M3.bugged&&HLK.bugN&&Math.abs(HLK.now-HLK.bugN)<400, ft=rt&&HLK.bugR+6+tw<W-8, l=top>8?W-tw-8:ft?HLK.bugR+6:8, y=rt?(ft?8:HLK.bugB+5):top>8&&HLK.bugN&&Math.abs(HLK.now-HLK.bugN)<400&&l<HLK.bugR+6?Math.max(top,HLK.bugB+5):top||8;   // long words go under the score, never over it
   HLK.boxT=[l,y,tw,h,HLK.now]; x.fillStyle="rgba(10,12,18,.7)"; hlRound(x,l,y,tw,h,4); x.fill(); x.fillStyle="#E9ECF2"; if(t1){ x.fillText(t1,l+8,y+fs*0.9+1); x.fillText(tt,l+8,y+fs*2.1+1) } else x.fillText(tt,l+8,y+h/2+1); x.restore() }
/* shared drawing */
/* round 114 (Ian: celebrations): a burst around the scorer as his team-mates reach him, in his side's colour, growing and
   fading over u 0..1. Drawing only. */
function hlCheer(x,px,py,r,ink,u){ if(typeof M3!=="undefined"&&M3.rec){ if(u>0&&u<1)M3.hud.cheer=M3.world?(p=>[p[0],p[2],ink])(M3.world.at(px,py)):null; return } if(!(u>0)||u>=1)return; x.save(); const n=12, R0=r*1.6, R1=r*(1.6+4.2*u);
  x.globalAlpha=Math.max(0,0.9*(1-u)); x.lineCap="round";
  [["rgba(0,0,0,.55)",Math.max(3,r*0.6)],["#F2D24B",Math.max(1.5,r*0.32)]].forEach(([st,lw])=>{ x.strokeStyle=st; x.lineWidth=lw;
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+u*0.6, a0=R0+(R1-R0)*0.45; x.beginPath(); x.moveTo(px+Math.cos(a)*a0,py+Math.sin(a)*a0); x.lineTo(px+Math.cos(a)*R1,py+Math.sin(a)*R1); x.stroke() } });
  x.globalAlpha=Math.max(0,0.95*(1-u)); x.fillStyle=ink||"#F2D24B"; x.strokeStyle="rgba(0,0,0,.6)"; x.lineWidth=1; for(let i=0;i<n;i++){ const a=(i+0.5)/n*Math.PI*2-u*0.9, d=r*(1.2+5.4*u); x.beginPath(); x.arc(px+Math.cos(a)*d,py+Math.sin(a)*d-r*2*u*u,Math.max(1.5,r*0.3),0,Math.PI*2); x.fill(); x.stroke() }
  x.restore() }
function hlDot(x,px,py,r,fill,ring,label,o){
  const L=hlLum(fill); hlPlayer(x,px,py,r,{fill:fill,trim:L>0.45?"#14161C":"#F6F4EE",num:L>0.45?"#14161C":"#FFFFFF"},Object.assign({label:label,hot:!!label},o||{})) }
/* the older sports' words: the top line becomes the ticker, the bottom the sliding banner in the side's colour */
function hlCaption(x,W,H,top,bottom,ink){
  if(top)hlTicker(x,W,H,top,8);
  if(bottom){ if(HLK.bText!==bottom){ HLK.bText=bottom; HLK.b0=HLK.now } const s=Math.max(0,(HLK.now-(HLK.b0||HLK.now))/1200);
    hlBanner(x,W,H,bottom,ink&&ink!=="#fff"?{fill:ink}:null,s) } else HLK.bText=null }
/* a man goes to his place with his weight behind him (24 December 2026): his speed builds and fades as legs allow, where he used to be at full pace in one picture and stopped in the next. o: where he is, V: his
   velocity (kept), q: his place now, q0: his place a moment ago, dt seconds, cap his top speed, acc how hard he can push off. All in metres. hlArrive: the man a pass is going to, there as it is, tl seconds from now */
function hlFollow(o,V,q,q0,dt,cap,acc){ if(dt<=0)return o; let fx=0, fy=0; const go=q0&&Math.hypot(q[0]-q0[0],q[1]-q0[1])<=cap*dt; if(go){ fx=(q[0]-q0[0])/dt; fy=(q[1]-q0[1])/dt } const n=Math.min(24,Math.ceil(dt/0.034)), h=dt/n; let x=o[0], y=o[1], vx=V[0], vy=V[1];
  for(let i=1;i<=n;i++){ const cx=q[0]-fx*(dt-i*h)-x, cy=q[1]-fy*(dt-i*h)-y, m=Math.hypot(cx,cy)||1e-6, g=Math.min(1,h*8); V[2]+=(fx-V[2])*g; V[3]+=(fy-V[3])*g; const w=Math.min(cap,Math.sqrt(1.3*acc*m),m*5)/m; let ax=V[2]+cx*w, ay=V[3]+cy*w; const k=Math.hypot(ax,ay); if(k>cap){ ax*=cap/k; ay*=cap/k } ax-=vx; ay-=vy; const a=Math.hypot(ax,ay); if(a>acc*h){ ax*=acc*h/a; ay*=acc*h/a } vx+=ax; vy+=ay; x+=vx*h; y+=vy*h }
  V[0]=vx; V[1]=vy; return [x,y] }
function hlArrive(o,V,p,tl,dt,cap,acc){ if(dt<=0)return o; const n=Math.min(24,Math.ceil(dt/0.034)), h=dt/n; let x=o[0], y=o[1], vx=V[0], vy=V[1];
  for(let i=0;i<n;i++){ const t=Math.max(0.12,tl+dt-i*h); let ax=3*(p[0]-x-vx*t)/t/t, ay=3*(p[1]-y-vy*t)/t/t; const a=Math.hypot(ax,ay); if(a>acc){ ax*=acc/a; ay*=acc/a } vx+=ax*h; vy+=ay*h; const k=Math.hypot(vx,vy); if(k>cap){ vx*=cap/k; vy*=cap/k } x+=vx*h; y+=vy*h }
  V[0]=vx; V[1]=vy; V[2]=V[3]=0; return [x,y] }
const hlEase=t=>t<0?0:t>1?1:t*t*(3-2*t);
const hlLerp=(a,b,t)=>a+(b-a)*t;
/* colours not close to any of these (the keepers', away from both sides') */
function hlRGB(s){ const m=/^#?([0-9a-f]{6})$/i.exec(String(s||"")); if(!m)return [200,200,200]; const n=parseInt(m[1],16); return [n>>16,(n>>8)&255,n&255] }
function hlFar(cands,avoid){ const d=(a,b)=>{ const A=hlRGB(a),B=hlRGB(b); return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]) };
  return cands.slice().sort((a,b)=>Math.min(...avoid.map(v=>d(b,v)))-Math.min(...avoid.map(v=>d(a,v)))) }
/* two team colours that can be told apart on grass: the away side goes white when they're close */
function hlInks(home,away){
  const hx=s=>{ const m=/^#?([0-9a-f]{6})$/i.exec(String(s||"")); if(!m)return [200,200,200]; const n=parseInt(m[1],16); return [n>>16,(n>>8)&255,n&255] };
  const a=teamInk(home), b=teamInk(away), A=hx(a), B=hx(b), d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);
  const green=c=>c[1]>c[0]+30&&c[1]>c[2]+20;
  return [green(A)?"#F4F1E8":a, d<90||green(B)?(green(A)?"#1A1D26":"#F4F1E8"):b];
}

/* ---- round 108: the play by play ----
   The full match's own commentary, every move as it is played, newest first: the sport hands its lines up to the clock
   (HL_SPORT feed functions, keyed so a line comes once); the panel is patched in place, as the score is, a few times a
   second. Kept with the game on screen (live.feed). */
let hlFeedT=0;
function hlFeedTick(get){ if(HL.dry)return;
  if(typeof live!=="undefined"&&live&&Date.now()-hlStatT>1000)hlStatNow();
  if(typeof live==="undefined"||!live||Date.now()-hlFeedT<250)return; hlFeedT=Date.now();
  let lines=[]; try{ lines=get()||[] }catch(e){ return }
  const F=live.feed=live.feed||[], seen=live.feedK=live.feedK||{}; let added=false;
  // round 113 (Muse: hockey's goal and save lines appeared twice): the same words for the same side at the same clock
  // are one line, whichever path (the touch-by-touch play or its clip) reached it first
  const put=[]; lines.forEach(x=>{ if(seen[x.k])return; seen[x.k]=1; const t="t|"+x.m+"|"+x.team+"|"+x.text; if(seen[t])return; seen[t]=1; put.push(x); added=true });
  if(added)hlPage(()=>{ F.push(...put); if(!live||live.feed!==F)return; try{ const el=document.getElementById("pbp"); if(el)el.innerHTML=hlFeedRows() }catch(e){} }) }
const PBP_SHOW=9;
function hlFeedRows(){ const F=(typeof live!=="undefined"&&live&&live.feed)||[], my=typeof S!=="undefined"?S.myTeam:null;
  if(!F.length)return `<div class="pbpe">The play by play follows the action.</div>`;
  return F.slice(-(typeof S!=="undefined"&&S.pbpOpen?PBP_SHOW:1)).reverse().map((x,i)=>`<div class="pbpl ${x.team===my?"mine":""} ${x.big?"b-"+x.big:""} ${i===0?"now":""}"><span class="pbpm">${esc(String(x.m))}${typeof x.m==="number"?"'":""}</span><span class="pbpt"><b>${esc(x.team)}</b> ${esc(x.text)}</span></div>`).join("") }
/* ---- round 111: live player stats (Ian: "live player stats") ----
   The game's own men, counted from the engine's log up to the point the screen has shown (HL_SPORT.liveStats: per
   side, its men's lines, best first); patched in place with the play by play, about once a second. */
let hlStatT=0;
/* round 136: the panel and the live box score's team table patched now (basketball calls it as a basket drops, a board
   is taken, a free throw goes in: the stats moved a second after the score) */
function hlStatNow(){ if(typeof live==="undefined"||!live)return; hlStatT=Date.now(); hlShown(()=>{ try{ const el=document.getElementById("lstats"); if(el){ const h=hlStatRows(true);   /* round 152: the team summary stays. It is not the box: measured, the two share only Turnovers and Drives, while the summary alone carries total yards, passing, rushing and possession. */   /* round 152: the panel's flag, or the second-by-second patch puts the duplicated team totals straight back */ if(h!==el.innerHTML)el.innerHTML=h } }catch(e){} if(typeof liveBoxPatch==="function")liveBoxPatch() }) }
/* how far into a stretch the last goal the board has is (liveShownNow): its clips up to there have been shown */
function hlPartF(L,p){ try{ const c=hlEvPlan(L,p.part).clips.find(c=>c.e===p.upTo); return c?c.f+1e-6:0 }catch(e){ return 0 } }
function hlEvCurF(d){ try{ const P=live.pb; if(!P||P.d!==d)return 1; const E=hlEvPlan(live,d), el=P.frozen!=null?P.frozen:mNow()-P.at; let i=E.seg.findIndex(q=>el<q.at+q.ms+(q.k==="clip"?250:0)); if(i<0)return 1; const q=E.seg[i];
  return q.k==="clip"?q.f-0.0001:q.f0+(q.f1-q.f0)*Math.min(1,(el-q.at)/Math.max(1,q.ms)) }catch(e){ return 1 } }
function hlStatRows(noTeam){ if(typeof live==="undefined"||!live||typeof HL_SPORT==="undefined"||typeof HL_SPORT.liveStats!=="function")return "";
  let T=null; try{ T=HL_SPORT.liveStats(live) }catch(e){ return "" } if(!T)return ""; if(typeof lvBoxNow==="function"&&typeof document!=="undefined"&&document.querySelectorAll)lvBoxNow(T);
  const g=live.g, my=typeof S!=="undefined"?S.myTeam:null, n=typeof S!=="undefined"&&S.lsAll?99:typeof S!=="undefined"&&S.pbpOpen?8:SPORT.id==="basketball"?5:6;   // round 120 (Ian: only four a side): every man, on a tap
  // round 121: the two sides' totals first, side by side
  /* round 137 (Ian, from his own screenshot: "Notre Dame's player list sits top right in a third column while
     Wisconsin's sits bottom left underneath the team table"). The table said flex-basis:100%, which is a flex
     property and does nothing to a grid item, so it took one cell of the two-column grid and pushed the home side's
     men to the row below. lsfull spans both columns (see _head: .lsteam.lsfull), and lstable gives the table the
     page's own font with lined-up figures, because mono beside proportional read as two screens. */
  const TT=T.__team, team=TT&&TT[g.home]&&TT[g.away]?`<div class="lsteam lsfull"><table class="lstable"><tr><th></th><th class="n">${esc(g.away)}</th><th class="n">${esc(g.home)}</th></tr>${TT[g.home].map((r,i)=>`<tr><td class="k">${esc(r[0])}</td><td class="n">${esc(String((TT[g.away][i]||[])[1]))}</td><td class="n">${esc(String(r[1]))}</td></tr>`).join("")}</table></div>`:"";
  const top=[].concat(T[g.away]||[],T[g.home]||[]).filter(r=>r.r).map(r=>[lrMark(r.r),r]).sort((a,b)=>b[0]-a[0])[0], mk=r=>lrChip(lrMark(r.r),!!top&&top[1]===r&&top[0]>=7.5);   /* how each man is doing (core 97_marks) */
  return (noTeam?"":team)+(SPORT.id==="soccer"?[g.home,g.away]:[g.away,g.home]).map(tm=>{ const R=lvPick((T[tm]||[]).filter(r=>S.lsAll||!r.none),n); return `<div class="lsteam ${tm===my?"mine":""}"><b>${esc(tm)}</b>${R.length?R.map(r=>`<span class="lsrow">${mk(r)}<i data-lsp="${esc(tm)}|${esc(r.nm)}"${r.full?` data-lsn="${esc(r.full)}"`:""} role="button" tabindex="0" style="cursor:pointer;text-decoration:underline dotted">${esc(r.nm)}</i>${lvPm(r)} ${esc(r.line||(r.pos||""))}${rtNote(tm,r)}</span>`).join(""):`<span class="lsrow">&mdash;</span>`}</div>` }).join("") }
function hlStatHTML(inPanel){ if(typeof HL_SPORT==="undefined"||typeof HL_SPORT.liveStats!=="function")return ""; return `<div class="grouphead" style="display:flex;justify-content:space-between;align-items:center">${inPanel?"The players":"Stats, so far"}<button class="spbtn" data-lsall="1" style="flex:0 0 auto;padding:2px 10px">${S.lsAll?"Show fewer players":"Show more players"}</button></div><div class="lstats" id="lstats">${hlStatRows(true)}</div>` }   /* round 152: inside the live panel the team table sits directly above, so the men are drawn without the
     team totals they repeat, under their own short heading. The Every player toggle stays either way. */
function hlFeedHTML(){ if(typeof live==="undefined"||!live||!((typeof pbOn==="function"&&pbOn())||(typeof hlMode==="function"&&hlMode()==="full"&&typeof hlCan==="function"&&hlCan())))return "";   // round 111: every sport's full match (football's drives aren't a playback)
  // round 108: the pitch tells it; the feed is one line, the latest, unless you open it (Ian: "I'm not sure how necessary the text is")
  return `<div class="grouphead" style="display:flex;justify-content:space-between;align-items:center">Play by play<button class="spbtn" data-pbp="1" style="flex:0 0 auto;padding:2px 10px">${S.pbpOpen?"Just the latest":"Show more"}</button></div><div class="pbp" id="pbp" aria-live="polite">${hlFeedRows()}</div>` }   /* round 152: the men moved into the live stats panel (core 96), which every mode draws; two #lstats would break hlStatNow. */
