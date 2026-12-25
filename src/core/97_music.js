/* 25 December 2026 (Ian: "the music could be upgraded"): real recordings by real players in place of the loop the page made up as it went. Two to a sport,
   public domain (music/README.md), beside the page in music/ and fetched only when somebody has music on. Between games it plays at an easy level; in a match
   it comes up at the breaks and when the game waits for you, drops right under the play, and drops again whenever the caller speaks. If the files are not
   there the old loop plays instead. It never touches a result. */
const MZ={a:null,g:null,i:0,ok:null,lv:0,t:null,sp:null,err:null};
function mzLevel(){ const L=typeof live!=="undefined"&&live&&!live.done; let v=0.5; if(L){ const run=typeof HL!=="undefined"&&HL.cur&&!live.ask, now=Date.now(); if(run)MZ.q=now; v=now-(MZ.q||0)<1500?0.07:0.34 } if(typeof VOX!=="undefined"&&VOX.cur&&VOX.cur.end>Date.now())v=Math.min(v,0.06); if(typeof document!=="undefined"&&document.hidden)v=0; return v }
/* a page opened from a folder may not run a file through the mixer, so there the player's own volume does the work */
function mzPut(v){ MZ.lv=v; try{ if(MZ.g){ MZ.g.gain.setTargetAtTime(v,MZ.g.context.currentTime,0.05); MZ.a.volume=1 } else if(MZ.a)MZ.a.volume=Math.max(0,Math.min(1,v)) }catch(e){ MZ.err=String(e) } }
function mzSrc(){ return "music/"+LEAGUE.id+"-"+(MZ.i%2+1)+".mp3" }
function mzStart(){ if(MZ.ok===false||typeof Audio==="undefined"||typeof LEAGUE==="undefined")return false; try{
  if(!MZ.a){ const a=MZ.a=new Audio(); a.preload="auto"; MZ.i=Math.floor(Date.now()/6e5); a.addEventListener("ended",()=>{ MZ.i++; if(musicOn()&&soundOn()){ a.src=mzSrc(); a.play().catch(()=>{}) } }); a.addEventListener("playing",()=>{ MZ.ok=true; MZ.sp=a.src }); a.addEventListener("error",()=>{ if(MZ.ok)return; MZ.ok=false; mzStop(); if(musicOn()&&soundOn())musicStart() });
    if(typeof location!=="undefined"&&/^http/.test(location.protocol)){ const ac=audio(); if(ac){ MZ.g=ac.createGain(); MZ.g.gain.value=0; ac.createMediaElementSource(a).connect(MZ.g); MZ.g.connect(ac.destination) } } a.src=mzSrc() }
  if(!MZ.t){ MZ.lv=0; mzPut(0); const p=MZ.a.play(); if(p&&p.catch)p.catch(e=>{ if(e&&e.name==="NotAllowedError")mzStop() }); MZ.t=setInterval(()=>{ if(!musicOn()||!soundOn()){ mzStop(); return } const w=mzLevel(), d=w-MZ.lv; mzPut(Math.abs(d)<0.005?w:MZ.lv+d*(d<0?0.35:0.08)) },100) }
  return true }catch(e){ MZ.err=String(e); MZ.ok=false; return false } }
function mzStop(){ if(MZ.t){ clearInterval(MZ.t); MZ.t=null } try{ if(MZ.a)MZ.a.pause() }catch(e){} }
