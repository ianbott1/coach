/* ============ the opening (31 December 2026) ============
   Of the first visitors nobody who started a career had played a match (Ian: "Yes", to getting them into one right away). Play now on the title screen puts a new coach into the end of a close home game: opening night, the head coach has just
   walked out, and every call that is left is theirs. It is the first game of a real career, on that career's own dice: the assistant calls it up to there exactly as he would have, so nothing in the engine knows about it, and the result counts.
   The rest of the job then comes in over the next two games: the team and the next game, then the press and the men, then everything.

   OPENINGS (src/leagues/<lg>/98_odata.js, made by tools/openings.js): club, seed, stretches played, score, clock. The score on the title screen is the row's; the one on the card you take over from is always the game's own. If the engine has
   moved under a row and the game is no longer close (or no longer at home), another row is tried, and then the season simply starts at the first whistle: test/opening.js says when to make the rows again.

   S.open is the whole of its state: {at, step, y, t: taken over, hl: the highlights setting before, all: everything shown}. */
const OPN_LIM={football:7,basketball:6,hockey:1,soccer:1,baseball:2};
let OPN_PICK=null, OPN_TRY=0;
function opnRows(){ return typeof OPENINGS!=="undefined"&&OPENINGS&&OPENINGS.rows.length?OPENINGS.rows:null }
function opnRow(){ const R=opnRows(); if(!R)return null; if(OPN_PICK==null)OPN_PICK=Math.floor(Math.random()*R.length); const [t,seed,at,sh,sa,clk,opp]=R[OPN_PICK%R.length]; return {team:NAMES[t],opp:NAMES[opp],seed,at,mine:sh,theirs:sa,clk,fresh:!!OPENINGS.e /* they are played on the engine they were found on */} }
/* the game on the screen is the opening one */
function opnLive(){ return !!(typeof S!=="undefined"&&S&&S.open&&!MOM&&typeof live!=="undefined"&&live&&!live.h2h&&!live.slot&&live.step===S.open.step&&SEA.year===S.open.y&&SEA.phase==="week") }
function opnAt(){ return MOM?MOM.m.at:S.open.at }
/* waiting on the card that says what has happened */
function opnWait(){ return opnLive()&&!S.open.t }
function opnPlayed(){ const r=SEA&&SEA.rec&&SEA.rec[S.myTeam]; return r?r[0]+r[1]+((SEA.drw&&SEA.drw[S.myTeam])||0):0 }
/* how much of the job there is so far: 1 after the first game, 2 after the second, 0 when all of it is there */
function opnStage(){ const o=typeof S!=="undefined"&&S&&S.open; if(!o||!o.t||o.all||!SEA||SEA.phase!=="week"||SEA.year!==o.y||isHotSeat())return 0; const n=opnPlayed(); return n===1||n===2?n:0 }
function opnClock(at,clk){ const s=SPORT.id;
  if(s==="football")return `${Math.floor(clk/60)}:${String(clk%60).padStart(2,"0")} left`;
  if(s==="baseball")return `${["","1st","2nd","3rd"][at+1]||(at+1)+"th"} inning`;
  if(s==="soccer")return `${at*5} minutes gone`;
  if(s==="hockey")return at===8?"one period left":at<8?`${(12-at)*5} minutes left`:`${(12-at)*5}:00 left`;
  return `${(LEAGUE.id==="nba"?6:5)*(SEGS-at)} minutes left` }
function opnSit(mine,theirs){ const d=mine-theirs; return d?(d<0?"down ":"up ")+Math.abs(d):"level" }

/* the title screen's way in */
function opnTitleHTML(slotN){ const r=opnRow(); if(!r)return "";
  return `<button class="advance quickstart" id="qnow" data-qn="${slotN}">Play now<small>${r.fresh?`${esc(r.team)}, ${opnSit(r.mine,r.theirs)}, ${opnClock(r.at,r.clk)}. You're in charge.`:"A close game, a few minutes left, and you're in charge."}</small></button>${opnRows().length>1?`<button class="qother" id="qother">Another team</button>`:""}` }
function opnTitleBind(){ const n=el("qnow"), o=el("qother"); if(n)n.onclick=()=>{ n.disabled=true; n.innerHTML=`Getting to the ground&hellip;`; const go=()=>opnStart(+n.dataset.qn); if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>setTimeout(go,30)); else go() }; if(o)o.onclick=()=>{ OPN_PICK=(OPN_PICK+1)%opnRows().length; render(); const b=el("qother"); if(b)b.focus() } }
function opnStart(slotN){ OPN_TRY=0; for(;;){ const r=opnRow(); slot=slotN; saveRev=null; staleTab=false;
    S={myTeam:null,uStart:null,seasonSeed:0,steps:0,history:[],seed:0,title:false,introDone:true,setup:{name:"",seed:r.seed,ready:true}};
    OPN_NEXT={at:r.at}; NEW_ENG=typeof OPENINGS!=="undefined"&&+OPENINGS.e||null; try{ newDynasty(r.team,r.seed>>>0,"") }finally{ OPN_NEXT=null; NEW_ENG=null }
    if(opnBegin())break;
    if(++OPN_TRY>2||opnRows().length<2){ S.open=null; save(); render(); break }
    OPN_PICK=(OPN_PICK+1)%opnRows().length }
  OPN_TRY=0; try{ window.scrollTo(0,0) }catch(e){} }
/* newDynasty saves and draws once before it returns: with this set the career has its opening from its first save, and that first drawing is left out */
let OPN_NEXT=null;
/* the game up to the moment, on the career's own dice; false if it is not the game it should be */
function opnBegin(){ const o=S.open; if(o&&!o.t&&SEA.step===0){ skipIdleDays(); o.step=SEA.step }   /* a club that starts a week after the others (the Premier League; college football) */
  if(!o||SEA.phase!=="week"||SEA.step!==o.step)return false; const g=SEA.nextGame(S.myTeam); if(!g||g.home!==S.myTeam||g.neutral||g.cup)return false;
  ensureCoaches(); SEA.userTeam=S.myTeam; SEA.featured=(S.featured===undefined?null:S.featured); SEA.deploy=S.deploy||null; SEA.tac=S.tac||null; S.plans=S.plans||{}; if(!PLANS[S.plans[o.step]])S.plans[o.step]=plan; else plan=S.plans[o.step]; SEA.plan=plan; try{ planPreKeep(o.step,SEA.half,g) }catch(e){}
  startLive(g,o.step,0);
  if(o.t)return !!live;
  if(!live||live.done||!live.ask||Math.abs(live.ask.mine-live.ask.theirs)>OPN_LIM[SPORT.id]){ opnDrop(); return false }
  return true }
/* nothing has been played: the season starts at the first whistle */
function opnDrop(){ if(live){ if(live.timer)clearTimeout(live.timer); live.done=true; const k=live.ckey; ["calls","callAuto","planMid"].forEach(f=>{ if(S[f])delete S[f][k] }); live=null } S.liveAt=null; S.open=null; liveAway=false }
/* the plays you call are seen; your own setting comes back with the final whistle */
function opnTake(){ const o=S.open; o.t=1; o.n=(live.eng.log||[]).length; o.hl=S.highlights||""; if(!/^(full|off)$/.test(S.highlights||""))S.highlights=SPORT.id==="basketball"?"full":"all" /* (not baseball's: a minute and a half went by between two calls) */; if(live&&live.ask)live.ask.at=Date.now(); tally("play"); sfx("start"); save(); render(); try{ window.scrollTo(0,0) }catch(e){} }
function opnEnd(){ const o=S.open; if(o&&o.hl!==undefined){ if(o.hl)S.highlights=o.hl; else delete S.highlights; delete o.hl; setTimeout(()=>{ try{ window.scrollTo(0,0) }catch(e){} },0) } }
/* what was decided before you took over is not on your record: the reads of the first part of the game, and the scouting report */
function opnMine(L){ const o=S.open; return opnLive()&&o.t?L.filter((x,i)=>i>=(o.n||0)&&x.k!=="prep"):L }
function opnGame(step){ const o=S&&S.open; return !!(o&&o.t&&o.y===SEA.year&&step===o.step) }
/* the clock as the call gives it (football's stands inside a drive), or the stretch's */
function opnLeft(){ const l=live.drives[live.drives.length-1]; if(SPORT.id!=="football")return l&&l.left||0;
  const A=live.ask&&live.ask.dp||{}; if(A.sec!=null)return A.sec; const n=live.drives.length+(A.k==="fourth"||A.k==="two"?0.7:0), q=/(\d+):(\d\d)/.exec((/(\d+:\d\d) left/.exec(A.b||"")||[])[1]||A.clk||fbClock(live.ask?live.ask.q:4,n,DRIVES_PER_TEAM*2)); return q?+q[1]*60+ +q[2]:l&&l.left||0 }

/* ---- the card ---- */
function opnCard(){ if(!opnWait()||!live.ask)return false; const a=live.ask, D=live.drives, me=S.myTeam, op=opponentOf(live.g), n=/^(football|soccer)$/.test(SPORT.id)?"day":"night";
  el("app").innerHTML=`<div class="momwrap opn"><div class="kicker">Opening ${n} &middot; at home</div><h2 class="introh">You're in charge</h2>
    <p>${esc(possName(me))} head coach has just walked out, in the middle of the game. You were an assistant ten minutes ago. Now every call is yours.</p>
    <div class="mboard"><span style="color:${teamInk(me)}">${esc(me)}<b>${a.mine}</b></span><span style="color:${teamInk(op)}">${esc(op)}<b>${a.theirs}</b></span></div>
    <div class="msit">${opnCap(opnSit(a.mine,a.theirs))}, ${opnClock(D.length,opnLeft())}</div>
    <button class="advance" id="opngo">Take over</button><button class="introskip wide" id="opnfull">Coach it from the start instead</button></div>`;
  el("opngo").onclick=opnTake; el("opnfull").onclick=()=>{ opnDrop(); save(); render(); try{ window.scrollTo(0,0) }catch(e){} }; return true }
function opnCap(s){ return s[0].toUpperCase()+s.slice(1) }
/* a career left on the card, opened again: back to the card */
function opnResume(){ const o=typeof S!=="undefined"&&S&&S.open; if(!o||o.t||live||S.title||!S.myTeam||!SEA)return false; if(!opnBegin()){ S.open=null; return false } return opnCard() }
function opnNote(){ return opnLive()&&!(live.replay||[]).some((x,i)=>!((S.callAuto||{})[live.ckey]||[]).includes(i))?`<div class="mark guide"><b>Your first call.</b> Read what they're doing, then tap what you want your team to do. The game plays on from there.</div>`:"" }

/* ---- the job, a piece at a time ---- */
function opnHub(my,rk,co,inj){ const st=opnStage(); if(!st)return null; const g=opnLast(my), won=g&&g[0]>g[1], drew=g&&g[0]===g[1];
  const say=st===1?`<b>The job is yours.</b> ${won?"You won it, and they've seen enough.":drew?"You kept them in it, and they've seen enough.":"It got away, but they liked what they saw."} You coach ${esc(my)} from here: this season, and as many after it as you can keep the job.`
    :`<b>Now the rest of the job.</b> The press want a word after games, and your players' fitness and form are below. You can leave any of it to your staff.`;
  const how=st===1?`<p>Next is a full game. <b>Play</b> stops for your calls, and <b>Sim game</b> leaves them to your assistant.</p>`:"";
  const top=reveal==="half"?"":`<div class="mark opnjob">${say}${how}</div>`; let h="";
  if(!wide)h+=teamCardHTML(my,rk,co); if(reveal==="half")return [top,h];
  if(st>1)h+=attentionHTML(my)+injuryHTML(inj,my);
  if(!wide)h+=nextUpHTML(my,rk);
  if(st>1||wide)h+=starsHTML(my);
  return [top,h+`<div class="opnmore"><button class="introskip wide" id="opnall">Show everything</button></div>`] }
function opnLast(my){ for(let i=SEA.weeks.length-1;i>=0;i--){ const g=SEA.weeks[i]&&SEA.weeks[i].games.find(x=>x.home===my||x.away===my); if(g)return g.home===my?[g.hp,g.ap]:[g.ap,g.hp] } return null }
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("click",e=>{ if(e.target&&e.target.id==="opnall"&&S&&S.open){ S.open.all=1; save(); render() } });
