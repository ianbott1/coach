/* ============ The Moment (28 December 2026; the format is Ian's of 30 December) ============
   One situation a day in each sport, outside any career and the same for everybody: the end of a tight game, with every call that is left yours to make. Your first go is the one that counts and gives a score out of 1,000: 600 for the result, 400
   for the calls. Your best five days make your week, and the week has a leaderboard for each sport (98_momboard.js). After it is scored it can be played again as often as you like, for nothing.

   It is the match engine itself, nothing written for it: a world made from one fixed seed, one game with one fixed seed, played by the assistant up to the moment (as a match you come back to is played up to where you left it) and by
   you from there. The dice are fixed too, so the same calls always end the same way and different ones may not: every one in MOMENTS (src/leagues/<lg>/98_mdata.js, made by tools/moments.js) is lost if it is all left to the assistant, and
   somebody guessing wins between a fifth and two thirds of the time. The numbers in it hold for the engine they were found on: make them again whenever ENGINE_NOW moves (test/moment.js says so).

   MOM is the whole of its state. While it is on, nothing is saved: the career slots are not read, written or marked. What is kept is one small record of its own (coach_moment_<lg>), and in it the scored go while it is on, so that a page that
   closes halfway takes nobody's go away. */
let MOM=null;
function momOn(){ return !!MOM }
function momHas(){ return typeof MOMENTS!=="undefined"&&!!MOMENTS&&MOMENTS.day.length>0 }
/* a row: [home, away, side you have (0 home, 1 away), seed, stretches played when you take over, score home, away, clock (football: seconds left), whose ball (football: 1 yours), how many in 100 sets of calls win it, how it ends if it is left alone: yours, theirs; about how many calls there are] */
function momRow(id){ const L=MOMENTS.day.length, r=MOMENTS.day[((id.n%L)+L)%L]; if(!r)return null;
  const [h,a,sd,seed,at,sh,sa,clk,ball,odds,dm,dt,nc]=r;
  return {id:id, g:{home:NAMES[h],away:NAMES[a],w:0}, me:NAMES[sd?a:h], opp:NAMES[sd?h:a], side:sd, seed:seed, at:at, mine:sd?sa:sh, theirs:sd?sh:sa, clk:clk, ball:ball, odds:odds, alone:[dm,dt], nc:nc||8} }
function momToday(){ const d=new Date(); return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,1))/864e5) }
function momDate(n){ return new Date(Date.UTC(2026,11,1)+n*864e5).toLocaleDateString(undefined,{month:"long",day:"numeric",timeZone:"UTC"}) }
function momKey(id){ return "d"+id.n }
/* the weeks run from Monday to Sunday: day 6 is Monday 7 December 2026 */
function momWeek(n){ return Math.floor((n+1)/7) }
function momWeekDays(w){ return Array.from({length:7},(x,i)=>w*7-1+i) }
/* what you have done: {day: {30: {s:score, r:the result's part, c:the calls' part, m, t:the final score, k:[marks], a:your answers}}, fun: {30:[goes for nothing, won]}, go: the scored one while it is on}. won and tries are the format before this one: kept, and only
   read for the days in a row */
const MOM_STORE="coach_moment_"+LEAGUE.id;
function momRead(){ let v=null; try{ v=JSON.parse(localStorage.getItem(MOM_STORE)||"null") }catch(e){} v=v&&typeof v==="object"?v:{}; ["day","fun","won"].forEach(k=>{ if(!v[k]||typeof v[k]!=="object")v[k]={} }); return v }
function momWrite(v){ try{ localStorage.setItem(MOM_STORE,JSON.stringify(v)) }catch(e){} }
/* days in a row that you have played, up to today, or to yesterday while today's is still to come */
function momStreak(v){ const h=n=>v.day[n]||v.won["d"+n]; let n=momToday(), k=0; if(!h(n))n--; while(h(n)){ k++; n-- } return k }
/* your week: the best five days added up */
const MOM_BEST=5;
function momTotal(v,w){ const D=momWeekDays(w).map(n=>v.day[n]).filter(Boolean).map(x=>x.s).sort((a,b)=>b-a); return {t:D.slice(0,MOM_BEST).reduce((a,x)=>a+x,0),n:D.length} }

/* ---- in words ---- */
function momClock(m){ const s=SPORT.id;
  if(s==="football")return `${Math.floor(m.clk/60)}:${String(m.clk%60).padStart(2,"0")} left`;
  if(s==="baseball")return "into the "+(["7th","8th","9th"][m.at-6]||"9th");
  if(s==="soccer")return `${m.at*5} minutes gone`;
  const min=(LEAGUE.id==="nba"?6:5)*(SEGS-m.at); return `${min}:00 left` }
function momScore(m){ const d=m.mine-m.theirs; return d?(d<0?"Down ":"Up ")+Math.abs(d):"Level" }
function momBall(m){ return SPORT.id==="football"?(m.ball?", your ball":", their ball"):"" }
function momSit(m){ return `${momScore(m)}, ${momClock(m)}${momBall(m)}` }
/* how hard, in words: never the number */
function momHard(m){ return m.odds>=50?"Fair chance":m.odds>=33?"Hard":"Very hard" }
function momWant(m){ const d=m.mine-m.theirs; return d>0?"They are coming. Leave it to your assistant and this one gets away.":d<0?"Leave it to your assistant and this one is lost.":"Leave it to your assistant and they win it." }

/* ---- in and out ---- */
function momOpen(id){ MOM={scr:"menu"}; if(id)MOM.pick=id; render(); try{ window.scrollTo(0,0) }catch(e){} }
function momQuit(){ momDrop(); MOM=null; try{ if(/^#moment/.test(location.hash))history.replaceState(null,"",location.pathname+location.search) }catch(e){} toTitle(); S._slots=null; render() }
function momDrop(){ if(typeof live!=="undefined"&&live){ if(live.timer)clearTimeout(live.timer); live.done=true; live=null } liveAway=false; PLAN_ARM=null; try{ if(typeof hlSkip==="function"&&typeof HL!=="undefined"&&HL.cur)hlSkip() }catch(e){} try{ if(typeof voxHush==="function")voxHush() }catch(e){} }
/* is this the go that counts? Today's, or the one begun before midnight, once */
function momCounts(id,v){ v=v||momRead(); return !v.day[id.n]&&(id.n===momToday()||!!momHeld(id.n,v)) }
/* 60.98 to 60.999 moved nothing in The Moment, so a go begun on 60.97 or later goes on */
function momHeld(n,v){ const g=(v||momRead()).go; return g&&g.n===n&&n>=momToday()-1&&(g.e===MOMENTS.e||/^60\.9(7|8|9|93|95|98)$/.test(g.e)&&MOMENTS.e==="60.999")&&g.seed===momRow({k:"d",n}).seed&&(g.calls||[]).length?g:null }
function momWarm(m){ MOM.id=m.id; MOM.m=m; MOM.calls=[]; MOM.res=null; MOM.from=0; MOM.counts=momCounts(m.id); MOM.go=MOM.counts?momHeld(m.id.n):null; MOM.scr="load"; render(); const M=MOM;
  /* two pictures first, so that the screen says what it is doing while the world is made */
  const go=()=>{ if(MOM===M&&M.m===m)momPlay(m) }; if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>setTimeout(go,30)); else setTimeout(go,30) }
function momWorld(team){ const keep=S&&{sound:S.sound,music:S.music,highlights:S.highlights,watchSpeed:S.watchSpeed,liveWP:S.liveWP,caller:S.caller};
  NEW_ENG=+MOMENTS.e||null; try{ newDynasty(team,MOMENTS.w,"You") }finally{ NEW_ENG=null } if(keep)Object.keys(keep).forEach(k=>{ if(keep[k]!==undefined)S[k]=keep[k] }); S.guide=false; if(!/^(full|off)$/.test(S.highlights))S.highlights=/basketball|baseball/.test(SPORT.id)?"full":"all" /* every play you call is seen (31 December 2026): in basketball and baseball the calls come inside a stretch, and it is the full match that plays up to each of them */ }
function momPlay(m){ momDrop(); momWorld(m.me); plan="balanced"; MOM.scr="live"; MOM.calls=[]; momBack(); startLive(m.g,SEA.step,0) }
/* the scored go, kept as it goes (core 99 save and answerLive come here): a page that closes halfway, or a way out to the menu, is picked up at the call it had reached, with the calls already made */
function momKeep(){ if(!MOM||!MOM.counts||!live||live.done||!MOM.calls.length)return; const k=live.ckey, v=momRead(); if(v.day[MOM.id.n])return;
  v.go={n:MOM.id.n,e:MOMENTS.e,seed:MOM.m.seed,at:Math.max(MOM.m.at,live.drives.length),calls:(S.calls||{})[k]||[],auto:(S.callAuto||{})[k]||[],mid:(S.planMid||{})[k]||null,list:MOM.calls}; momWrite(v) }
function momBack(){ const g=MOM.go, k=callKey(SEA.step); if(!g)return; S.calls={[k]:g.calls.slice()}; S.callAuto={[k]:g.auto.slice()}; if(g.mid)S.planMid={[k]:g.mid}; MOM.calls=g.list.slice(); MOM.from=g.at }


/* ---- the end of it (core 99 finishLive hands over here in place of the season) ---- */
/* what each call was: 2 right, 1 right for what they showed and they fooled you, 0 level, -1 costly, 9 handed to the assistant */
const MOM_PTS={"2":1,"1":0.75,"0":0.5,"-1":0,"9":0.25};
/* why it was marked so, in one line (Instinct, 31 December 2026: no reason was given). A read says what they were in or what he had; any other call is set against what your assistant would have done, or the best there was */
function momWhy(c,r,i,k){ let t=""; const q=x=>`\u201c${String(x).replace(/<[^>]+>/g,"")}\u201d`;
  if(c.v==="normal")return "You left this one to your assistant.";
  if(r&&typeof readText==="function"&&(r.unclear||readGraded(r)||!i))try{ t=String(readText(r)||"").replace(/<[^>]+>/g,"").replace(/(,? and|:) not graded\.$/,".").replace(/^["\u201c][^"\u201d]*["\u201d](,? (?:and|against) |: | was )/,(m,z)=>/was/.test(z)?"It was ":/against/.test(z)?"Against ":"").trim() }catch(e){ t="" }
  if(t&&t.length>150){ const j=t.search(/[.!?] /); if(j>20)t=t.slice(0,j+1) }
  if(!t&&i){ const w=callClarity(i), his=i.def&&i.def!==i.pick?q(i.def):"his way", up=i.alt&&i.altv>=0.03?q(i.alt):"";
    t=w>3?`Better than what your assistant would have done: ${his}.`:w<-3?`${up||(i.def&&i.def!==i.pick?his:"Your assistant's call")} was the better bet here.`:up?`As good as your assistant's, but ${up} was the better bet.`:"It made little difference either way." }
  if(!t)t=k>0?"The best of what there was.":k<0?"There was a better bet here.":"It made little difference either way.";
  return t.charAt(0).toUpperCase()+t.slice(1) }
function momMarks(P){ const near=(L,h,c)=>L.find(x=>x&&(x.h===h||c&&c.k===x.k&&x.pick===c.v&&/^snapd?$/.test(x.k))&&!x._m&&(x._m=1)) /* (football heads a play with the clock on its record, with the spot on its card) */, R=(P.reads||[]).map(x=>Object.assign({},x)), I=(P.impact||[]).map(x=>Object.assign({},x));
  return MOM.calls.map(c=>{ const r=c.v==="normal"?null:near(R,c.h,c), i=c.v==="normal"?null:near(I,c.h), k=mark(c,r,i); c.y=momWhy(c,r,i,k); return k });
  function mark(c,r,i){ if(c.v==="normal")return 9; if(r&&r.unclear&&!r.right&&!/^(prep|read|call)$/.test(r.k)&&!r.waited)return !r.v97||r.fl?1:0; if(r&&readGraded(r))return r.right?2:readFair(r)?0:-1;
    if(i){ const k=callClarity(i); return k>3?2:k<-3?-1:0 }
    if(r&&r.rk&&r.pick!=null){ const v=Object.values(r.rk), me=r.rk[r.pk!==undefined?r.pk:r.pick]; if(me!=null){ const mx=Math.max(...v); return mx-Math.min(...v)<=3?0:mx-me<=3?2:mx-me>7?-1:0 } }
    return 0 } }
/* the score: 600 for a win, 300 level, 100 for a loss by one score; and up to 400 for the calls, on average. Handing the game back after two good calls is no way to 400: at least seven in ten of the calls there usually are have to be yours */
const MOM_NEAR={football:8,basketball:3,hockey:1,soccer:1,baseball:1};
function momScoreOf(won,level,m,t,marks,nc){ const r=won?600:level?300:t-m<=MOM_NEAR[SPORT.id]?100:0, n=Math.max(marks.length,Math.ceil(0.7*(nc||0)),1), c=Math.round(400*marks.reduce((a,x)=>a+MOM_PTS[x],0)/n); return {s:r+c,r,c} }
/* how far past the end it went, in the sport's own words, from what was played: football's overtime was on no record the card read, so 39-41 looked like a wrong score (Instinct, 30 December 2026) */
function momOver(D){ const L=(D||[]).filter(Boolean), last=L[L.length-1]||{}, n=LEAGUE.id==="mlb"?0:LEAGUE.id==="epl"?+L.some(d=>d.ot):LEAGUE.id==="cfb"?Math.ceil(L.filter(d=>d.ot).length/2):LEAGUE.id==="nfl"?+L.some(d=>d.ot):typeof SEGS!=="undefined"?L.filter(d=>d.seg>=SEGS&&!d.so).length:0;
  if(LEAGUE.id==="mlb")return last.seg>=SEGS?`${last.seg+1} innings`:""; return !n?"":LEAGUE.id==="epl"?"extra time":n>1&&LEAGUE.id!=="nhl"?`${n<10?["","","two","three","four","five","six","seven","eight","nine"][n]:n} overtimes`:"overtime" }
function momEnd(P){ const m=MOM.m, n=m.id.n, v=momRead(), pens=P.pens==="mine", won=P.mine>P.theirs||(P.mine===P.theirs&&pens), level=P.mine===P.theirs&&!P.pens;
  const marks=momMarks(P), z=momScoreOf(won,level,P.mine,P.theirs,marks,m.nc), first=MOM.counts&&!v.day[n], k=live&&live.ckey;
  if(first){ v.day[n]={s:z.s,r:z.r,c:z.c,m:P.mine,t:P.theirs,k:marks,a:JSON.stringify([(S.calls||{})[k]||[],(S.planMid||{})[k]||[]])}; Object.keys(v.day).forEach(d=>{ if(+d<n-7)delete v.day[d].a }) } else { const f=v.fun[n]||[0,0]; v.fun[n]=[f[0]+1,f[1]||won?1:0] }
  if(v.go&&v.go.n===n)delete v.go; momWrite(v);
  MOM.res={won,level,mine:P.mine,theirs:P.theirs,ot:P.ot,over:momOver(P.drives),so:P.so||(P.pens?1:0),pens:P.pens,marks,s:z.s,r:z.r,c:z.c,first,day:v.day[n]||null,streak:momStreak(v)}; MOM.scr="result"; live=null; liveAway=false; render(); if(first)momSend(n); try{ window.scrollTo(0,0) }catch(e){} }
const MOM_SQ={"2":"\u{1F7E9}","1":"\u{1F7E8}","0":"\u2B1C","9":"\u2B1C","-1":"\u{1F7E5}"}, MOM_W={"2":["Good call","g"],"1":["Fooled","f"],"0":["Level",""],"9":["Handed over",""],"-1":["Costly","b"]};
function momLink(id){ let b="https://crunchtimecoach.com/"+momPage(); try{ if(/^https?:/.test(location.protocol))b=location.origin+location.pathname }catch(e){} return b+"?from=friend#moment-"+id.n }
function momPage(){ return {cfb:"football-coach.html",nfl:"football-coach-pro.html",ncaab:"basketball-coach.html",nba:"basketball-coach-pro.html",nhl:"hockey-coach-pro.html",epl:"soccer-coach.html",mlb:"baseball-coach-pro.html"}[LEAGUE.id]||"" }
function momShareText(){ const m=MOM.m, r=MOM.res, d=r.day&&!r.first?r.day:null, won=d?d.r===600:r.won, over=!d&&r.over&&!r.pens&&!r.so?(/innings/.test(r.over)?" in ":" after ")+r.over:""; return [`The Moment: ${gameShort()}, ${momDate(m.id.n)}`,
  `${m.me}. ${momSit(m)}.`, `${won?"Won":(d?d.r===300:r.level)?"Drew":"Lost"} ${d?d.m:r.mine}-${d?d.t:r.theirs}${over}${r.first||d?`: ${d?d.s:r.s} points`:""}`, (d?d.k:r.marks).map(x=>MOM_SQ[x]).join(""), momLink(m.id)].join("\n") }
async function momShare(){ const t=momShareText(); try{ if(navigator.share&&(navigator.maxTouchPoints||0)>0){ await navigator.share({text:t}); return "Shared" } }catch(e){ if(e&&e.name==="AbortError")return "Not shared" }
  try{ await navigator.clipboard.writeText(t); return "Copied: paste it anywhere" }catch(e){ return "The clipboard is blocked here" } }

/* ---- the screens: the menu, the wait, the result. The game itself is the live screen as it always is ---- */
function momTitleHTML(){ if(!momHas())return ""; const n=momToday(), m=momRow({k:"d",n}), v=momRead(), d=v.day[n], s=momStreak(v), T=momTotal(v,momWeek(n));
  return `<button class="momcard" id="momopen"><span class="mk">The Moment ${s>1?`&middot; ${s} days running`:"&middot; today"}</span><span class="mt">${esc(m.me)}. ${esc(momSit(m))}.</span><span class="ms">${d?`${d.s} points today${T.n>1?`, ${T.t.toLocaleString()} this week`:""}. A new one tomorrow.`:momHeld(n,v)?"Your go is waiting where you left it.":"About "+m.nc+" calls, one go, a score out of 1,000."}</span></button>` }
function momBoard(m,mine,theirs){ return `<div class="mboard"><span style="color:${teamInk(m.me)}">${esc(m.me)}<b>${mine}</b></span><span style="color:${teamInk(m.opp)}">${esc(m.opp)}<b>${theirs}</b></span></div>` }
function momCard(m,v,head){ const n=m.id.n, d=v.day[n], f=v.fun[n]||[0,0], held=momHeld(n,v), counts=momCounts(m.id,v);
  return `<div class="mcard"><div class="mk">${head}</div>${momBoard(m,m.mine,m.theirs)}<div class="msit">${esc(momSit(m))}</div><p>You coach ${esc(m.me)}${m.side?", on the road":", at home"}. ${momWant(m)}</p>
    <div class="mk">${momHard(m)} &middot; about ${m.nc} calls</div>
    ${d?`<div class="mpts"><b>${d.s}</b><span>points. ${d.r===600?"Won":d.r===300?"Level at":"Lost"} ${d.m}-${d.t}. ${momSq(d.k)}</span></div>`:""}
    <button class="${d?"introskip wide":"advance"}" data-momgo="${n}">${d?"Play it again, not scored":held?"Carry on with your go":counts?"Take over":f[0]?"Play it again":"Play it, not scored"}</button></div>` }
function momSq(k){ return `<i class="msq" aria-label="${k.filter(x=>x===2).length} good calls of ${k.length}">${k.map(x=>`<i class="${MOM_W[x][1]||"n"}"></i>`).join("")}</i>` }
/* the week: seven days, what each was worth, and the best five of them */
function momWeekHTML(v,w){ const D=momWeekDays(w), now=momToday(), T=momTotal(v,w), best=D.filter(n=>v.day[n]).sort((a,b)=>v.day[b].s-v.day[a].s).slice(0,MOM_BEST), sel=MOM.pick?MOM.pick.n:now;
  return `<div class="grouphead" style="padding-left:0">Your week</div><div class="mweek">${D.map((n,i)=>{ const d=v.day[n]; return `<button data-mompick="${n}"${n>now?" disabled":""}${n===sel?' aria-current="true"':""} class="${d?best.includes(n)?"in":"out":""}" aria-label="${momDate(n)}${d?": "+d.s+" points"+(best.includes(n)?"":", not one of your best five"):n>now?", to come":", not played"}"><small>${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small><b>${d?d.s:n>now?"&nbsp;":"&ndash;"}</b></button>` }).join("")}</div>
    <p class="mtot"><b>${T.t.toLocaleString()}</b> ${T.n?`from ${Math.min(T.n,MOM_BEST)} ${T.n===1?"day":"days"}. `:""}Your best five days count, up to 5,000. A new week starts on Monday.</p>` }
function momId(s){ return s==null||s===""?null:{k:"d",n:+s} }
function momRules(){ return `<details class="mrules"><summary>How it is scored</summary><p>Your first go is the one that counts, out of 1,000. Winning is worth 600, ${SPORT.id==="soccer"?"a draw 300, and losing by one goal 100":SPORT.id==="football"&&LEAGUE.id==="nfl"?"a tie after overtime 300, and losing by one score 100":({hockey:"and losing by one goal 100",baseball:"and losing by one run 100",basketball:`and losing by ${MOM_NEAR.basketball} or fewer 100`,football:`and losing by one score (${MOM_NEAR.football} points or fewer) 100`})[SPORT.id]}.${SPORT.id==="soccer"?"":" Level at the end means overtime, and you play it.".replace("overtime",SPORT.id==="baseball"?"extra innings":"overtime")} The other 400 is for your calls: a good call earns all of its share, being fooled by what they showed you most of it, a level one half, a costly one nothing. A call you hand to your assistant earns a quarter.</p><p>The bounces are the same for everybody, so the same calls end the same way for all. Once you have your score you can play it again as often as you like.</p></details>` }
function momView(){
  if(!MOM)return false; if(MOM.sim)return true; if(MOM.as||MOM.scr==="live")return !(live&&!live.done);   /* (between the whistle and the result nothing is drawn: the last picture stays) */
  const app=el("app"), v=momRead(), shell=(k,b)=>{ app.innerHTML=`<div class="momwrap"><button class="skip small" id="mback">&larr; ${MOM.scr==="menu"?"Title screen":"The Moment"}</button><div class="kicker">${k}</div>${b}</div>`; const x=el("mback"); if(x)x.onclick=()=>{ if(MOM.scr==="menu")momQuit(); else { MOM.scr="menu"; MOM.pick=null; render() } };
    document.querySelectorAll("[data-momgo]").forEach(q=>q.onclick=()=>{ const m=momRow(momId(q.dataset.momgo)); if(m)momWarm(m) });
    document.querySelectorAll("[data-mompick]").forEach(q=>q.onclick=()=>{ MOM.pick=momId(q.dataset.mompick); MOM.scr="menu"; render() }); momBoardWire() };
  const m=MOM.m, today=momToday();
  if(MOM.scr==="load"){ shell("The Moment",`${momBoard(m,m.mine,m.theirs)}<div class="msit">${esc(momSit(m))}</div><p class="mwait" role="status">${MOM.go?"Back to where you left it":"Getting to the ground"}&hellip;</p>`); return true }
  if(MOM.scr==="result"){ const r=MOM.res, T=momTotal(v,momWeek(m.id.n));
    shell("The Moment &middot; "+momDate(m.id.n),`<h2 class="mres ${r.won?"w":"l"}">${r.won?"You won it.":r.level?"It finished level.":"It got away."}</h2>${momBoard(m,r.mine,r.theirs)}
      <div class="msit">${esc(momSit(m))}, when you took over${r.pens?`. ${r.pens==="mine"?"Won":"Lost"} on penalties`:r.so?". It went to a shootout":r.over?`. It went to ${r.over}`:r.ot?". It went to overtime":""}</div>
      ${r.first?`<div class="mpts big"><b>${r.s}</b><span>points: ${r.r} for the result, ${r.c} for your calls</span></div><p>${r.won?`Left alone, your assistant loses it ${m.alone[0]}-${m.alone[1]}. `:""}${T.n>1?`That makes ${T.t.toLocaleString()} for the week. `:""}${r.streak>1?`${r.streak} days running.`:""}</p>`
        :`<p>${r.day?`Not scored: your first go, ${r.day.s} points, is the one that counts.`:"Not scored: a day counts only on the day."} ${r.won?`Left alone, your assistant loses it ${m.alone[0]}-${m.alone[1]}.`:"The bounces are the same every time, for everybody. Other calls, another ending: there is a way to win it."}</p>`}
      ${r.first?momBoardHTML(momWeek(m.id.n)):""}
      ${MOM.calls.length?`<div class="mcalls">${MOM.calls.map((c,i)=>`<div><span class="mcm ${MOM_W[r.marks[i]][1]}">${MOM_W[r.marks[i]][0]}</span><span>${esc(c.h)}<small>${esc(c.l)}</small>${c.y?`<small class="mwhy">${esc(c.y)}</small>`:""}</span></div>`).join("")}</div>`:""}
      <button class="advance" id="mshare">Share it</button><button class="introskip wide" data-momgo="${m.id.n}">Play it again, not scored</button>${momRules()}<div class="mk" id="msaid" role="status"></div>`);
    if(r.first)momBoardFill(momWeek(m.id.n)); const sh=el("mshare"); if(sh)sh.onclick=async()=>{ const s=await momShare(), o=el("msaid"); if(o)o.textContent=s }; return true }
  const s=momStreak(v), n=MOM.pick&&MOM.pick.n<=today?MOM.pick.n:today, w=momWeek(n);
  shell(esc(gameShort()),`<h2 class="introh">The Moment</h2><p>One situation a day, the same for everybody: the end of a tight game, with every call that is left yours to make. Your first go counts.</p>
    ${momCard(momRow({k:"d",n}),v,n===today?`Today, ${momDate(today)}${s>1?` &middot; ${s} days running`:""}`:momDate(n))}
    ${momWeekHTML(v,w)}${momBoardHTML(momWeek(today))}${momRules()}`); momBoardFill(momWeek(today));
  return true }
/* a link opens the moment it names: #moment, #moment-28 (a day) */
function momHash(){ try{ const q=/^#moment(?:-s?(\d+))?$/.exec(location.hash||""); if(!q||!momHas())return false; const n=q[1]!==undefined&&!/-s/.test(location.hash)?+q[1]:null; momOpen(n!=null&&n<=momToday()?{k:"d",n}:null); return true }catch(e){ return false } }
