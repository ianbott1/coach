/* ============ the squad on matchday: soccer (engine 26) ============ */
/* Review round 2 (the matchday): who plays, in what shape, and how fresh they are.

   Condition. A man who plays ninety minutes comes off with SC_CND.drop less in his legs and gets SC_CND.rec back a
   day (a keeper runs less: SC_CND.gk of it), so a week between games puts everyone back to full and a Saturday,
   Tuesday, Saturday run starts the men who played all three at about 95 on the Tuesday and 97 on the Saturday. Full recovery after a match
   takes about 72 hours or more (Nedelec and others, "Recovery in soccer", Sports Medicine 2012). What it costs: legs
   at kick-off (50_game SC26.cnK) and, for a club whose starters are short of it, knocks: injuries per match in the
   Champions League injury study ran 1.09 times as high with four days or fewer of rest as with six or more (muscle
   injuries 1.32: Bengtsson, Ekstrand and Hagglund, BJSM 2013, bjsm.bmj.com/lookup/doi/10.1136/bjsports-2013-092383).
   The days: league games on the date of their week, cup ties three days later (87_cup cupDate).

   The team sheet. Each unit's first choice starts unless he's hurt or rested; the computer (and your assistant, until
   you pick) rests a man short of condition when the man behind him is close, and in a cup tie against a club from a
   lower division rests any whose man behind is close, the keeper too. Its formation is the one
   its squad suits best (the most of its rating on the units the shape leans on). Your own picks for a game, and your
   formation from a game on, are kept in the save (S.xiLog, S.xiFm) so a reload plays them the same. */
const SC_CND={drop:26, rec:7, gk:0.35, floor:30,
  restC:97, restGap:8,         // the computer rests a man under 97 when the man behind him is within 8 and fresher
  cupGap:10,                   // and in a cup tie against a lower division, any man whose deputy is within 10
  injK:1.5,                    // knocks: 1 + injK x the starters' shortfall
  legsP:0.8,                   // what a side's kick-off legs are worth over a game, against the engine's legs at kick-off
  xiP:0.45};                   // and a man started over the usual (the changes put him right, and freshen the line):
                               // both measured, engine games against Elo gaps (test/sc-manager.js part 4)
const SC_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let SC_DAYS=null;
/* days since the season's first Saturday: a league game on its week's date, a cup tie three days after it, a play-off
   game a week after the last */
function scDayOf(step,half){
  if(!SC_DAYS){ const D=LEAGUE.dates||[], at=i=>{ const m=String(D[i]||"").split(" "), mi=SC_MON.indexOf(m[0]); return mi<0?NaN:Date.UTC(mi>=7?2026:2027,mi,+m[1])/864e5 };
    SC_DAYS=D.map((_,i)=>Math.round(at(i)-at(0))) }
  const n=SC_DAYS.length, d=step<n?SC_DAYS[step]:(SC_DAYS[n-1]||0)+7*(step-n+1);
  return (isNaN(d)?step*7:d)+(half?3:0) }
function scCndOf(sea){ if(!sea._cnd)Object.defineProperty(sea,"_cnd",{value:{},writable:true,enumerable:false}); return sea._cnd }
/* a man's condition on a day, 0-100: what the last game left him with, and the days since */
function scCond(sea,t,p,day){ if(!sea||!p)return 100; const C=scCndOf(sea)[t], x=C&&C.c[p.n]; if(!x)return 100;
  return Math.min(100,Math.round((x[0]+SC_CND.rec*Math.max(0,day-x[1]))*10)/10) }
function scTier(t){ try{ return DIVS[CONF[t]].tier }catch(e){ return 0 } }
function scIdx(year,step,half){ return year*1000+step*2+(half?1:0) }
/* the step and half a game in hand is played on: the season's own (a game being played), or the card's */
function scWhen(sea){ return {step:sea.step, half:sea.half?1:0} }
/* each unit as the sheet sees it: the first choice (s) and the man behind him (b), their ratings, names, conditions,
   and who's fit (av) */
function scUnits(sea,t,day){ const R=sea.roster&&sea.roster[t]; if(!R)return null;
  const H=new Set(sea.talent?sea.talent.active(t).map(x=>x.idx):[]);
  return POS.map((P,u)=>{ const a=R[u], b=R[BK(u)], ha=!a||H.has(u), hb=!b||H.has(BK(u));
    return {s:a?a.r:null, b:b?b.r:(a?a.r-P.drop:null), ns:a?a.n:null, nb:b?b.n:null, cs:scCond(sea,t,a,day), cb:scCond(sea,t,b,day),
      av:!ha&&!hb?"both":!ha?"s":!hb?"b":""} }) }
/* the shape a squad suits: the most of its men's rating on the units each formation leans on; the computer's pick leans
   a little to the shapes clubs play now (FORMATIONS pop) */
function scFmScore(U,fm){ let v=0; U.forEach((q,u)=>{ const r=q.av==="b"?q.b:q.s; if(r!=null)v+=fmW(fm,u)*r }); return v }
function scBestFm(U){ const v=k=>scFmScore(U,k)+(FORMATIONS[k].pop||0); return FM_KEYS.reduce((a,k)=>v(k)>v(a)+1e-9?k:a,FM_KEYS[0]) }
/* the computer's (and your assistant's) team: rest a tired man when the man behind him is close; in a cup tie against a
   lower division, rest more */
function scAutoOn(U,cupLow){ const C=SC_CND;
  return U.map((q,u)=>{ if(q.av!=="both")return q.av==="b"?1:0;
    // the keeper: rested only for a cup tie against a lower division (his legs are back by the next game). The feed,
    // the box and the clips name the keeper the sheet started (stats follow-up; it named the first choice before)
    if(u===0)return cupLow&&q.b>=q.s-C.cupGap?1:0;
    if(q.cs<C.restC&&q.b>=q.s-C.restGap&&q.cb>=q.cs)return 1;
    if(cupLow&&q.b>=q.s-C.cupGap)return 1;
    return 0 }) }
/* your picks, as the save keeps them: the formation from a game on (S.xiFm[team]: [[game, shape], ...]), who starts in a
   game (S.xiLog["team|game"]: {on}) */
function scSaved(){ return typeof S!=="undefined"&&S?S:null }
function scUserFm(t,idx){ const SV=scSaved(), F=SV&&SV.xiFm&&SV.xiFm[t]; let f=null; if(F)F.forEach(x=>{ if(x[0]<=idx&&FORMATIONS[x[1]])f=x[1] }); return f }
function scUserOn(t,idx){ const SV=scSaved(), L=SV&&SV.xiLog&&SV.xiLog[t+"|"+idx]; return L&&Array.isArray(L.on)?L.on:null }
/* one side's sheet for a game (ctx.xi): the shape, each unit (with on: who starts), the day */
function scSheet(sea,t,opp,step,half,asAuto){
  if(scDeep(sea&&sea.roster&&sea.roster[t]))return scSheet30(sea,t,opp,step,half,asAuto);   // engine 30 (round 117)
  const day=scDayOf(step,half), U=scUnits(sea,t,day); if(!U)return null;
  const idx=scIdx(sea.year,step,half), cupLow=!!half&&scTier(opp)>scTier(t);
  const auto=scAutoOn(U,cupLow), mine=asAuto?null:scUserOn(t,idx);
  const on=U.map((q,u)=>q.av==="both"&&mine?(mine[u]?1:0):auto[u]);
  U.forEach((q,u)=>{ q.on=on[u]; q.auto=auto[u] });
  return {fm:(asAuto?null:scUserFm(t,idx))||scBestFm(U), afm:scBestFm(U), u:U, day:day, cupLow:cupLow} }
/* gameCtx's part (50_game): both sides, for the game being played now */
function scXiCtx(h,a,sea,step){ try{ sea=sea||(typeof SEA!=="undefined"?SEA:null); if(!scV26()||!sea||!sea.roster)return undefined;
  const st=step==null?sea.step:step, hf=st===sea.step&&sea.half?1:0;
  const H=scSheet(sea,h,a,st,hf), A=scSheet(sea,a,h,st,hf); if(!H||!A)return undefined;
  // engine 42: each man's finishing lean rides along (f, scLean), so the chains pick a shooter as scScorer picked a scorer
  const strip=(X,t)=>X.v===30?{v:30,fm:X.fm,u:X.u.map(q=>({m:q.m.map(x=>{ const o={j:x.j,r:x.r,n:x.n,c:x.c}; if(typeof scV42==="function"&&scV42())o.f=Math.round(scLean(sea.roster[t]&&sea.roster[t][x.j],"fin")*1000)/1000;
      if(typeof scV43==="function"&&scV43()){ const p=sea.roster[t]&&sea.roster[t][x.j]; if(p&&typeof sc43LeanOf==="function")o.L=sc43LeanOf(p) }   // engine 43: his leans, weighted, for the contests
      return o }),usual:q.usual,on:q.on.slice()}))}
    :{fm:X.fm,u:X.u.map(q=>({s:q.s,b:q.b,ns:q.ns,nb:q.nb,cs:q.cs,cb:q.cb,av:q.av,on:q.on}))};
  if((H.v===30)!==(A.v===30))return undefined;   // one side four deep and the other not: can't happen within a season (both fill at the summer)
  const o={home:strip(H,h),away:strip(A,a),gf:scGoalF(h,a)}; if(H.v===30)o.v=30; return o }catch(e){ return undefined } }
/* the division's own scoring: the Premier League scores more than the pyramid below it (2024-25: 2.93 goals a game and
   24.5% draws against the Championship's 2.45 and 28.0%, futbol24.com's season statistics), and the engine's one goal
   rate played every division alike (Premier League games 2.7 goals and 29% draws over eight seasons, the Championship
   2.5 and 31%). A top-flight club's games score SC26.topG times as many (a cup tie with one, halfway) */
// engine 43: the top flight's own rate (its men's shapes, folded into the team terms, no longer hold its scoring down:
// 3.31 a game against the real 2.8-3.3, measured)
function scGoalF(h,a){ const tg=typeof scV43==="function"&&scV43()?SC43.topG:SC26.topG, f=t=>scTier(t)===1?tg:1; return Math.round((f(h)+f(a))/2*1000)/1000 }
/* after a game (core Season._resolve): each man's minutes off his condition, from who started (the first stretch's
   xi0) and the changes (each stretch's sb); and how fresh the club's starters were, for this week's knocks */
/* engine 27 (round 113; Muse: "the player sent off in match 1 started match 2 with no suspension mentioned"): a red card
   sits the next match. The man is the one the words name (scRedMan: the centre-back the engine sends off, the one on the
   pitch); he's out as an injured man is (talent.inj, one match), so his deputy plays and the club is weaker for it. */
function scRedMan(tm,drives,side,m){ return scPlayer(tm,"CB",5,typeof scOnAt==="function"?scOnAt(drives,side,m):null) }
function scRedSuspend(sea,a,b,drives){ if(typeof ENGINE_V==="undefined"||ENGINE_V<27||!sea||!sea.talent||!sea.roster)return;
  drives.forEach(d=>(d&&d.ev||[]).forEach(e=>{ if(e.k!=="red")return; const t=e.side==="home"?a:b, R=sea.roster[t], n=e.nm||scRedMan(t,drives,e.side,e.m); if(!R||!n)return;   /* engine 43: the man the chains sent off */

    const idx=R.findIndex(p=>p&&p.n===n), I=sea.talent.inj[t]; if(idx<0||!I||I.some(x=>x.idx===idx))return;
    const m=typeof injuryCost==="function"&&(idx<POS.length||scDeep(R))?injuryCost(R,idx):0; /* round 137 (Grokbot: "the injured player was labelled suspended"): k is the position chip, as the engine sets it
       (20_engine.js:300, k:pl.p), so putting the word "suspended" there replaced the man's position and left the row
       reading like an injury. The reason is carried by susp, which injuryHTML now reads. */
    const w9=e.rk==="serious"||e.rk==="violent"?3:1; I.push({m:m,w:1+w9,k:(R[idx]&&R[idx].p)||"SUSP",idx:idx,who:n,rating:R[idx].r,susp:true});   // engine 30: any man on (a starter in a unit of two or three)
    (sea.talent.log[t]=sea.talent.log[t]||[]).push({wk:sea.step||0,kind:"suspension",what:"red card",who:n,mag:Math.round(m),weeks:w9}) })) }
/* a stretch of extra time. Added time is a stretch past the ninetieth minute too, and it was counted as thirty minutes: every man on at the end of a league match
   had 120 minutes in the box and a third too much tiredness. Put right at 60.95, because it moves condition */
function scPastFT(d){ return !!d&&d.seg>=SEGS&&(ENGINE_V<60.95||!!d.ot||!!d.so) }
function sportAfterGame(sea,a,b,drives,cup){ if(Array.isArray(drives)){ scRedSuspend(sea,a,b,drives); if(!cup&&typeof sycAfter==="function")sycAfter(sea,a,b,drives) } if(!scV26()||!sea||!Array.isArray(drives)||!drives.length)return;
  const d0=drives.find(d=>d&&d.xi0); if(!d0)return;
  const w=scWhen(sea), day=scDayOf(w.step,w.half), et=drives.some(scPastFT), C=scCndOf(sea);
  if(d0.xi0.v===30){ [[a,"home"],[b,"away"]].forEach(([t,sd])=>{ const R=sea.roster&&sea.roster[t]; if(!R||!d0.xi0[sd])return;   // engine 30: man by man
      const len=90+(et?30:0), M=scMinutes30(d0,drives,sd,len), K=C[t]=C[t]||{c:{},k:null}; let kv=0, kw=0;
      Object.keys(M).forEach(k=>{ const j=+k, x=M[j], p=R[j], m=x.to-x.from; if(!p||!(m>0))return; const c0=scCond(sea,t,p,day), u=x.u;
        if(x.start&&u>0){ const wt=posW(POS[u])/Math.max(1,d0.xi0[sd][u].length); kv+=wt*c0; kw+=wt }
        K.c[p.n]=[Math.max(SC_CND.floor,c0-SC_CND.drop*m/90*(u===0?SC_CND.gk:1)),day] });
      if(kw)K.k={w:w.step,half:w.half,v:kv/kw} }); return }
  [[a,"home"],[b,"away"]].forEach(([t,sd])=>{ const R=sea.roster&&sea.roster[t], on0=d0.xi0[sd]; if(!R||!on0)return;
    const at={}; drives.forEach(d=>{ const L=d&&d.sb&&d.sb[sd]; if(L)L.forEach(u=>{ if(at[u]==null)at[u]=d.seg }) });
    const K=C[t]=C[t]||{c:{},k:null}; let kv=0, kw=0;
    POS.forEach((P,u)=>{ const first=R[on0[u]?BK(u):u], second=R[on0[u]?u:BK(u)], sg=at[u];
      const len=90+(et?30:0), m1=sg!=null?Math.min(len,sg*5):len, m2=sg!=null?len-m1:0;
      [[first,m1],[second,m2]].forEach(([p,m])=>{ if(!p||!(m>0))return; const c0=scCond(sea,t,p,day);
        if(p===first&&u>0){ kv+=posW(P)*c0; kw+=posW(P) }
        K.c[p.n]=[Math.max(SC_CND.floor,c0-SC_CND.drop*m/90*(u===0?SC_CND.gk:1)),day] }) });
    if(kw)K.k={w:w.step,half:w.half,v:kv/kw} }) }
/* core Talent.advance: a club whose starters began the week's league game short of condition picks up more knocks
   (1 + injK x the shortfall: about 1.15 at 90, the study's 1.09 to 1.32) */
function sportInjMul(t,w){ if(!scV26()||typeof SEA==="undefined"||!SEA)return 1; const K=scCndOf(SEA)[t], k=K&&K.k;
  return k&&k.w===w-1?1+SC_CND.injK*Math.max(0,1-k.v/100):1 }
/* the next game of a club, as the card and the shown chance see it: its step, half (a cup tie is the week's second
   half) and opponent */
function scNext(t){ const sea=typeof SEA!=="undefined"?SEA:null; if(!sea)return null; let g=null;
  try{ g=typeof cardGame==="function"?cardGame(t):null }catch(e){ g=null }
  if(g&&g.week>=sea.step&&(g.home===t||g.away===t))return {step:g.week,half:g.cup?1:0,opp:g.home===t?g.away:g.home};
  return {step:sea.step,half:sea.half?1:0,opp:null} }
/* kick-off legs, as the engine takes them (50_game): each line's men weighted by their share */
function scLegsKick(Q){ if(Q.v===30)return scLegsOn30(Q,Q.u.map(q=>q.on)); const g=[[0,0],[0,0],[0,0]]; Q.u.forEach((q,u)=>{ if(u===0)return; const w=posW(POS[u]), G=SC26.grp[u];
  g[G][0]+=w*scLegs0(q.on?q.cb:q.cs); g[G][1]+=w }); return g.map(x=>x[1]?x[0]/x[1]:1) }
/* what tonight's sheet is worth in Elo, for the shown chance: who starts (50_game scXiElo) and the legs they start
   with, against the same squad's first choices fresh. The shape's fit is left out, as a plan's is (clicking through the
   shapes mustn't read out the answer); a backup started does move it. */
/* engine 30: a man started over the usual is put right less often (a change takes off the man with least in his legs,
   who needn't be the one rested, and a unit of two or three can't bring them all back): the engine against the card on
   equal sides (test/sc-manager.js part 4, ENGINE_NOW=30: five units' starters 10 worse, -115 Elo played against 158 at
   the full rate) */
const SC30_XIP=+((typeof process!=="undefined"&&process.env&&process.env.SC30_XIP)||0.73);
function scSheetElo(Q){ const x=(Q.v===30?SC30_XIP:SC_CND.xiP)*(Q.v===30?scXiElo30({fm:null,u:Q.u},Q.u.map(q=>q.on)):scXiElo({fm:null,u:Q.u},Q.u.map(q=>q.on?1:0)));
  const L=scLegsKick(Q), own=0.6*(1-L[2])+0.4*(1-L[1]), opp=0.6*(1-L[0])+0.4*(1-L[1]);
  return x-SC_CND.legsP*(SC.tiredOwn*own+SC.tiredOpp*opp)/SC.edge/(typeof GAP_SCALE!=="undefined"?GAP_SCALE:1) }
function sportTonightEdge(t){ if(!scV26()||typeof SEA==="undefined"||!SEA||!SEA.roster)return 0;
  try{ const n=scNext(t); const Q=scSheet(SEA,t,n.opp,n.step,n.half); if(!Q)return 0;
    // against the same men fresh, first choices wherever they're fit: what a rating already counts
    const F=Q.v===30?{v:30,u:Q.u.map(q=>{ const m=q.m.map(x=>Object.assign({},x,{c:100})); return Object.assign({},q,{m:m,on:m.slice(0,SC30_NREF[Q.u.indexOf(q)]).map(x=>x.j)}) })}
      :{u:Q.u.map(q=>Object.assign({},q,{on:q.av==="b"?1:0,cs:100,cb:100}))};
    return scSheetElo(Q)-scSheetElo(F) }catch(e){ return 0 } }
/* the next game's card: the team sheet. Your shape (the assistant's is the one your squad suits), and in each unit who
   starts, with both men's ratings and condition; a tap starts the other man for this game. Kept in the save. */
const SC_UNITL=["Keeper","Centre-back","Full-back","Midfield","Wide","Striker"];
function scMine(){ const t=typeof S!=="undefined"&&S?S.myTeam:null, n=t?scNext(t):null; if(!n||!SEA)return null;
  return {t:t,n:n,idx:scIdx(SEA.year,n.step,n.half)} }
function sportNextExtra(ng,my,step){ try{ if(!scV26()||!SEA||!SEA.roster||my!==S.myTeam)return "";
  const opp=ng.home===my?ng.away:ng.home, half=ng.cup?1:0, Q=scSheet(SEA,my,opp,step,half); if(!Q)return "";
  const sn=n=>esc(String(n||"").split(" ").slice(-1)[0]), cnd=c=>`<span class="lgs${c<90?" low":c<97?" mid":""}">${Math.round(c)}%</span>`;
  const fmB=FM_KEYS.map(k=>`<button class="setbtn" data-scfm="${esc(k)}" aria-pressed="${Q.fm===k}">${esc(k)}</button>`).join("");
  if(Q.v===30){ const man=x=>`${sn(x.n)} ${x.r} ${cnd(x.c)}`;   // engine 30 (round 117): the eleven by name, the bench behind each unit
    const rows=Q.u.map((q,u)=>{ if(!q.m.length&&!q.n)return "";
      const on=q.on.map(j=>q.m.find(x=>x.j===j)).filter(Boolean), bench=q.m.filter(x=>q.on.indexOf(x.j)<0);
      const btn=on.length?bench.map(x=>`<button class="setbtn" data-scxi30="${u}:${x.j}" style="margin-left:6px">Start ${sn(x.n)}</button>`).join(""):"";
      const said=q.auto.join()!==q.on.join()?` <span style="color:var(--muted)">Your assistant would start ${q.auto.map(j=>sn((q.m.find(x=>x.j===j)||{}).n)).join(", ")}.</span>`:"";
      const hurt=q.hurt&&q.hurt.length?` (${q.hurt.map(sn).join(", ")} injured)`:"";
      return `<div class="nrec"><b>${SC_UNITL[u]}</b> ${on.length?on.map(man).join(", "):u===4?`<span style="color:var(--muted)">none in this shape (the wing-backs are wide)</span>`:"nobody fit"}${bench.length?` <span style="color:var(--muted)">&middot; bench</span> ${bench.map(man).join(", ")}`:""}${hurt}${btn}${said}</div>` }).join("");
    const rest=Q.u.reduce((t,q)=>t+q.auto.filter(j=>q.m.slice(0,q.n).every(x=>x.j!==j)).length,0);
    // round 121 (Ian: "way too long to show before playing a game"): the card says the shape and anything to look at;
    // the eleven, the bench and the changes are on the team page
    if(typeof sportTacticsView==="function"){ const tired=Q.u.reduce((t,q)=>t+q.on.map(j=>q.m.find(x=>x.j===j)).filter(x=>x&&x.c!=null&&x.c<90).length,0), hurt=Q.u.reduce((t,q)=>t+((q.hurt&&q.hurt.length)||0),0);
      /* round 137 (Ian: "TEAM SHEET 3-5-2 can go once Team and Tactics is reachable in a click"). It is: the button
         below is that click, and has been since round 121. The heading and the shape under it said the same thing
         twice, so the heading goes from the card before a game. The full team-sheet screens below keep theirs,
         where it is the screen's own title. */
      return `<div class="teamsheet"><div class="fnote" style="margin-top:6px">${esc(Q.fm)}${Q.afm!==Q.fm?` (your assistant would play ${esc(Q.afm)})`:""}${tired?` &middot; ${tired} starting short of legs`:""}${hurt?` &middot; ${hurt} injured`:""}</div><button class="setbtn" data-tactics="1">Team and tactics</button></div>` }
    return `<div class="teamsheet"><div class="nlabel" style="margin-top:6px">TEAM SHEET</div>
      <div class="setrow">${fmB}</div>
      <div class="fnote">${esc(Q.fm)}: ${esc(FORMATIONS[Q.fm].l)}. It asks most of your ${esc(FORMATIONS[Q.fm].lean)}.${Q.afm!==Q.fm?` Your assistant would play ${esc(Q.afm)}.`:" Your assistant's pick too."}</div>
      ${rows}
      <div class="fnote">Start a man from the bench and he takes the place of the starter with least in his legs. Condition: what each man has in his legs at kick-off. Ninety minutes take about a quarter of it and a day gives back 7, so a week puts everyone back to full; two games in four days doesn't, and a side whose starters are short of it picks up more knocks.${rest?` Your assistant rests ${rest===1?"one man":rest+" men"} for this one.`:""}</div></div>` }
  const rows=Q.u.map((q,u)=>{ if(q.s==null)return "";
    const a=`${sn(q.ns)} ${q.s} ${cnd(q.cs)}`, b=q.nb?`${sn(q.nb)} ${q.b} ${cnd(q.cb)}`:"";
    const hurt=q.av==="b"?` (${sn(q.ns)} injured)`:q.av==="s"?` (${sn(q.nb)} injured)`:q.av===""?" (both injured)":"";
    const first=q.on?b:a, other=q.on?a:b;
    const btn=q.av==="both"?`<button class="setbtn" data-scxi="${u}" style="margin-left:6px">Start ${sn(q.on?q.ns:q.nb)}</button>`:"";
    const said=q.av==="both"&&q.auto!==q.on?` <span style="color:var(--muted)">Your assistant would start ${sn(q.auto?q.nb:q.ns)}.</span>`:"";
    return `<div class="nrec"><b>${SC_UNITL[u]}</b> ${first}${other?` <span style="color:var(--muted)">&middot; bench</span> ${other}`:""}${hurt}${btn}${said}</div>` }).join("");
  const rest=Q.u.filter(q=>q.av==="both"&&q.auto).length;
  return `<div class="teamsheet"><div class="nlabel" style="margin-top:6px">TEAM SHEET</div>
    <div class="setrow">${fmB}</div>
    <div class="fnote">${esc(Q.fm)}: ${esc(FORMATIONS[Q.fm].l)}. It asks most of your ${esc(FORMATIONS[Q.fm].lean)}.${Q.afm!==Q.fm?` Your assistant would play ${esc(Q.afm)}.`:" Your assistant's pick too."}</div>
    ${rows}
    <div class="fnote">Condition: what each man has in his legs at kick-off. Ninety minutes take about a quarter of it and a day gives back 7, so a week puts everyone back to full; two games in four days doesn't, and a side whose starters are short of it picks up more knocks.${rest?` Your assistant rests ${rest===1?"one man":rest+" men"} for this one.`:""}</div></div>` }catch(e){ return "" } }
function sportBind(){ if(typeof document==="undefined")return;
  document.querySelectorAll("[data-scfm]").forEach(b=>b.onclick=()=>{ const M=scMine(); if(!M||!FORMATIONS[b.dataset.scfm])return;
    S.xiFm=S.xiFm||{}; const F=(S.xiFm[M.t]||[]).filter(x=>x[0]<M.idx); F.push([M.idx,b.dataset.scfm]); S.xiFm[M.t]=F; save(); render() });
  document.querySelectorAll("[data-scxi30]").forEach(b=>b.onclick=()=>{ const M=scMine(), [u,j]=b.dataset.scxi30.split(":").map(Number); if(!M)return;   // engine 30: a bench man for the starter with least in his legs
    const Q=scSheet(SEA,M.t,M.n.opp,M.n.step,M.n.half); if(!Q||Q.v!==30||!Q.u[u])return; const q=Q.u[u]; if(!q.m.some(x=>x.j===j)||q.on.indexOf(j)>=0||!q.on.length)return;
    const out=q.on.map(k=>q.m.find(x=>x.j===k)).sort((a,b)=>a.c-b.c||a.r-b.r||a.j-b.j)[0];
    S.xiLog=S.xiLog||{}; Object.keys(S.xiLog).forEach(k=>{ if(+k.split("|").pop()<SEA.year*1000)delete S.xiLog[k] });
    const x=Q.u.map(q2=>q2.on.slice()); x[u]=x[u].map(k=>k===out.j?j:k); S.xiLog[M.t+"|"+M.idx]={x:x}; save(); render() });
  document.querySelectorAll("[data-scxi]").forEach(b=>b.onclick=()=>{ const M=scMine(), u=+b.dataset.scxi; if(!M)return;
    const Q=scSheet(SEA,M.t,M.n.opp,M.n.step,M.n.half); if(!Q||!(u>=0)||!Q.u[u]||Q.u[u].av!=="both")return;
    S.xiLog=S.xiLog||{}; Object.keys(S.xiLog).forEach(k=>{ if(+k.split("|").pop()<SEA.year*1000)delete S.xiLog[k] });   // last season's sheets: done with
    const on=Q.u.map(q=>q.on?1:0); on[u]=1-on[u]; S.xiLog[M.t+"|"+M.idx]={on:on}; save(); render() }) }
/* ============ engine 30 (round 117): the team sheet on the full squad (11_deep) ============
   Each unit is its fit men in the squad's order (m: slot, rating, name, condition); the formation starts so many of
   them (n, SC30_N); on is the slots who start, auto the computer's (and your assistant's) pick. A tired starter is
   rested when the next man on the bench is close and fresher (the rules above, man for man); in a cup tie against a
   lower division any starter whose replacement is close sits. The usual is what a rating counts for the unit (the
   first n of the usual shape and the bench share behind them), against which the sheet's men are worth more or less. */
function scUnits30(sea,t,day){ const R=sea.roster&&sea.roster[t]; if(!R)return null;
  const H=new Set(sea.talent?sea.talent.active(t).map(x=>x.idx):[]);
  return POS.map((P,u)=>{ const J=scFitIn(R,u,H);
    return {m:J.map(j=>({j:j,r:R[j].r,n:R[j].n,c:scCond(sea,t,R[j],day)})), usual:scUnitR(R,u,H), hurt:scSlots(u).filter(j=>R[j]&&H.has(j)).map(j=>R[j].n)} }) }
/* a formation's worth to a squad: its weights on the men it would start (3-5-2's wide unit: its wing-backs) */
const scOnR30=(U,u,J)=>{ const q=U[u], r=J.map(j=>{ const x=q.m.find(y=>y.j===j); return x?x.r:null }).filter(v=>v!=null); return r.length?r.reduce((a,b)=>a+b,0)/r.length:null };
function scFmScore30(U,fm){ let v=0; const first=u=>U[u].m.slice(0,scN(fm,u)).map(x=>x.j);
  U.forEach((q,u)=>{ let r=scOnR30(U,u,first(u)); if(r==null&&u===4)r=scOnR30(U,2,first(2)); if(r!=null)v+=fmW(fm,u)*r }); return v }
/* the computer's lean to the shapes clubs play, four deep (as FORMATIONS pop): a back three needs a third centre-back
   and a 4-4-2 a second striker, men from the bench, so they rarely win on the squad alone. Fitted to the Premier League's
   2024-25 shapes as FORMATIONS reads them (scratch r117 fmpop.js, 240 squads: 4-2-3-1 59%, 4-3-3 15%, 3-5-2 14%, 4-1-4-1
   10%, 4-4-2 1%; without it 81%, 13%, 1%, 4%, 2%). No effect on a game: only which shape the computer picks */
const SC30_POP={"4-2-3-1":0,"4-3-3":0.02,"4-4-2":0.1,"3-5-2":0.96,"4-1-4-1":0.06};
function scBestFm30(U){ const v=k=>scFmScore30(U,k)+(FORMATIONS[k].pop||0)+(SC30_POP[k]||0); return FM_KEYS.reduce((a,k)=>v(k)>v(a)+1e-9?k:a,FM_KEYS[0]) }
/* the computer's eleven for a shape: the first n fit men in each unit, a tired one (or in a cup tie against a lower
   division, any one) swapped for the next man on the bench when he's close */
function scAutoOn30(U,fm,cupLow){ const C=SC_CND;
  return U.map((q,u)=>{ const n=scN(fm,u), st=q.m.slice(0,n), bn=q.m.slice(n), on=st.map(x=>x.j); let bi=0;
    for(let k=st.length-1;k>=0&&bi<bn.length;k--){ const s=st[k], b=bn[bi];
      const go=u===0?cupLow&&b.r>=s.r-C.cupGap:(s.c<C.restC&&b.r>=s.r-C.restGap&&b.c>=s.c)||(cupLow&&b.r>=s.r-C.cupGap);
      if(go){ on[k]=b.j; bi++ } }
    return on }) }
/* your picks for a game (S.xiLog["team|game"].x: each unit's starters, slots), kept while they're fit and the shape's
   numbers still match */
function scUserOn30(t,idx,U,fm){ const SV=scSaved(), L=SV&&SV.xiLog&&SV.xiLog[t+"|"+idx]; if(!L||!Array.isArray(L.x))return null;
  const ok=L.x.length===U.length&&L.x.every((J,u)=>Array.isArray(J)&&J.length===Math.min(scN(fm,u),U[u].m.length)&&J.every(j=>U[u].m.some(x=>x.j===j))&&new Set(J).size===J.length);
  return ok?L.x.map(J=>J.slice()):null }
function scSheet30(sea,t,opp,step,half,asAuto){
  const day=scDayOf(step,half), U=scUnits30(sea,t,day); if(!U)return null;
  const idx=scIdx(sea.year,step,half), cupLow=!!half&&scTier(opp)>scTier(t), afm=scBestFm30(U), fm=(asAuto?null:scUserFm(t,idx))||afm;
  const auto=scAutoOn30(U,fm,cupLow), mine=asAuto?null:scUserOn30(t,idx,U,fm);
  U.forEach((q,u)=>{ q.n=Math.min(scN(fm,u),q.m.length); q.auto=auto[u]; q.on=mine?mine[u]:auto[u] });
  return {v:30,fm:fm,afm:afm,u:U,day:day,cupLow:cupLow} }
/* the sheet's men against the unit's usual (Elo, before GAP_SCALE): on[u] the slots on now */
function scXiElo30(Q,on){ if(!Q||!Q.u)return 0; let v=0;
  Q.u.forEach((q,u)=>{ const P=POS[u]; if(!q.m.length&&u!==4)return; let r=scOnR30(Q.u,u,on[u]); if(r==null&&u===4)r=scOnR30(Q.u,2,on[2]); if(r==null)r=40;
    v+=fmW(Q.fm,u)*r-posW(P)*q.usual });
  return R_SLOPE*v }
/* each line's legs from its men on (defence, midfield, attack): their condition, weighted by the units' shares */
function scLegsOn30(Q,on){ const g=[[0,0],[0,0],[0,0]]; Q.u.forEach((q,u)=>{ if(u===0||!on[u].length)return; const w=posW(POS[u]), G=SC26.grp[u];
  const c=on[u].map(j=>{ const x=q.m.find(y=>y.j===j); return scLegs0(x?x.c:100) }); g[G][0]+=w*c.reduce((a,b)=>a+b,0)/c.length; g[G][1]+=w });
  return g.map(x=>x[1]?x[0]/x[1]:1) }
/* a change in unit u: the man on with the least in his legs at kick-off (the lower rated on a tie) off, the best man on
   the bench who hasn't played on (a man taken off can't come back) */
function scSub30(q,on,off){ if(!q||!on.length)return null; const bench=q.m.filter(x=>on.indexOf(x.j)<0&&off.indexOf(x.j)<0); if(!bench.length)return null;
  const men=on.map(j=>q.m.find(x=>x.j===j)).filter(Boolean); if(!men.length)return null;
  const o=men.slice().sort((a,b)=>a.c-b.c||a.r-b.r||a.j-b.j)[0], i=bench.slice().sort((a,b)=>b.r-a.r||a.j-b.j)[0];
  return {out:o.j,in:i.j,rout:o.r,rin:i.r,ci:i.c,nout:o.n,nin:i.n} }
/* after a game: each man's minutes, from the starters (xi0) and the changes ([unit, off, on] at a stretch) */
function scMinutes30(d0,drives,sd,len){ const on0=d0.xi0[sd], M={}, sg={};
  drives.forEach(d=>{ const L=d&&d.sb&&d.sb[sd]; if(L)L.forEach(x=>{ if(Array.isArray(x)){ sg[x[1]]=d.seg; (sg["+"+x[2]]=d.seg) } }) });
  on0.forEach((J,u)=>J.forEach(j=>{ const out=sg[j]; M[j]={u:u,from:0,to:out!=null?Math.min(len,out*5):len,start:1} }));
  Object.keys(sg).filter(k=>k[0]==="+").forEach(k=>{ const j=+k.slice(1), s=sg[k]; if(M[j])return; const u=j%POS.length, o=sg[j];
    M[j]={u:u,from:Math.min(ENGINE_V>=60.95?len-1:len,s*5),to:o!=null&&o>=s?Math.min(len,o*5):len,start:0} });
  // engine 44 (round 136): a man sent off plays to his card, not the whistle
  if(typeof scV44==="function"&&scV44())drives.forEach(d=>((d&&d.ev)||[]).forEach(e=>{ const x=e.k==="red"&&e.side===sd&&e.j!=null?M[e.j]:null; if(x)x.to=Math.max(x.from,Math.min(x.to,e.m)) }));
  return M }
/* ---- round 121: the team page, as Football Manager has it (Ian: "a beautiful team page where you can adjust all these
   things and set tactics; you can pause in game to go to it") ----
   The formation, the eleven on a pitch in their places with their faces, condition and rating, and the bench by unit.
   Tap a man on the pitch, then a man on the bench, and he starts in that man's place (you choose who comes out; the
   old buttons took out the starter with least in his legs). Before a game it sets that game's sheet (S.xiLog, as the
   card did); with your game paused it shows who is on and makes a change by name (st.act "s<u>:<in>:<out>"). */
let scPick=null;   // {u, j}: the man on the pitch you tapped
let scArm=null;   /* round 172: the cross-unit move a player has armed but not yet confirmed */
const SC_ROWY=[91,77,69,48,30,13], SC_SIDE={2:[11,89],4:[13,87]};
function scTacticsLive(){ return typeof live!=="undefined"&&live&&!live.done&&live.eng&&live.eng.XI&&typeof liveAway!=="undefined"&&liveAway }
/* round 151 (Ian, 0.2: "so you can set your default team and tactics going into each game"). Soccer's own surface
   gets the standing order the other six get from the team page. Its own words for its own plans, and it never says
   which is best (CLAUDE.md). */
function scPlanDefHTML(){
  try{
    const cur=typeof planDef==="function"?planDef():null;
    const ks=typeof PLANS!=="undefined"?Object.keys(PLANS).filter(k=>PLANS[k]&&PLANS[k].l):[];
    if(!ks.length)return "";
    return `<div class="grouphead">Your standing order</div>`
      +`<div class="fnote">The plan every match starts on, until you change it or call something else for one match.</div>`
      +`<div class="setrow">${ks.map(k=>`<button class="skip small${cur===k?" on":""}" data-tacdef="${k}">${esc(PLANS[k].l)}</button>`).join("")}`
      +`<button class="skip small${cur?"":" on"}" data-tacdef="">Leave it to your assistant</button></div>`
      +(cur&&PLANS[cur]&&PLANS[cur].d?`<div class="fnote">${esc(PLANS[cur].d)}</div>`:"");
  }catch(e){ return "" } }
function sportTacticsView(){ const my=S.myTeam, back=`<button class="skip small" data-tacback="1">&larr; Back</button>`;
  const L=scTacticsLive(); let Q=null, on=null;
  if(L){ const side=live.userIsHome?"home":"away", X=live.eng.S[side]; Q={v:30,fm:X.fm||null,u:live.eng.XI[side].u.map((q,u)=>({m:q.m,on:X.on[u].slice(),off:(X.off&&X.off[u])||[]}))}; }
  else { const M=scMine(); if(!M)return back+`<p class="fnote">No game coming up.</p>`; Q=scSheet(SEA,my,M.n.opp,M.n.step,M.n.half); if(!Q||Q.v!==30)return back+`<p class="fnote">This season's squad is the older two-deep one: the team sheet is on the card.</p>` }
  const ink=teamColor(my), sn=n=>esc(String(n||"").split(" ").slice(-1)[0]), C=x=>x.c==null?100:Math.round(x.c);
  const R=SEA.roster[my]||[];
  const dot=(x,u,k,n,sel)=>{ const xs=SC_SIDE[u]&&n===2?SC_SIDE[u][k]:n===1?50:u===1?(n===2?[34,66][k]:30+40*(k/(n-1))):20+60*(k/(n-1)), y=SC_ROWY[u];
    /* round 172: the same marking its sibling diagrams carry. A man in unit u stands on one of that unit's own
       slots, so his slot decides both his unit and his cost, and after a cross-unit swap he has physically moved
       to the other unit's slot while his stamp remembers where he came from. */
    const oopC=(typeof oopCostAt==="function")?oopCostAt(R[x.j],x.j):0;
    const oopW=oopC&&typeof oopWords==="function"?oopWords(R[x.j],x.j):"";
    return `<button class="tacman${sel?" sel":""}${oopC?" tpoop":""}${scArm===x.j?" armed":""}" data-tacon="${u}:${x.j}"${oopW?` title="${esc(oopW)}"`:""} style="left:${xs}%;top:${y}%">${typeof faceSVG==="function"?faceSVG(x.n,ink,40,(R[x.j]||{}).age):""}<span class="tacnm">${sn(x.n)}</span><span class="tacsub">${scArm===x.j?`<span class="tpoopw">tap again to swap</span>`:`${x.r} &middot; ${C(x)}%${oopC?` &middot; <span class="tpoopw">not his spot</span>`:""}`}</span></button>` };
  const pitch=Q.u.map((q,u)=>{ const M=q.on.map(j=>q.m.find(x=>x.j===j)).filter(Boolean); return M.map((x,k)=>dot(x,u,k,M.length,scPick&&scPick.j===x.j)).join("") }).join("");
  const benchFor=u=>{ const q=Q.u[u]; return q.m.filter(x=>q.on.indexOf(x.j)<0&&!(q.off||[]).includes(x.j)) };
  const pu=scPick?scPick.u:null;
  /* round 152 (Ian, Tier 1 item 3). While a match is on the page offered swaps the engine cannot make, so
     picking the keeper and a bench keeper pressed a control that did nothing and said nothing: measured, the act
     id s0:6:0 left live.pm empty on this build and on the published one.
       Ask the engine about the PAIR, through the same actOk the act itself goes through (50_game.js:643), not
     the actsFor list: the two genuinely disagree, since actOk takes any legal pair (u>0, a sub and a window
     left, the man on, the man in and not already used) while actsFor also drops a unit it has changed. Gating
     on the list would disable a swap the engine would accept. Fails open, so a throw never hides a live
     control. */
  const engOk=(u,j,outs)=>{ try{ if(typeof live.eng.actOk!=="function")return true; const side=live.userIsHome?"home":"away";
      return outs.some(o=>!!live.eng.actOk(side,"s"+u+":"+j+":"+o)) }catch(e){ return true } };
  const pu0=scPick?scPick.u:null;
  const pairLive=(u,j)=>!L||engOk(u,j,(pu0===u&&scPick)?[scPick.j]:Q.u[u].on);
  const unitLive=u=>!L||benchFor(u).some(x=>engOk(u,x.j,Q.u[u].on));
  const blockedU=[];
  const bench=Q.u.map((q,u)=>{ const B=benchFor(u); if(!B.length)return ""; if(L&&!unitLive(u))blockedU.push(u); return `<div class="nrec"><b>${SC_UNITL[u]}</b> ${B.map(x=>`<button class="setbtn${pu===u?" armed":""}" data-tacin="${u}:${x.j}"${(pu!==null&&pu!==u)||!pairLive(u,x.j)?" disabled":""}>${typeof faceSVG==="function"?faceSVG(x.n,ink,22,(R[x.j]||{}).age):""} ${sn(x.n)} ${x.r} &middot; ${C(x)}%</button>`).join(" ")}</div>` }).join("");
  const fmB=L?"":`<div class="setrow">${FM_KEYS.map(k=>`<button class="setbtn" data-scfm="${esc(k)}" aria-pressed="${Q.fm===k}">${esc(k)}</button>`).join("")}</div><div class="fnote">${esc(Q.fm)}: ${esc(FORMATIONS[Q.fm].l)}. It asks most of your ${esc(FORMATIONS[Q.fm].lean)}.${Q.afm&&Q.afm!==Q.fm?` Your assistant would play ${esc(Q.afm)}.`:""}</div>`;
  const left=L?(()=>{ const side=live.userIsHome?"home":"away"; return `<div class="fnote">Changes left: ${live.eng.subsLeft(side)}${typeof live.eng.windowsLeft==="function"?`, windows ${live.eng.windowsLeft(side)} (half-time is free)`:""}. ${blockedU.length&&blockedU.length<Q.u.filter((q,u)=>benchFor(u).length).length?`No change at ${blockedU.map(u=>SC_UNITL[u]).join(", ")} while the game is on. `:""}A change is made at the next stoppage.</div>` })():"";
  return `${back}${scPlanDefHTML()}<div class="dateline"><h2>Team and tactics</h2><span>${L?"your game is paused":"next game"}</span></div>${fmB}${left}
    <div class="tacpitch">${pitch}</div>
    <div class="fnote">${scPick?`Now pick who comes on for ${sn((Q.u[scPick.u].m.find(x=>x.j===scPick.j)||{}).n)}.`:"Tap a man on the pitch, then a man on the bench to bring on in his place. Each shows his rating and his legs."}</div>
    ${scPick&&typeof tpSubCard==="function"?`<div class="tpsubrow">${benchFor(scPick.u).filter(x=>R[x.j]).slice().sort((a,b)=>b.r-a.r).slice(0,6).map(x=>tpSubCard(R[x.j],{pos:POS[scPick.u].p,r:x.r,vs:(Q.u[scPick.u].m.find(y=>y.j===scPick.j)||x).r,legs:C(x),attr:`data-tacin="${scPick.u}:${x.j}"`,off:!pairLive(scPick.u,x.j)})).join("")}</div>`:""}
    <div class="grouphead">Bench</div>${bench||`<p class="fnote">Nobody on the bench.</p>`}
    ${scTacAxesHTML(L)}
    ${scCmHTML(L)}
    ${L?`<button class="advance" data-tacgame="1" style="margin-top:10px">Back to the game</button>`:""}` }
/* round 172 (engine 63): soccer's standing instructions. Soccer keeps its own team page, so the axes core draws in
   93_teampage for the other four are drawn here, from the same contract (sportTacTable / sportTacNow / sportTacFit)
   and with the same data attributes, so there is one shape and not two. pickApp reads the approach at KICKOFF, so a
   change at a break reaches your next match and not the one in progress: say so rather than let it look broken. */
function scTacAxesHTML(L){
  try{
    const TT=typeof sportTacTable==="function"?sportTacTable():null, TN=typeof sportTacNow==="function"?sportTacNow():null;
    if(!TT||!TN)return "";
    return Object.keys(TT).sort((x,y)=>(TT[x].idx||0)-(TT[y].idx||0)).map(k=>{ const A=TT[k], cur=TN[k];
      return `<div class="grouphead">${esc(A.l)}</div><div class="fnote">${esc(A.q||"")}</div>`
        +`<div class="setrow">${Object.keys(A.opts).map(o=>`<button class="setbtn" data-tacax="${k}" data-tacopt="${o}" aria-pressed="${cur===o}">${esc(A.opts[o].l)}</button>`).join("")}</div>`
        +(A.opts[cur]&&A.opts[cur].d?`<div class="fnote">${esc(A.opts[cur].d)}`+(typeof sportTacFit==="function"&&sportTacFit(k,cur)?` ${esc(sportTacFit(k,cur))}`:"")+`</div>`:"")
        +(L?`<div class="fnote">From your next match: the approach is set at kickoff, so this does not reach the match in progress.</div>`:"") }).join("");
  }catch(e){ return "" } }

/* round 122: who makes your changes (engine 35). Before a game it's your setting for the next; paused in one, it applies
   from the next stretch and becomes your setting */
function scCmNow(L){ if(L&&live&&live.pm){ const side=live.userIsHome?"home":"away", c=live.pm.filter(x=>x[1]===side&&String(x[2]).indexOf("act:cm:")===0); if(c.length)return c[c.length-1][2].slice(7) } return S.subMode||"asst" }
function scCmHTML(L){ if(typeof SC_CM==="undefined"||!(ENGINE_V>=35))return ""; const cur=scCmNow(L);
  return `<div class="grouphead">Who makes your changes</div><div class="setrow">${Object.keys(SC_CM).map(k=>`<button class="setbtn" data-tacm="${k}" aria-pressed="${k===cur}">${esc(SC_CM[k].l)}</button>`).join("")}</div><div class="fnote">${esc(SC_CM[cur].d)}${L?" From the next stoppage.":""}</div>` }
function sportTacticsBind(){ if(typeof document==="undefined")return;
  /* round 151: the standing order is set on this surface too (the other six wire it in teamPageBind) */
  /* round 172: the same handler core uses at 93_teampage.js:111, so a soccer axis is stored in the save, mirrored
     onto SEA and noted for replay exactly as the other four sports' are. */
  document.querySelectorAll("[data-tacax]").forEach(b=>b.onclick=()=>{ const k=b.dataset.tacax, v=b.dataset.tacopt;
    const was=S.tac?JSON.parse(JSON.stringify(S.tac)):null;
    S.tac=Object.assign({},S.tac||{}); S.tac[k]=v;
    if(typeof SEA!=="undefined"&&SEA)SEA.tac=S.tac;
    try{ if(typeof noteChoice==="function")noteChoice("t",was,S.tac) }catch(e){}
    if(typeof save==="function")save(); render() });
  document.querySelectorAll("[data-tacdef]").forEach(b=>b.onclick=()=>{ S.planDef=b.dataset.tacdef||null;
    /* round 151: the live game reads the module variable `plan`, so a standing order set between games has to move
       it as well, or the order is stored and shown and then ignored at kickoff. Never while a game is on: that
       game keeps the plan it was played under. */
    try{ if(!(typeof live!=="undefined"&&live&&!live.done))plan=S.planDef||"balanced" }catch(e){}
    if(typeof save==="function")save(); render() });
  document.querySelectorAll("[data-tacm]").forEach(b=>b.onclick=()=>{ const k=b.dataset.tacm; if(!SC_CM[k])return;
    if(scTacticsLive()){ setActMidGame("cm:"+k); render(); return } S.subMode=k; save(); render() });
  /* round 152: the same fix the shared team page got. Back cleared the page and rendered, so a match parked
     while you looked at the squad stayed parked and you landed on the team screen; soccer uses its own
     [data-tacback], so the first fix missed it. With a match waiting, Back goes straight back to it. */
  document.querySelectorAll("[data-tacback]").forEach(b=>b.onclick=()=>{ tacticsOpen=false; scPick=null;
    if(typeof liveAway!=="undefined"&&liveAway&&typeof live!=="undefined"&&live&&!live.done){ backToLive(); return }
    render() });
  document.querySelectorAll("[data-tacgame]").forEach(b=>b.onclick=()=>{ tacticsOpen=false; scPick=null; backToLive() });
  document.querySelectorAll("[data-tacon]").forEach(b=>b.onclick=()=>{ const [u,j]=b.dataset.tacon.split(":").map(Number);
    /* round 172: a CROSS-UNIT move, on the one screen where a soccer player picks his eleven. It refused them
       (`if(u!==scPick.u)return`, below), so a midfielder could never be asked to play at the back here, while the
       roster and every other sport's diagram allowed it. The eleven is stored as a slot list PER UNIT, so editing
       those lists across units would break the formation's shape (4-2-3-1 would field 1 and 4 where it wants 2 and
       3). `swapRoles` moves the two men between ROSTER SLOTS instead, which leaves both units the right size,
       stamps each man, and charges the cost, exactly as the roster control does. Every one of the eleven is already
       tappable, so this needs no new button: pick a man, tap a man in another unit, they trade places.
       Gated, so engine 59 behaves exactly as it did. Not while a game is on, the rule since round 121. */
    /* It must NOT hijack a gesture that already meant something. Tapping a man in another unit used to simply
       re-select him, and making that swap two men for 60 Elo with no confirmation is a trap. It asks first: the
       first cross-unit tap arms the move and names both men, a second tap on the same man does it. */
    if(scPick&&scPick.j!==j&&scPick.u!==u&&typeof oopHas==="function"&&oopHas()&&typeof swapRoles==="function"){
      if(typeof live!=="undefined"&&live&&!live.done){ scPick=null; render(); return }
      if(scArm!==j){ scArm=j; render(); return }
      const a2=scPick.j; scPick=null; scArm=null; swapRoles(a2,j); return }
    scArm=null;
    scPick=scPick&&scPick.j===j?null:{u,j}; render() });
  document.querySelectorAll("[data-tacin]").forEach(b=>b.onclick=()=>{ if(!scPick)return; const [u,j]=b.dataset.tacin.split(":").map(Number); if(u!==scPick.u)return; const out=scPick.j; scPick=null;
    if(scTacticsLive()){ setActMidGame("s"+u+":"+j+":"+out); render(); return }
    const M=scMine(); if(!M)return; const Q=scSheet(SEA,M.t,M.n.opp,M.n.step,M.n.half); if(!Q||Q.v!==30)return;
    S.xiLog=S.xiLog||{}; const x=Q.u.map(q2=>q2.on.slice()); x[u]=x[u].map(k=>k===out?j:k); S.xiLog[M.t+"|"+M.idx]={x:x}; save(); render() });
  if(typeof sportBind==="function")sportBind() }

/* round 130 (engine 43): a real Premier League man's shape from his own numbers (REAL_DATA e[6], tools/real/epl.py:
   attribute:standard deviations against the men at his unit). Each attribute is drawn as any man's is (his seed, the same
   draws whatever the data holds), the ones his numbers show replaced by them, then the whole centred so his rating holds
   (attrFix: the weighted sum is his rating, exactly). Older engines: nothing (their eight as before). */
// how far his numbers move him (his rating already carries how good he is: goals a game are mostly that), measured on
// the Golden Boot (real 27-36: at full strength the top scorer ran to 42-54 a season)
const REAL_SHAPE_K=+((typeof process!=="undefined"&&process.env&&process.env.REAL_SHAPE_K)||0.6);
function REAL_SHAPE(u,p,str){ if(typeof scV43!=="function"||!scV43()||typeof attrGrp!=="function")return; const g=attrGrp(p), K=attrKeys(g), W=ATTRS.w[g]; if(!K.length)return;
  const Z={}; String(str).split(",").forEach(t=>{ const i=t.indexOf(":"); if(i>0)Z[t.slice(0,i)]=+t.slice(i+1) });
  const sd=attrScale().s*ATTR_SPREAD, R=attrRng(u,p,g); let d=K.map(k=>{ const x=R.gauss(0,sd); return Z[k]!=null&&isFinite(Z[k])?Z[k]*sd*REAL_SHAPE_K:x });
  const mean=K.reduce((t,k,j)=>t+W[k]*d[j],0); d=d.map(x=>x-mean);
  p.at=attrFix(K.map((k,j)=>Math.max(1,Math.round(p.r+d[j]))),W,K,p.r); p.ar=p.r }

/* THE STARTING ELEVEN. Round 151, Ian's tier 0.1:
   "In my starters I only see six players - this should be 11 players who are starters."
   MEASURED, and the measurement moved the fix twice. First: the engine already fields
   ELEVEN (scOnAt on a live Arsenal match, a 4-3-3: GK 1, CB 2, FB 2, CM 3, W 2, ST 1), so
   this is display, not engine, and nothing is gated. Second: the screen he reads is
   `rosterOf`, whose starters group is `R.slice(0,POS.length)` -- the first man of each
   position TYPE. That one expression is both of his counts: six in soccer, ten in
   football. A detached call to rosterView() gave eleven while the real screen gave zero,
   which is what sent me looking for the right one.
   ONE source for who starts, so no screen can drift from the pitch: the sheet for my own
   club (what the player actually picked), the automatic sheet for anyone else's, since a
   roster page is drawn for opponents too and they have no sheet. */
function scXISlots(t){
  try{
    if(!SEA||!SEA.roster||!SEA.roster[t])return null;
    /* my own club: the sheet the player set for the next match */
    if(t===S.myTeam&&typeof scMine==="function"){
      const M=scMine();
      if(M&&M.n){
        const Q=scSheet(SEA,t,M.n.opp,M.n.step,M.n.half);
        if(Q&&Q.v===30&&Q.u)return {fm:Q.fm||"",units:Q.u.map((q,u)=>({u:u,slots:(q.on||[]).slice()}))};
      }
    }
    /* anyone else's, and my own before a fixture exists: the automatic sheet */
    const day=(typeof scDayOf==="function")?scDayOf(SEA.step||0,0):0;
    const U=scUnits30(SEA,t,day); if(!U)return null;
    const fm=scBestFm30(U); const on=scAutoOn30(U,fm,false); if(!on)return null;
    U.forEach((q,u)=>{ q.n=Math.min(scN(fm,u),q.m.length) });
    return {fm:fm,units:U.map((q,u)=>({u:u,slots:(on[u]||[]).slice()}))};
  }catch(e){ return null } }
/* the flat list of starting roster slots, back to front, with each man's unit label */
function scXIFlat(t){
  const X=scXISlots(t); if(!X)return null;
  const out=[];
  X.units.forEach(g=>g.slots.forEach(j=>out.push({j:j,u:g.u,lab:SC_UNITL[g.u]||""})));
  return out.length?{fm:X.fm,men:out}:null; }
/* what the core asks every sport: which slots start, or nothing if the sport cannot say */
function sportXISlots(t){ const X=scXIFlat(t); return X?X:null }
/* the roster screen's own starters group (team and tactics reach the same answer) */
function sportStartersHTML(){
  try{
    const my=S.myTeam, R=(SEA&&SEA.roster&&SEA.roster[my])||[];
    const X=scXIFlat(my); if(!X||!R.length)return "";
    const hurt={}; try{ SEA.talent.active(my).forEach(e=>hurt[e.idx]=e) }catch(e){}
    const ink=teamColor(my);
    let av=0,ac=0;
    X.men.forEach(m=>{ const p=R[m.j]; if(p&&p.r){ av+=p.r; ac++ } });
    const rows=X.men.map(m=>{
      const p=R[m.j]; if(!p)return "";
      const inj=hurt[m.j], feat=S.featured===m.j;
      return `<div class="depth sc11${inj?' out':''}">`
        + `<div class="dpos">${esc(m.lab)}</div>`
        + `<div class="dbody"><div class="prow2${feat?' feat':''}" data-feat="${m.j}">`
        + (typeof faceSVG==="function"?faceSVG(p.n,ink,34,p.age):"")
        + `<div class="pmain"><div class="pname">${plLink(my,p.n)}`
        + ` <span class="dpos2">${esc(p.p||"")}</span>`
        + (inj?` <span class="outtag">OUT ${outFor(inj.w,my)}</span>`
              :` <span class="startag">STARTS</span>`)
        + (feat?` <span class="feattag">FEATURED</span>`:"")
        + `</div><div class="fnote">${p.r} overall${p.age?`, ${p.age}`:""}</div></div>`
        + `</div></div></div>`;
    }).join("");
    if(!rows)return "";
    return `<div class="grouphead">Your starting ${X.men.length===11?"eleven":nOf(X.men.length,"man","men")}`
      + `${X.fm?` &middot; ${esc(X.fm)}`:""}${ac?` &middot; they average ${Math.round(av/ac)}`:""}</div>`
      + `<div class="note">The eleven who start the next match, back to front. Tap a name for his page.</div>`
      + rows;
  }catch(e){ return "" } }
