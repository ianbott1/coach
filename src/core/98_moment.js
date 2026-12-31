/* ============ The Moment (28 December 2026; Ian: "1 2 and 4 sounds good") ============
   The end of a tight game, outside any career: you take the bench with the game already on, make every call that is left, and watch it finish. One a day, the same for everybody, and a set of twenty in each sport.

   It is the match engine itself, nothing written for it: a world made from one fixed seed, one game with one fixed seed, played by the assistant up to the moment (as a match you come back to is played up to where you left it) and by
   you from there. The dice are fixed too, so the same calls always end the same way and different ones may not: every one in MOMENTS (src/leagues/<lg>/98_mdata.js, made by tools/moments.js) is lost if it is all left to the assistant, and
   can be won. The numbers in it hold for the engine they were found on: make them again whenever ENGINE_NOW moves (test/moment.js says so).

   MOM is the whole of its state. While it is on, nothing is saved: the career slots are not read, written or marked. What is kept is one small record of its own (coach_moment_<lg>). */
let MOM=null;
function momOn(){ return !!MOM }
function momHas(){ return typeof MOMENTS!=="undefined"&&!!MOMENTS&&MOMENTS.day.length>0 }
/* a row: [home, away, side you have (0 home, 1 away), seed, stretches played when you take over, score home, away, clock (football: seconds left), whose ball (football: 1 yours), how many in 100 sets of calls win it, how it ends if it is left alone: yours, theirs] */
function momRow(id){ const r=id.k==="d"?MOMENTS.day[((id.n%MOMENTS.day.length)+MOMENTS.day.length)%MOMENTS.day.length]:MOMENTS.set[id.n]; if(!r)return null;
  const [h,a,sd,seed,at,sh,sa,clk,ball,odds,dm,dt]=r;
  return {id:id, g:{home:NAMES[h],away:NAMES[a],w:0}, me:NAMES[sd?a:h], opp:NAMES[sd?h:a], side:sd, seed:seed, at:at, mine:sd?sa:sh, theirs:sd?sh:sa, clk:clk, ball:ball, odds:odds, alone:[dm,dt]} }
function momToday(){ const d=new Date(); return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,1))/864e5) }
function momDate(n){ return new Date(Date.UTC(2026,11,1)+n*864e5).toLocaleDateString(undefined,{month:"long",day:"numeric",timeZone:"UTC"}) }
function momKey(id){ return id.k+id.n }
/* what you have done: {won: {d28:[tries, mine, theirs, marks]}, tries: {d28: 2}} */
const MOM_STORE="coach_moment_"+LEAGUE.id;
function momRead(){ try{ const v=JSON.parse(localStorage.getItem(MOM_STORE)||"null"); if(v&&v.won&&v.tries)return v }catch(e){} return {won:{},tries:{}} }
function momWrite(v){ try{ localStorage.setItem(MOM_STORE,JSON.stringify(v)) }catch(e){} }
/* days in a row, up to today, or to yesterday while today's is still to be won */
function momStreak(v){ let n=momToday(), k=0; if(!v.won["d"+n])n--; while(v.won["d"+n]){ k++; n-- } return k }

/* ---- in words ---- */
function momClock(m){ const s=SPORT.id;
  if(s==="football")return `${Math.floor(m.clk/60)}:${String(m.clk%60).padStart(2,"0")} left`;
  if(s==="baseball")return m.at>=8?"into the 9th":"into the 8th";
  if(s==="soccer")return `${m.at*5} minutes gone`;
  const min=(LEAGUE.id==="nba"?6:5)*(SEGS-m.at); return `${min}:00 left` }
function momScore(m){ const d=m.mine-m.theirs; return d?(d<0?"Down ":"Up ")+Math.abs(d):"Level" }
function momBall(m){ return SPORT.id==="football"?(m.ball?", your ball":", their ball"):"" }
function momSit(m){ return `${momScore(m)}, ${momClock(m)}${momBall(m)}` }
/* how hard, in words: never the number */
function momHard(m){ return m.odds>=45?"Fair chance":m.odds>=28?"Hard":m.odds>=14?"Very hard":"Next to nothing" }
function momWant(m){ const d=m.mine-m.theirs; return d>0?"They are coming. Leave it to your assistant and this one gets away.":d<0?"Leave it to your assistant and this one is lost.":"Leave it to your assistant and they win it." }

/* ---- in and out ---- */
function momOpen(id){ MOM={scr:"menu"}; if(id)MOM.pick=id; render(); try{ window.scrollTo(0,0) }catch(e){} }
function momQuit(){ momDrop(); MOM=null; try{ if(/^#moment/.test(location.hash))history.replaceState(null,"",location.pathname+location.search) }catch(e){} toTitle(); S._slots=null; render() }
function momDrop(){ if(typeof live!=="undefined"&&live){ if(live.timer)clearTimeout(live.timer); live.done=true; live=null } liveAway=false; PLAN_ARM=null; try{ if(typeof hlSkip==="function"&&typeof HL!=="undefined"&&HL.cur)hlSkip() }catch(e){} try{ if(typeof voxHush==="function")voxHush() }catch(e){} }
function momWarm(m){ MOM.id=m.id; MOM.m=m; MOM.calls=[]; MOM.res=null; MOM.cmp=null; MOM.tried=0; MOM.scr="load"; render(); const M=MOM;
  /* two pictures first, so that the screen says what it is doing while the world is made */
  const go=()=>{ if(MOM===M&&M.m===m)momPlay(m) }; if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>setTimeout(go,30)); else setTimeout(go,30) }
function momWorld(team){ const keep=S&&{sound:S.sound,music:S.music,highlights:S.highlights,watchSpeed:S.watchSpeed,liveWP:S.liveWP,caller:S.caller};
  newDynasty(team,MOMENTS.w,"You"); if(keep)Object.keys(keep).forEach(k=>{ if(keep[k]!==undefined)S[k]=keep[k] }); S.guide=false; if(S.highlights!=="off")S.highlights="full" /* every play you call is seen (31 December 2026) */ }
function momPlay(m){ momDrop(); momWorld(m.me); plan="balanced"; MOM.scr="live"; MOM.calls=[]; startLive(m.g,SEA.step,0) }

/* a try counts from its first call, so that walking out of one that is going wrong is a try too (30 December 2026) */
function momTried(){ if(MOM.tried)return; MOM.tried=1; const id=MOM.id||(MOM.m&&MOM.m.id); if(!id)return; const v=momRead(), k=momKey(id); if(!v.won[k]){ v.tries[k]=(v.tries[k]||0)+1; momWrite(v) } }

/* ---- against everybody else (30 December 2026; Ian: "Yes let's do those") ----
   After today's: "You did better than 72% of coaches today." The service is tools/moment-worker, apart from the play counter: it keeps how many coaches won each day's on which try, and answers with that. What is said is worked out here.
   What goes: a random number made for this one Moment and never used again (it can't be tied to another day, or to the play counter), the game, the day, and the try it was won on, 0 if it has not been won. "Don't count me" sends none of it, and
   only reads the totals. Better means won in fewer tries; the score doesn't count. The published site alone asks (tallyOn), and an answer that is late, wrong or never comes leaves the screen as it is without it. */
/* off since 31 December 2026: Ian wants a new format first, and the service was never made. Nothing is asked, sent or shown while it is */
const MOMC={on:false,url:"https://coach-moment.limitless-game.workers.dev/r",few:20,wait:5000,got:{}};
function momCmpDay(id){ return MOMC.on&&!!id&&id.k==="d"&&id.n>=momToday()-1&&id.n<=momToday()+1 }
/* the try it was won on (ten is ten or more), 0 tried and not won, null not tried */
function momBin(id){ const v=momRead(), k=momKey(id); return v.won[k]?Math.min(10,Math.max(1,v.won[k][0]|0)):v.tries[k]?0:null }
/* c: how many won it on each try, c[0] have not. me: which of them is this browser, -1 none. b: how this browser did. Returns the words, and the share it beat when there is one to tell */
function momCmpSay(c,me,b,today){ const o=c.slice(); if(me>=0&&o[me]>0)o[me]--; const n=o.reduce((a,x)=>a+x,0), when=today?" today":" so far"; if(n<MOMC.few)return {t:today?"Too few coaches have finished today's to compare yet. Look again later.":"",pct:0};
  const won=n-o[0], share=100*won/n, W=won===n?"Every other coach":share<1?"Fewer than 1% of coaches":Math.floor(share)+"% of coaches";
  if(!b)return {t:won?`${W} ${won===n?"has":"have"} won it${when}.`:`Nobody has won it${today?" yet today":" so far"}.`,pct:0};
  const less=o[0]+o.slice(b+1).reduce((a,x)=>a+x,0), pct=Math.floor(100*less/n);
  if(less===n)return {t:`You did better than every other coach${when}.`,pct:100};
  if(pct<1)return {t:b===1?`Nobody has done better${when}: nearly everybody won it on the first try.`:`${W} ${won===n?"has":"have"} won it${when}, and so have you.`,pct:0};
  return {t:`You did better than ${pct}% of coaches${when}.${b===1?" The rest won it on the first try too.":""}`,pct:pct} }
async function momCmpAsk(id){ try{ if(!tallyOn()||!momCmpDay(id))return null; const b=momBin(id), k=momKey(id), h=MOMC.got[k]; if(b==null)return null; if(h&&h.b===b&&Date.now()-h.at<60000)return h.p;
    const p=(async()=>{ let v=momRead(), q=(v.cmp||{})[k]; const say=!localStorage.getItem(TALLY.off)&&!(q&&q.b===b);
      if(say&&!q){ v.cmp=Object.keys(v.cmp||{}).filter(x=>+x.slice(1)>=momToday()-2).reduce((a,x)=>(a[x]=v.cmp[x],a),{}); v.cmp[k]=q={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join(""),me:-1}; momWrite(v) }
      const kept=say&&((momRead().cmp||{})[k]||{}).id===q.id;   /* a browser that keeps nothing would be somebody new every time: it reads, and is not counted */
      const A=new AbortController(), T=setTimeout(()=>A.abort(),MOMC.wait); let j; try{ const r=await fetch(MOMC.url+(kept?"":"?g="+LEAGUE.id+"&n="+id.n),Object.assign({credentials:"omit",referrerPolicy:"no-referrer",signal:A.signal},kept?{method:"POST",body:[q.id,LEAGUE.id,id.n,b].join(" ")}:{})); if(!r.ok)return null; j=await r.json() }finally{ clearTimeout(T) }
      if(!j||!Array.isArray(j.c)||j.c.length!==11||!j.c.every(x=>Number.isInteger(x)&&x>=0))return null;
      if(kept){ v=momRead(); if(v.cmp&&v.cmp[k]){ const me=Number.isInteger(j.me)&&j.me>=-1&&j.me<=10?j.me:-1; v.cmp[k].me=me; if(me===b)v.cmp[k].b=b; momWrite(v); q=v.cmp[k] } }
      return momCmpSay(j.c,q?q.me:-1,b,id.n===momToday()) })().catch(()=>null);
    MOMC.got[k]={b:b,at:Date.now(),p:p}; const z=await p; if(!z&&MOMC.got[k]&&MOMC.got[k].p===p)delete MOMC.got[k]; return z }catch(e){ return null } }
/* its line on a screen: the room is kept from the start, so nothing moves under a thumb when the words arrive */
function momCmpHTML(id){ return tallyOn()&&momCmpDay(id)&&momBin(id)!=null?`<p class="mcmp" id="mcmp" data-k="${momKey(id)}" role="status">${MOM.cmp&&MOM.cmp.k===momKey(id)?esc(MOM.cmp.t):""}</p>`:"" }
function momCmpFill(id){ if(!el("mcmp"))return; const M=MOM, k=momKey(id); momCmpAsk(id).then(z=>{ if(!z||MOM!==M||M.scr==="live"||M.scr==="load")return; M.cmp={k:k,t:z.t,pct:z.pct}; const o=el("mcmp"); if(o&&o.dataset.k===k&&o.textContent!==z.t)o.textContent=z.t }).catch(()=>{}) }

/* ---- the end of it (core 99 finishLive hands over here in place of the season) ---- */
function momMarks(P){ const near=(L,h)=>L.find(x=>x&&x.h===h&&!x._m&&(x._m=1)), R=(P.reads||[]).map(x=>Object.assign({},x)), I=(P.impact||[]).map(x=>Object.assign({},x));
  return MOM.calls.map(c=>{ if(c.asst)return 0; const r=near(R,c.h); if(r&&readGraded(r))return r.right?1:readFair(r)?0:-1;
    const i=near(I,c.h); if(i){ const k=callClarity(i); return k>3?1:k<-3?-1:0 }
    if(r&&r.rk&&r.pick!=null){ const v=Object.values(r.rk), me=r.rk[r.pk!==undefined?r.pk:r.pick]; if(me!=null){ const mx=Math.max(...v); return mx-Math.min(...v)<=3?0:mx-me<=3?1:mx-me>7?-1:0 } }
    return 0 }) }
/* how far past the end it went, in the sport's own words, from what was played: football's overtime was on no record the card read, so 39-41 looked like a wrong score (Instinct, 30 December 2026) */
function momOver(D){ const L=(D||[]).filter(Boolean), last=L[L.length-1]||{}, n=LEAGUE.id==="mlb"?0:LEAGUE.id==="epl"?+L.some(d=>d.ot):LEAGUE.id==="cfb"?Math.ceil(L.filter(d=>d.ot).length/2):LEAGUE.id==="nfl"?+L.some(d=>d.ot):typeof SEGS!=="undefined"?L.filter(d=>d.seg>=SEGS&&!d.so).length:0;
  if(LEAGUE.id==="mlb")return last.seg>=SEGS?`${last.seg+1} innings`:""; return !n?"":LEAGUE.id==="epl"?"extra time":n>1&&LEAGUE.id!=="nhl"?`${n<10?["","","two","three","four","five","six","seven","eight","nine"][n]:n} overtimes`:"overtime" }
function momEnd(P){ const m=MOM.m, k=momKey(m.id), v=momRead(), won=P.mine>P.theirs||(P.mine===P.theirs&&P.pens==="mine");
  const marks=momMarks(P); if(!v.won[k]&&!MOM.tried)v.tries[k]=(v.tries[k]||0)+1; const tries=v.won[k]?v.won[k][0]:v.tries[k], first=won&&!v.won[k];
  if(first){ v.won[k]=[tries,P.mine,P.theirs,marks]; delete v.tries[k] } momWrite(v);
  MOM.res={won:won,mine:P.mine,theirs:P.theirs,ot:P.ot,over:momOver(P.drives),so:P.so||(P.pens?1:0),pens:P.pens,marks:marks,tries:tries,first:first,streak:momStreak(v)}; MOM.scr="result"; live=null; liveAway=false; render(); try{ window.scrollTo(0,0) }catch(e){} }
const MOM_SQ={"1":"\u{1F7E9}","0":"\u2B1C","-1":"\u{1F7E5}"};
function momNth(n){ return n===1?"first try":n===2?"second try":n===3?"third try":"try "+n }
function momLink(id){ let b="https://ianbott1.github.io/coach/"+momPage(); try{ if(/^https?:/.test(location.protocol))b=location.origin+location.pathname }catch(e){} return b+"?from=friend#moment-"+(id.k==="s"?"s"+(id.n+1):id.n) }
function momPage(){ return {cfb:"football-coach.html",nfl:"football-coach-pro.html",ncaab:"basketball-coach.html",nba:"basketball-coach-pro.html",nhl:"hockey-coach-pro.html",epl:"soccer-coach.html",mlb:"baseball-coach-pro.html"}[LEAGUE.id]||"" }
function momShareText(){ const m=MOM.m, r=MOM.res; return [`The Moment: ${LEAGUE.text.gameName||LEAGUE.text.eyebrow||SPORT.word}, ${m.id.k==="d"?momDate(m.id.n):"No. "+(m.id.n+1)}`,
  `${m.me}. ${momSit(m)}.`, `${r.won?"Won":"Lost"} ${r.mine}-${r.theirs}${r.over&&!r.pens&&!r.so?(/innings/.test(r.over)?" in ":" after ")+r.over:""}${r.won?", "+momNth(r.tries):""} ${r.marks.map(x=>MOM_SQ[x]).join("")}`.trim(), ...(r.won&&MOM.cmp&&MOM.cmp.k===momKey(m.id)&&MOM.cmp.pct?[MOM.cmp.pct===100?"Better than every other coach so far":`Better than ${MOM.cmp.pct}% of coaches so far`]:[]), momLink(m.id)].join("\n") }
async function momShare(){ const t=momShareText(); try{ if(navigator.share&&(navigator.maxTouchPoints||0)>0){ await navigator.share({text:t}); return "Shared" } }catch(e){ if(e&&e.name==="AbortError")return "Not shared" }
  try{ await navigator.clipboard.writeText(t); return "Copied: paste it anywhere" }catch(e){ return "The clipboard is blocked here" } }

/* ---- the screens: the menu, the wait, the result. The game itself is the live screen as it always is ---- */
function momTitleHTML(){ if(!momHas())return ""; const m=momRow({k:"d",n:momToday()}), v=momRead(), w=v.won["d"+m.id.n], s=momStreak(v);
  return `<button class="momcard" id="momopen"><span class="mk">The Moment ${s>1?`&middot; ${s} days running`:"&middot; today"}</span><span class="mt">${esc(m.me)}. ${esc(momSit(m))}.</span><span class="ms">${w?`You won it ${w[1]}-${w[2]}. A new one tomorrow.`:"Every call left is yours. Win it."}</span></button>` }
function momBoard(m,mine,theirs){ return `<div class="mboard"><span style="color:${teamInk(m.me)}">${esc(m.me)}<b>${mine}</b></span><span style="color:${teamInk(m.opp)}">${esc(m.opp)}<b>${theirs}</b></span></div>` }
function momCard(m,v,head){ const w=v.won[momKey(m.id)], t=v.tries[momKey(m.id)]||0;
  return `<div class="mcard"><div class="mk">${head}</div>${momBoard(m,m.mine,m.theirs)}<div class="msit">${esc(momSit(m))}</div><p>You coach ${esc(m.me)}${m.side?", on the road":", at home"}. ${momWant(m)}</p>
    <div class="mk">${momHard(m)}${w?` &middot; won ${w[1]}-${w[2]}, ${momNth(w[0])}`:t?` &middot; ${t} ${t===1?"try":"tries"} so far`:""}</div>${momCmpHTML(m.id)}
    <button class="advance" data-momgo="${m.id.k}${m.id.n}">${w?"Play it again":t?"Try again":"Take over"}</button></div>` }
function momId(s){ return s==null?null:{k:s[0],n:+s.slice(1)} }
function momView(){
  if(!MOM)return false; if(MOM.scr==="live")return !(live&&!live.done);   /* (between the whistle and the result nothing is drawn: the last picture stays) */
  const app=el("app"), v=momRead(), shell=(k,b)=>{ app.innerHTML=`<div class="momwrap"><button class="skip small" id="mback">&larr; ${MOM.scr==="menu"?"Title screen":"All the moments"}</button><div class="kicker">${k}</div>${b}</div>`; const x=el("mback"); if(x)x.onclick=()=>{ if(MOM.scr==="menu")momQuit(); else { MOM.scr="menu"; MOM.pick=null; render() } };
    document.querySelectorAll("[data-momgo]").forEach(q=>q.onclick=()=>{ const m=momRow(momId(q.dataset.momgo)); if(m)momWarm(m) });
    document.querySelectorAll("[data-mompick]").forEach(q=>q.onclick=()=>{ MOM.pick=momId(q.dataset.mompick); MOM.scr="menu"; render(); try{ window.scrollTo(0,0) }catch(e){} }) };
  const m=MOM.m;
  if(MOM.scr==="load"){ shell("The Moment",`${momBoard(m,m.mine,m.theirs)}<div class="msit">${esc(momSit(m))}</div><p class="mwait" role="status">Getting to the ground&hellip;</p>`); return true }
  if(MOM.scr==="result"){ const r=MOM.res, next=m.id.k==="s"&&m.id.n+1<MOMENTS.set.length?m.id.n+1:null, cmp=r.first||!r.won&&!momRead().won[momKey(m.id)], W={"1":["Good call","g"],"0":["Level",""],"-1":["Costly","b"]};
    shell(m.id.k==="d"?"The Moment &middot; "+momDate(m.id.n):"The Moment &middot; No. "+(m.id.n+1),`<h2 class="mres ${r.won?"w":"l"}">${r.won?"You won it.":r.mine===r.theirs&&!r.pens?"It finished level.":"It got away."}</h2>${momBoard(m,r.mine,r.theirs)}
      <div class="msit">${esc(momSit(m))}, when you took over${r.pens?`. ${r.pens==="mine"?"Won":"Lost"} on penalties`:r.so?". It went to a shootout":r.over?`. It went to ${r.over}`:r.ot?". It went to overtime":""}</div>
      ${r.won?`<p>${r.first?`Won on the ${momNth(r.tries).replace(/^try (\d+)$/,"$1th try")}. `:""}Left alone, your assistant loses it ${m.alone[0]}-${m.alone[1]}.${r.first&&r.streak>1?` That is ${r.streak} days running.`:""}</p>`:`<p>The bounces are the same every time, for everybody. The calls are yours: other calls, another ending. There is a way to win it.</p>`}${cmp?momCmpHTML(m.id):""}
      ${MOM.calls.length?`<div class="mcalls">${MOM.calls.map((c,i)=>`<div><span class="mcm ${W[r.marks[i]][1]}">${W[r.marks[i]][0]}</span><span>${esc(c.h)}<small>${esc(c.l)}</small></span></div>`).join("")}</div>`:""}
      ${(A=>r.won?A[1]+A[0]:A[0]+A[1])([`<button class="${r.won?"introskip wide":"advance"}" data-momgo="${momKey(m.id)}">${r.won?"Play it again":"Try again"}</button>`,`<button class="${r.won?"advance":"introskip wide"}" id="mshare">Share it</button>`])}
      ${next!=null?`<button class="introskip wide" data-mompick="s${next}">Next: ${esc(momSit(momRow({k:"s",n:next})))}</button>`:""}<div class="mk" id="msaid" role="status"></div>`);
    if(cmp)momCmpFill(m.id); const sh=el("mshare"); if(sh)sh.onclick=async()=>{ const s=await momShare(), o=el("msaid"); if(o)o.textContent=s }; return true }
  const today=momToday(), n=MOMENTS.set.filter((x,i)=>v.won["s"+i]).length, s=momStreak(v), P=MOM.pick&&momRow(MOM.pick)&&!(MOM.pick.k==="d"&&MOM.pick.n===today)?momRow(MOM.pick):null;
  shell(esc(String(LEAGUE.text.gameName||SPORT.word).replace(/ Coach$/,"")),`<h2 class="introh">The Moment</h2><p>The end of a tight game, with every call that is left yours to make. Nothing here touches a career.</p>
    ${P?momCard(P,v,P.id.k==="d"?momDate(P.id.n):"No. "+(P.id.n+1)):momCard(momRow({k:"d",n:today}),v,`Today, ${momDate(today)}${s>1?` &middot; ${s} days running`:""}`)}
    ${P?`<button class="introskip wide" data-mompick="d${today}">Today's</button>`:""}
    <div class="grouphead" style="padding-left:0">The twenty${n?` &middot; ${n} won`:""}</div><p>From a fair chance to next to nothing. Any order.</p>
    <div class="mlist">${MOMENTS.set.map((x,i)=>{ const q=momRow({k:"s",n:i}), w=v.won["s"+i]; return `<button class="mrow${w?" won":""}" data-mompick="s${i}"${P&&P.id.k==="s"&&P.id.n===i?' aria-current="true"':""}><span class="mn">${w?"&#10003;":i+1}</span><span>${esc(momSit(q))}<small>${esc(q.me)} ${q.side?"at":"v"} ${esc(q.opp)} &middot; ${w?`won ${w[1]}-${w[2]}, ${momNth(w[0])}`:momHard(q)}</small></span></button>` }).join("")}</div>`); momCmpFill(P?P.id:{k:"d",n:today});
  return true }
/* a link opens the moment it names: #moment, #moment-28 (a day), #moment-s7 (one of the twenty) */
function momHash(){ try{ const q=/^#moment(?:-(s?)(\d+))?$/.exec(location.hash||""); if(!q||!momHas())return false; let id=null;
  if(q[2]!==undefined){ id=q[1]?{k:"s",n:+q[2]-1}:{k:"d",n:+q[2]}; if(q[1]?!MOMENTS.set[id.n]:id.n>momToday()+1)id=null } momOpen(id); return true }catch(e){ return false } }
