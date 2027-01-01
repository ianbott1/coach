/* ============ game screens: soccer ============ */
/* The scoreboard (home side first), the run of play in five-minute spells with
   names, the evidence panel the calls are made from, the call screen with the
   staff's advice, and the replay view. */

/* ---- names ---- */
const SC_UNIT={GK:0,CB:1,FB:2,CM:3,W:4,ST:5};
/* engine 26 (stats, follow-up): who was on the pitch in each unit at a minute, from the team sheet the game kept: the
   first stretch's xi0 (1 where the man behind started) and each stretch's sb (the units changed as it began, at its
   first minute). null for a game played without a sheet (before engine 26), which names as it did. */
function scOnAt(drives,side,m){ if(!Array.isArray(drives))return null; const d0=drives.find(d=>d&&d.xi0); if(!d0||!d0.xi0[side])return null;
  // engine 30 (round 117): each unit's men on (slots), a change [unit, off, on] swapping one for another
  if(d0.xi0.v===30){ const on=d0.xi0[side].map(a=>a.slice()); drives.forEach(d=>{ const L=d&&d.sb&&d.sb[side]; if(L&&d.seg*5<(m==null?1e9:m))L.forEach(x=>{ if(Array.isArray(x)&&on[x[0]])on[x[0]]=on[x[0]].map(j=>j===x[1]?x[2]:j) }) }); return on }
  const on=d0.xi0[side].slice(); drives.forEach(d=>{ const L=d&&d.sb&&d.sb[side]; if(L&&d.seg*5<(m==null?1e9:m))L.forEach(u=>{ on[u]=on[u]?0:1 }) }); return on }
function scPlayer(team,unit,u,on){
  const R=typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[team]; if(!R)return null;   // round 128: no season (test/calibrate.js) is no man, not a crash
  if(Array.isArray(on)&&Array.isArray(on[0])){ const i=SC_UNIT[unit]; let J=on[i]; if(!J.length&&i===4)J=on[2];   // engine 30: one of the men on in the unit, by the event's draw (3-5-2's wide play: a wing-back)
    const L=J.map(j=>R[j]).filter(Boolean); return L.length?L[((u>>1)%L.length+L.length)%L.length].n:null }
  if(Array.isArray(on)){ const i=SC_UNIT[unit], p=on[i]?R[BK(i)]:R[i], q=on[i]?R[i]:R[BK(i)]; return p?p.n:q?q.n:null }   // the man the sheet had on
  const i=SC_UNIT[unit], hurt=new Set(typeof ENGINE_V!=="undefined"&&ENGINE_V<4?[]:SEA.talent?SEA.talent.active(team).map(x=>x.idx):[]);   // (a season begun before round 74: as it was)
  const p=hurt.has(i)?null:R[i], b=hurt.has(BK(i))?null:R[BK(i)];   // round 74: an injured man isn't on the pitch (as in hockey)
  // the bench gets a game now and then (rotation, a knock)
  // round 107: never the keeper: one keeper plays the match (Muse: "Nunez gets down to keep out Gentry", Nunez the backup,
  // Varga in goal on the pitch and in the box)
  const pick=(b&&(u%10)<2&&!(unit==="GK"&&(typeof ENGINE_V==="undefined"||ENGINE_V>=21)))||!p?b:p; return pick?pick.n:null;
}
// a surname shared on the ice or pitch gets its initial ("Sissoko scored on Sissoko": Instinct)
const surname=n=>{ if(!n)return ""; const L=n.split(" ").slice(-1)[0]; try{ const g=typeof live!=="undefined"&&live&&live.g; if(g&&typeof surnameIn==="function")return surnameIn(n,g) }catch(e){} return L };
/* round 89 (engine 12): who scores leans with Finishing, who assists with Passing (1.4x a spread, as the other boxes) */
function scLean(p,k){ if(typeof ENGINE_V==="undefined"||ENGINE_V<12||!p||typeof attrOf!=="function")return 1; const A=attrOf(p); if(!A||A[k]==null)return 1;
  const x=Math.exp(0.35*(A[k]-p.r)/(attrScale().s*ATTR_SPREAD));
  return ENGINE_V>=26?Math.max(1/1.4,Math.min(1.4,x)):x }   // engine 26 (stats): held to 1.4x either way, as basketball's
/* engine 26 (stats): who scores, by unit: the striker's share 0.38 -> SC_GOAL26.ST (the Golden Boot averaged 34 and reached 58,
   where it has been 27-36 in the last three Premier League seasons), the rest to wingers, midfield and set pieces */
const SC_GOAL26={ST:+((typeof process!=="undefined"&&process.env&&process.env.SC26_ST)||29),W:28,CM:23,CB:11,FB:9};
function scScorer(team,u,on){
  // who scores: strikers most, then wingers, midfield, defenders off set pieces
  let x=u%100, unit=x<38?"ST":x<64?"W":x<84?"CM":x<92?"CB":"FB";
  if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=12&&SEA&&SEA.roster&&SEA.roster[team]){ const R=SEA.roster[team], B=ENGINE_V>=26?SC_GOAL26:{ST:38,W:26,CM:20,CB:8,FB:8};
    const D30=Array.isArray(on)&&Array.isArray(on[0]);
    // engine 30: a unit's share by the men it has on against the usual shape's (two strikers score more between them; 3-5-2's
    // wing-backs take the wide men's), its lean the men's mean
    const nOn=k=>{ const i=SC_UNIT[k]; return k==="W"?on[i].length:k==="FB"?on[i].length+(on[4].length?0:on[i].length*0.5):on[i].length },
      lean30=k=>{ const J=on[SC_UNIT[k]].length?on[SC_UNIT[k]]:k==="W"?on[2]:[]; const L=J.map(j=>R[j]).filter(Boolean); return L.length?L.reduce((t,p)=>t+scLean(p,"fin"),0)/L.length:0 };
    const w=Object.keys(B).map(k=>[k,D30?B[k]*nOn(k)/SC30_NREF[SC_UNIT[k]]*lean30(k):B[k]*scLean(R[Array.isArray(on)&&on[SC_UNIT[k]]?BK(SC_UNIT[k]):SC_UNIT[k]]||R[SC_UNIT[k]],"fin")]), T=w.reduce((t,o)=>t+o[1],0); let v=(x+0.5)/100*T;
    for(const [k,wk] of w){ v-=wk; if(v<0){ unit=k; break } } }
  return {n:scPlayer(team,unit,u,on)||"a forward", unit:unit};
}
/* a goal's scorer: the man the season stamped on it when the game was played (round 74: a rewatch after a knock or a
   transfer names the same man), else the event's own draw */
function scGoalBy(team,e,on){ return e&&e.nm?{n:e.nm,unit:e.un||"ST"}:scScorer(team,(e&&e.u)||0,on) }
/* a game you watched: the goals go to the men the commentary named (core 80_season) */
function scLogCredit(tm,side,drives){
  const C={}; (drives||[]).forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k!=="goal"||e.side!==side||e.og)return; const s=scGoalBy(tm,e,scOnAt(drives,side,e.m)); if(!s.n||s.n==="a forward")return; (C[s.n]=C[s.n]||{goals:0}).goals++ }));
  return C;
}
const FINISH={
  ST:["slots it under the keeper","finishes first time from close range","turns and fires into the bottom corner","heads in at the near post","rounds the keeper and rolls it in"],
  W:["cuts inside and curls it into the far corner","arrives at the back post to tap in","beats his man and drills it low past the keeper"],
  CM:["hits one from distance that flies in","arrives late in the box and side-foots it home","scores from the penalty spot"],
  CB:["heads home from a corner","bundles it in from a set piece"],
  FB:["overlaps and finds the far corner","steers in a deflected effort"]
};
const CUE={
  // third person, naming the other side: "we can't play out from the back" was said of Stoke when Stoke were the
  // ones pressing (Instinct): the cue's side can be yours
  press:["{t} press high again; {o} can't play out from the back","Turnover high up the pitch for {t}","{t} hunt in packs: the ball's won back in {o}'s half again"],
  block:["{t} have ten men behind the ball","Another spell of sideways passing in front of {t}'s block","{t} happy to let {o} have it and sit in two banks of four"],
  wing:["Another cross from the {s} for {t}","{t} doubling up out wide on the {s}","{t} get in behind on the {s} again"],
  direct:["Long ball forward from {t}'s keeper, flicked on","{t} going route one, straight to the big man","{t} skip midfield entirely: ball over the top"]
};
const MISS=["drags it wide from close range","heads over from a corner","hits the post","blazes over with only the keeper to beat","sees a shot blocked on the line"];
/* 60.5 (28 December 2026, Ian: "In the one game i watched teams hit the post four times"). Five phrases, one in five of them the post and one in five a clearance off the line, over about fifteen misses a match: three of each, where the
   Premier League hits the woodwork about once and clears one off the line now and then. Forty places: two for the post, one for the line, the rest wide or over in the ways a shot goes wide or over */
const MISS605=(()=>{ const o=[]; [["hits the post",2],["sees a shot blocked on the line",1],["drags it wide from close range",4],["curls one wide from distance",4],["glances a header wide",4],["slices it wide from the edge of the box",4],["shoots across the face of goal and wide",4],["snatches at it and puts it wide",3],["heads over from a corner",4],["fires over from distance",4],["leans back and lifts it over",3],["blazes over with only the keeper to beat",2],["volleys over from inside the box",1]].forEach(([t,n])=>{ for(let i=0;i<n;i++)o.push(t) }); return o })();
/* a goal that does not count (30 December 2026, the realism audit: about one match in four has the ball in the net and the flag up, and this game had none). One of the shots that missed, so no score and no shot count moves */
const DISW=["has it in the net, but the flag is up: offside","puts it away, and the flag goes up: offside, no goal","slots it home and turns away, but he was a yard offside","turns it in, and it is ruled out for offside"], scDis=(e,u)=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.5&&e.k==="miss"&&!e.x9&&!e.lc&&(strHash("dis|"+(e.m||0)+"|"+(e.side||"")+"|"+u+"|"+(e.nm||""))>>>0)%1000<24;
/* the free kick that comes to nothing: one miss in eighteen is one, and more of them end in the wall than anywhere else (every free kick at goal used to be a goal or a save) */
const FKMW=["puts the free kick into the wall","drives the free kick into the wall","sees the free kick come back off the wall","curls the free kick just wide","bends the free kick round the wall and wide","gets the free kick up but not down again, over the bar","lifts the free kick over","hits the post with the free kick"], scFkm=(e,u)=>{ if(typeof ENGINE_V==="undefined"||ENGINE_V<60.5||e.k!=="miss"||e.x9||e.lc||e.un==="CB")return -1; const h=strHash("fkm|"+(e.m||0)+"|"+(e.side||"")+"|"+u+"|"+(e.nm||""))>>>0; return h%1000<56?(h>>>10)%FKMW.length:-1 };
const scMissText=(e,u)=>scDis(e,u)?DISW[u%DISW.length]:scFkm(e,u)>=0?FKMW[scFkm(e,u)]:typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.5?MISS605[(strHash("miss|"+(e.m||0)+"|"+(e.side||"")+"|"+u+"|"+(e.nm||""))>>>0)%MISS605.length]:pickOf(MISS,u>>3);
const SAVE=["saves well from","tips over a header from","gets down to keep out","spreads himself to deny"];
function pickOf(a,u){return a[u%a.length]}
/* who is booked: once per player per match. The engine books a unit (a centre-back on a yellow can see red; any other
   booking is someone else's), and the names were drawn per event, so one man was booked at 7' and 11' and stayed on
   (Muse, round 50). Each booking is named once and remembered; a second yellow goes to someone not yet booked, and
   the red to the booked centre-back. */
const CARD_NAMES=typeof WeakMap!=="undefined"?new WeakMap():null;
function cardName(g,e,tm,u,on){
  if(CARD_NAMES&&CARD_NAMES.has(e))return CARD_NAMES.get(e);
  if(e.nm)return e.nm;   // engine 43: the chains name the man (the foul's, the booked man's second)
  const B=(g.__bk=g.__bk||{}), bk=(B[tm]=B[tm]||{names:[],cb:null});
  let n;
  if(e.k==="red")n=typeof ENGINE_V!=="undefined"&&ENGINE_V>=27&&typeof scRedMan==="function"?scPlayer(tm,"CB",5,on):bk.cb||scPlayer(tm,"CB",1,on);   // engine 27: the man who sits the next match
  else{ const order=e.def?["CB","FB","CM","W","ST"]:[pickOf(["CM","FB","W","ST"],u),"CM","FB","W","ST","CB"];
    for(const unit of order){ const c=scPlayer(tm,unit,u,on); if(c&&bk.names.indexOf(c)<0){ n=c; break } }
    if(!n)n=scPlayer(tm,"CM",u,on);
    if(n){ bk.names.push(n); if(e.def&&!bk.cb&&n===scPlayer(tm,"CB",u,on))bk.cb=n } }
  if(CARD_NAMES)CARD_NAMES.set(e,n); return n }
/* one event as a line of commentary */
/* round 72: a scorer's goals in one match each get their own words ("cuts inside and curls it into the far corner"
   three times for one hat-trick: Instinct). used: per scorer, the finishes already said in this match, in order */
/* engine 60.95: the spot, the free kick and the straight red */
const SC_X9W={pen:{goal:["scores from the penalty spot"],save:["guesses right and saves the penalty from","gets down to push away the penalty from","stays big and saves the penalty from"],miss:["puts the penalty wide","sends the penalty over the bar","hits the post with the penalty"]},
  fk:{goal:["bends the free kick up over the wall and in","puts the free kick in off the inside of the net, up and over the wall","whips the free kick round the wall and past the keeper"],save:["flies across to keep out the free kick from","turns away the free kick from","holds on to the free kick from"],miss:["bends the free kick wide","sends the free kick over the bar","lifts the free kick over","curls the free kick wide of the far side"]}};
const SC_REDW={dogso:"sees red: he was the last man, and he brought him down",serious:"sees red for a two-footed lunge",violent:"sees red for throwing an elbow"};
const FINISH95={CM:["hits one from distance that flies in","arrives late in the box and side-foots it home"]};   /* the spot has its own takers */
function scFinish(s,u,used){ const L=ENGINE_V>=60.95&&FINISH95[s.unit]||FINISH[s.unit]; if(!used)return pickOf(L,u>>2);
  const k=s.unit+"|"+s.n, S=used[k]=used[k]||new Set(); if(S.size>=L.length)S.clear();
  const n=L.length, i0=((u>>2)%n+n)%n; for(let j=0;j<n;j++){ const i=(i0+j)%n; if(!S.has(i)){ S.add(i); return L[i] } } return L[i0] }
/* the words for one event as the match has them so far: every earlier goal counted, so a row and its clip agree */
/* the man a big game may lose (core 59_playhurt): the best of those who start, the goalkeeper aside */
function phMan(t,R,h,ctx,sd){ const Q=ctx&&ctx.xi&&ctx.xi[sd]; if(!Q||Q.v!==30&&ctx.xi.v!==30)return null; let b=-1; Q.u.forEach((q,u)=>{ if(u&&Array.isArray(q.on))q.on.forEach(j=>{ if(R[j]&&!h.has(j)&&(b<0||R[j].r>R[b].r))b=j }) }); return b<0?null:{i:b,n:R[b].n,bk:null} }
/* the kicks of a shoot-out (31 December 2026), made from the tie: the engine settles who wins it and no more */
function scKicks(g,pens,sh,sa){ const win=pens===g.home?"home":pens===g.away?"away":pens;
  for(let tr=0;tr<80;tr++){ const r=mulberry32(strHash("pk|"+g.home+"|"+g.away+"|"+(sh||0)+"|"+(sa||0)+"|"+tr)>>>0), A=[], sc={home:0,away:0}, n={home:0,away:0}, ord=r()<0.5?["home","away"]:["away","home"]; let w=null;
    for(let k=0;k<16&&!w;k++)for(const sd of ord){ const z=r(), ok=z<0.755; n[sd]++; if(ok)sc[sd]++; A.push({side:sd,k:ok?"goal":z<0.93?"save":"miss",how:z<0.955?"wide":z<0.98?"over":"post",u:Math.floor(r()*100),n:n[sd],h:sc.home,a:sc.away}); const L=x=>Math.max(0,5-n[x]), o=sd==="home"?"away":"home";
      if(k<5?sc.home>sc.away+L("away"):sd===ord[1]&&sc.home>sc.away){ w="home"; break } if(k<5?sc.away>sc.home+L("home"):sd===ord[1]&&sc.away>sc.home){ w="away"; break } }
    if(w===win){ A.forEach(a=>{ a.win=w }); return A } }
  return [] }
function scKickScore(g,pens,sh,sa){ const A=scKicks(g,pens,sh,sa), z=A[A.length-1]; return z?Math.max(z.h,z.a)+"-"+Math.min(z.h,z.a):"" }
function scKickText(e){ const a=String(e.nm||"").split(" ").slice(-1)[0], u=e.u||0; return e.k==="goal"?[`${a} sends the keeper the wrong way`,`${a} puts it in the corner`,`${a} rolls it in`,`${a} finds the top corner`][u%4]:e.k==="save"?[`The keeper guesses right and keeps out ${a}`,`${a}'s penalty is saved`][u%2]:e.hw==="over"?`${a} puts it over the bar`:e.hw==="post"?`${a} hits the post`:`${a} puts it wide` }
function scEventTextIn(g,drives,e){ const used={__D:drives}; for(const d of drives||[])for(const x of d.ev||[]){ if(x===e)return scEventText(g,x,used); if(x.k==="goal")scEventText(g,x,used) }
  return scEventText(g,e) }
function scEventText(g,e,used){
  const surname=n=>surnameIn(n,g);   // an initial when both sides have the surname
  const tm=e.side==="home"?g.home:g.away, opp=e.side==="home"?g.away:g.home, u=e.u||0;
  // engine 26: the men the team sheet had on at that minute (the match's drives: the caller's, else the game's)
  const D=(used&&used.__D)||(g&&g.drives)||(typeof live!=="undefined"&&live&&live.g===g?live.drives:null), on=scOnAt(D,e.side,e.m), onO=scOnAt(D,e.side==="home"?"away":"home",e.m);
  if(e.k==="goal"&&e.og){ const s=scGoalBy(tm,e,on).n, o=surname(e.og), of=s+(/s$/.test(s)?"'":"'s");   // his side's goal, so it is his row; never his goal
    return {team:tm,tag:"OWN GOAL",text:[`${of} cross is turned into his own net by ${o}`,`${of} shot goes in off ${o}, an own goal`,`${of} low ball across goal comes off ${o} and in, an own goal`,`${of} shot is on its way past the post until ${o} puts it into his own net`][u%4]} }
  if(e.lc&&(e.k==="goal"||e.k==="save"||e.k==="miss")){ const gk=e.gk||scPlayer(opp,"GK",u,onO)||"the keeper"; return {team:e.k==="save"?opp:tm,tag:e.k==="goal"?"GOAL":"",text:sclText(e,e.k==="save"?surname(e.nm):e.nm,surname(gk))} }
  if(e.cp&&e.nm&&(e.k==="goal"||e.k==="save"||e.k==="miss")){ const sv=e.k==="save", gk=e.gk||scPlayer(opp,"GK",u,onO)||"the keeper"; return {team:sv?opp:tm,tag:e.k==="goal"?"GOAL":"",text:cldText(e,sv?surname(e.nm):e.nm,surname(gk))} }
  if(e.x9&&e.nm&&SC_X9W[e.x9]){ const W=SC_X9W[e.x9], sv=e.k==="save", gk=e.gk||scPlayer(opp,"GK",u,onO)||"the keeper", t=W[e.k][u%W[e.k].length]; return {team:sv?opp:tm,tag:e.k==="goal"?"GOAL":"",text:sv?`${surname(gk)} ${t} ${surname(e.nm)}`:`${e.nm} ${t}`} }
  if(e.k==="goal"){ const s=scGoalBy(tm,e,on); return {team:tm,tag:"GOAL",text:`${s.n} ${scFinish(s,u,used)}`} }
  if(e.k==="save"){ const s=e.nm?{n:e.nm,unit:e.un||"ST"}:scScorer(tm,u,on), gk=e.gk||scPlayer(opp,"GK",u,onO)||"the keeper";   // engine 42: the chain's shooter and keeper
    // round 72: the row is the keeper's, as its sentence is: "Fulham Orozco gets down to keep out Faulkner" put
    // Sunderland's keeper under Fulham (Instinct); every other row names the team of the man it starts with, as hockey's saves do
    return {team:opp,tag:"",text:`${surname(gk)} ${pickOf(SAVE,u>>3)} ${surname(s.n)}`} }
  if(e.k==="miss"){ const s=e.nm?{n:e.nm,unit:e.un||"ST"}:scScorer(tm,u,on); return {team:tm,tag:"",text:`${s.n} ${scMissText(e,u)}`} }
  if(e.k==="yellow"){ const n=cardName(g,e,tm,u,on);
    return {team:tm,tag:"YELLOW",text:`${n||"a defender"} booked${e.def&&n===scPlayer(tm,"CB",u,on)?" (centre-back)":""}`} }
  if(e.k==="red"){ const n=cardName(g,e,tm,u,on); return {team:tm,tag:"RED",text:`${n||"The centre-back"} ${SC_REDW[e.rk]||"sees a second yellow"}. Down to ten.`} }
  if(e.k==="cue"){ const line=fillTok(fillTok(fillTok(pickOf(CUE[e.cue],u),"t",tm),"o",opp),"s",u%2?"left":"right");
    return {team:tm,tag:"",text:line,cue:true} }
  // engine 26: a change (the names the engine kept when it was made) and a change of approach
  if(e.k==="hurt")return {team:tm,tag:phTag(e),text:phSay(e)};
  if(e.k==="sub")return {team:tm,tag:"SUB",text:`${surname(e.pin||"")} on for ${surname(e.pout||"")}${e.u!=null&&SC_UNITW[e.u]?" ("+SC_UNITW[e.u]+")":""}`};
  if(e.k==="shift")return {team:tm,tag:"",text:`${tm} ${SC_SHIFT[e.app]||"change their approach"}`};
  return {team:tm,tag:"",text:""};
}
const SC_SHIFT={press:"push up and press higher",block:"drop deeper and sit on it",wing:"look to work it wide",direct:"start going long and direct"};
/* the stretch after the ninetieth minute is added time in a league match; only a knockout's (ot) is extra time (league matches ended under "Extra time") */
function segLabel(d){ return d.seg>=SEGS?(d.so?"Penalties":d.ot?"Extra time":typeof live!=="undefined"&&live&&(live.finishing||live.done)?"Full time":"Added time"):segClock(d.seg) }
/* the replay script: one row per event, a quiet row for a quiet spell */
function driveScript(g,drives){
  const out=[], used={__D:drives};
  drives.forEach(d=>{
    if(d.seg>=SEGS){ const hw=d.pens?d.pens==="home":d.sh>d.sa, tm=hw?g.home:g.away;
      (d.ev||[]).forEach(e=>{const t=scEventText(g,e,used); out.push({seg:d.seg,clock:e.m+"'",team:t.team,outcome:t.tag,text:t.text,h:d.sh,a:d.sa})});
      if(d.ot||d.so)out.push({seg:d.seg,clock:d.so?"PENS":"ET",team:tm,outcome:d.so?"PENALTIES":"",text:d.so?`win it ${scKickScore(g,d.pens,d.sh,d.sa)} on penalties`.replace("  "," "):`win it in extra time`,h:d.sh,a:d.sa});
      return }
    let sh=d.sh-d.h, sa=d.sa-d.a;
    const ev=(d.ev||[]).filter(e=>e.k!=="cue"||((e.u||0)%3===0));
    if(!ev.length){ out.push({seg:d.seg,clock:segClock(d.seg),team:"",outcome:"",text:"",h:sh,a:sa,quiet:true}); return }
    ev.forEach(e=>{ if(e.k==="goal"){ if(e.side==="home")sh++; else sa++ }
      const t=scEventText(g,e,used); out.push({seg:d.seg,clock:e.m+"'",team:t.team,outcome:t.tag,text:t.text,h:sh,a:sa,cue:t.cue}) });
  });
  return out;
}
/* a computer game: eighteen spells whose goals add up to the final score */
function gameScript(g,rosterHome,rosterAway,seed){
  const rng=new RNG(seed), out=[];
  const reg=g.ot?Math.min(g.hp,g.ap):null;
  const split=(tot)=>{const v=Array.from({length:SEGS},()=>0); for(let i=0;i<tot;i++)v[rng.int(SEGS)]++; return v};
  const hs=split(reg!==null?reg:g.hp), as=split(reg!==null?reg:g.ap); let sh=0,sa=0;
  for(let s=0;s<SEGS;s++){ sh+=hs[s]; sa+=as[s]; const ev=[];
    for(let i=0;i<hs[s];i++)ev.push({m:s*5+1+rng.int(5),side:"home",k:"goal",u:rng.int(100)});
    for(let i=0;i<as[s];i++)ev.push({m:s*5+1+rng.int(5),side:"away",k:"goal",u:rng.int(100)});
    if(rng.r()<0.25)ev.push({m:s*5+1+rng.int(5),side:rng.r()<0.5?"home":"away",k:rng.r()<0.5?"save":"miss",u:rng.int(100)});
    ev.sort((x,y)=>x.m-y.m);
    out.push({seg:s,h:hs[s],a:as[s],sh:sh,sa:sa,ev:ev}) }
  if(reg===null&&g.pens)out.push({seg:SEGS,sh:g.hp,sa:g.ap,so:true,pens:g.pens===g.home?"home":"away",h:0,a:0,ev:[]});   /* a shoot-out straight after ninety */
  if(reg!==null)out.push({seg:SEGS,sh:g.hp,sa:g.ap,ot:1,so:!!g.so,pens:g.pens?(g.pens===g.home?"home":"away"):null,h:g.hp-reg,a:g.ap-reg,ev:[]});
  return driveScript(g,out);
}
function liveGapFor(L,mult){
  const d=L.drives[L.drives.length-1];
  const n=d&&d.ev?d.ev.filter(e=>e.k!=="cue"||((e.u||0)%3===0)).length:0;
  const base=n?1300+n*350:520;
  return Math.max(110,Math.round(base*0.52/mult));
}

/* ---- the scoreboard ---- */
function scoreTop(g,H,A,label,cls){
  return `<div class="wtop ${cls||""}">
    <div class="wlabel">${label}</div>
    <div class="wscore">
      <div class="wside ${H>A?'lead':''}"><span class="wt">${esc(g.home)}</span><span class="wn">${H}</span></div>
      <div class="wside ${A>H?'lead':''}"><span class="wt">${esc(g.away)}</span><span class="wn">${A}</span></div>
    </div>`;
}
function liveScoreboard(){
  const g=live.g, my=S.myTeam, H=liveH(), A=liveA();
  const held=live.hold&&!live.ask, last=held?live.drives[live.hold.n-1]:live.drives[live.drives.length-1];   // round 93: while the score is held, the clock is the held one (pro basketball read END OF Q4 at 84-94, then finished 105-106)
  const lab=`<span class="live"></span>${live.hold&&!live.ask&&live.hold.clock?esc(live.hold.clock):!last?"KICK-OFF":esc(segLabel(last))}
      ${g.label?" &middot; "+esc(g.label):g.title?" &middot; "+esc(g.title)+(g.neutral?"":(g.home===my?", at home":", away")):(g.neutral?"":(g.home===my?" &middot; at home":" &middot; on the road"))}`;
  // round 103: the match's numbers so far (the full match brings them up to its clock as it plays)
  let st=""; try{ if(HL_SPORT.spTally){ const pb=live.pb&&live.pb.d&&!live.done, upto=pb?pbUpto():held?live.hold.n:live.drives.length; st=`<div class="scstats">${HL_SPORT.spTallyHTML(HL_SPORT.spTally(live,upto,null,null))}</div>` } }catch(e){}
  const pb2=live.pb&&live.pb.d&&!live.done, up2=pb2?pbUpto():held?live.hold.n:live.drives.length;   // round 107: the bars stop at the stretches shown
  return scoreTop(g,H,A,lab)+momentumHTML(g,live.drives.slice(0,up2>=0?up2:live.drives.length))+st+`</div>`;
}
/* the momentum bar: a bar for each five minutes, above the line for the home
   side when it was on top, below for the away side; the size is how much */
function momentumHTML(g,drives){
  const segs=drives.filter(d=>typeof d.mom==="number");
  const hc=teamInk(g.home), ac=teamInk(g.away), W=300, H=44, mid=H/2, bw=W/SEGS;
  const bars=segs.map((d,i)=>{ const v=d.mom-0.5, h=Math.min(mid-2,Math.abs(v)*2*(mid-2)+1.5);
    const goal=d.ev&&d.ev.find(e=>e.k==="goal");
    return `<rect x="${(i*bw+1.5).toFixed(1)}" y="${(v>=0?mid-h:mid).toFixed(1)}" width="${(bw-3).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${v>=0?hc:ac}"/>`+
      (goal?`<circle cx="${(i*bw+bw/2).toFixed(1)}" cy="${goal.side==="home"?3.5:H-3.5}" r="3" fill="var(--sodium)"/>`:"")}).join("");
  return `<div class="mom"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Momentum">
    <line x1="0" y1="${mid}" x2="${W}" y2="${mid}" stroke="var(--line)" stroke-width="1"/>
    <line x1="${W/2}" y1="2" x2="${W/2}" y2="${H-2}" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 3"/>${bars}</svg>
    <div class="momkey"><span style="color:${hc}">${esc(g.home)}</span><span>momentum</span><span style="color:${ac}">${esc(g.away)}</span></div></div>`;
}

/* ---- the evidence ---- */
/* how the other side is playing, in numbers: what each approach leaves behind */
function tellRows(T){
  const n=Math.max(1,T.n), per=x=>(x/n*9).toFixed(1);   // per forty-five minutes
  const pos=Math.round(50+T.pos/n);
  return [["Possession",pos+"%","Low: sitting deep (a block) or going direct. High: pressing.",pos<=42?"lo":pos>=56?"hi":""],
    ["Turnovers forced in our half",per(T.to),"A high press wins it back near our goal.",T.to/n>=1.15?"hi":""],
    ["Crosses",per(T.cr),"Lots: they're overloading the flanks.",T.cr/n>=1.05?"hi":""],
    ["Long balls",per(T.lb),"Lots: they're going direct.",T.lb/n>=1.3?"hi":""]];
}
/* the scouting report: how they set up in their last few games, and how the
   game in front of you tilts it (a stronger side presses or goes wide more,
   a weaker one sits deeper or goes direct) */
function reportHTML(dp,g,my){
  const opp=g.home===my?"away":"home", oppName=g[opp], R=dp.report, n=dp.n||6;
  const e=live&&live.eng&&live.eng.gap!==undefined?(opp==="home"?live.eng.gap:-live.eng.gap):0;
  const tilt=e>60?`${esc(oppName)} are the stronger side today: sides like that press or go wide more often than usual.`
    :e<-60?`${esc(oppName)} are the weaker side today: sides like that sit deeper or go direct more often than usual.`
    :`An even game on paper: they're likeliest to play their usual way.`;
  return `<div class="evid"><div class="evh">${(function(){ var P=(typeof scoutPrior==="function")?scoutPrior(dp.gp):{full:true}; return P.full?esc(oppName)+": their last "+n+" games" : P.none?esc(oppName)+": how this side is built" : esc(oppName)+": how this side is built, with only "+P.few+" game"+(P.few>1?"s":"")+" on them"; })()}</div>${styleRosterLine(oppName)}
    ${APPROACH_KEYS.map(k=>`<div class="evr"><span class="evk">${esc(APPROACH[k].l)}</span><span class="evv">${scoutRow(R[k],n,dp.gp)}</span></div>`).join("")}
    <div class="evn">Most clubs have a usual way of playing, but not every week. ${tilt} Get it right and the work you did all week shows; get it wrong and you're out of shape until you change it.</div>${splitNote(R)}${prepExtraHTML()}</div>`;
}
function evidenceHTML(g,my,d,kind){
  if(!d||!d.T)return "";
  const opp=g.home===my?"away":"home", me=g.home===my?"home":"away", oppName=g[opp];
  if(kind==="flank"){
    const F=live.eng.S[me].fl;
    return `<div class="evid"><div class="evh">Where our attacks got through, first half</div>
      <div class="flankbar"><span>Left <b>${F[0]}</b></span><i style="--l:${(100*F[0]/Math.max(1,F[0]+F[1])).toFixed(0)}%"></i><span><b>${F[1]}</b> Right</span></div>
      <div class="evn">A full-back having a hard day shows up here. It's a count, so a small gap can be luck.</div></div>`;
  }
  const T2=d.T2&&d.T2[opp], rows2=T2&&T2.n>0?tellRows(T2):null, rows=tellRows(rows2&&d.TA&&d.TA[opp]?d.TA[opp]:d.T[opp]);
  // in the second half: since half-time beside the whole match, so a change shows (a small sample, said so)
  // since half-time as plain counts: ten minutes scaled to 45 printed "36.0 turnovers", and its few possible
  // values made two matches' panels look identical (Grokbot)
  const cnt2=rows2?[rows2[0][1],T2.to,T2.cr,T2.lb]:null;
  return `<div class="evid"><div class="evh">How ${esc(oppName)} are playing it <span>${rows2?`per 45 | last ${T2.n*5} min`:"per 45 minutes"}</span></div>
    ${rows.map((r,i)=>`<div class="evr ${r[3]}"><span class="evk">${r[0]}</span><span class="evv">${r[1]}${rows2?` | ${cnt2[i]}`:""}</span></div>`).join("")}
    ${rows2?`<div class="evn">Left: the whole match, per 45 minutes. Right: counts since half-time, only ${T2.n*5} minutes: a hint, not proof.</div>`:""}
    ${firstReadTip()}<div class="evn">League average: possession 50%, turnovers 6.3, crosses 5.4, long balls 6.3.</div></div>`;
}
/* the change behind a final-ten-minutes call, by name (round 44): who comes on, who comes off */
function finalSub(my,o){
  const R=SEA&&SEA.roster&&SEA.roster[my]; if(!R)return "";
  // round 120 (Grokbot: "Park the bus: a defender on" offered Roux, already taken off, on for Ashton): the call sets how
  // you play the last ten minutes and makes no change, so on the full squad (engine 30 on) it names none. Changes are
  // the change buttons, built from who is on, on the bench and already off
  if(typeof live!=="undefined"&&live&&live.eng&&live.eng.XI)return "";
  const nm=i=>R[i]&&R[i].n?surname(R[i].n):null, P=p=>POS.findIndex(x=>x.p===p);
  const sw={push:[BK(P("ST")),P("CB")], sit:[BK(P("CB")),P("ST")], win:[BK(P("W")),P("CM")], press:[BK(P("W")),P("CM")], probe:[BK(P("CM")),P("W")]}[o]; if(!sw)return "";
  // round 107: only a man on the bench comes on, and only a man on the pitch goes off (Muse: "Dimitrov on, Odom off" with
  // Dimitrov in from the start, in for a hurt starter). A starter out hurt: his backup is playing, so neither is named.
  const hurt=new Set(SEA.talent&&typeof SEA.talent.active==="function"?SEA.talent.active(my).map(x=>x.idx):[]);
  if(hurt.has(sw[1])||hurt.has(sw[0])||hurt.has(sw[0]-POS.length))return "";
  const on=nm(sw[0]), off=nm(sw[1]); return on&&off?`${on} on, ${off} off`:"";
}
/* round 95: the 80' call's evidence, each back line's legs as the staff read them (a little off) */
function legsHTML(dp){ const L=dp&&dp.legs; if(!L)return "";
  const w=v=>v<=50?"gone":v<=60?"going":v<=72?"holding":"fresh", bar=(n,v)=>`<div class="legrow"><span>${n}</span><b>${v}</b><i>${w(v)}</i></div>`;
  return `<div class="legs"><div class="legh">Legs at the back, as the staff read them</div>${bar("Theirs",L.theirs)}${bar("Yours",L.mine)}<div class="legn">Going at them pays against tired legs, and opens you up against fresh ones. The read is a few points off either way.</div></div>` }
/* the table, beside the late calls (round 44): a point against three, in places. A league game in the season only. */
function tableStakesHTML(g,my){
  if(MOM||!SEA||SEA.phase!=="week"||g.cup||typeof LEAGUE.points!=="function"||!CONF[my])return "";
  const div=NAMES.filter(t=>CONF[t]===CONF[my]), P=t=>LEAGUE.points(t,SEA), me=P(my);
  const left=SEA.sched.filter(x=>x.week>SEA.step&&!x.cup&&(x.home===my||x.away===my)).length;
  const place=pts=>1+div.filter(t=>t!==my&&P(t)>pts).length, tied=pts=>div.filter(t=>t!==my&&P(t)===pts);
  const say=pts=>{ const T=tied(pts); return `${ordinal(place(pts))}${T.length>5?", level with most of the table":T.length?`, level with ${esc(T[0])}${T.length>1?` and ${T.length-1} more`:""}`:""}` };
  return `<div class="evid"><div class="evh">What it means in the table <span>before tonight's other results</span></div>
    <div class="evr"><span class="evk">Now</span><span class="evv">${say(me)} on ${me} point${me===1?"":"s"}</span></div>
    <div class="evr"><span class="evk">A win (three)</span><span class="evv">${me+3} points: ${say(me+3)}</span></div>
    <div class="evr"><span class="evk">A draw (one)</span><span class="evv">${me+1} point${me+1===1?"":"s"}: ${say(me+1)}</span></div>
    <div class="evn">${left} league game${left===1?"":"s"} left after this one. A draw is a point; a win is three.</div></div>`;
}
function statStrip(g,d){
  if(!d||!d.st)return "";
  const H=d.st.home, A=d.st.away;
  return `<div class="sstrip"><span>${H[0]} <i>shots</i> ${A[0]}</span><span>${H[1]} <i>on target</i> ${A[1]}</span></div>`;
}

/* ---- the run of play ---- */
function playsHTML(list,my,g){
  const rows=[], used={__D:list};
  list.forEach(d=>{
    const ev=(d.ev||[]).filter(e=>e.k!=="cue"||((e.u||0)%3===0));
    let sh=d.sh-d.h, sa=d.sa-d.a;
    ev.forEach(e=>{ if(e.k==="goal"){ if(e.side==="home")sh++; else sa++ }
      const t=scEventText(g,e,used); rows.push({m:e.m,team:t.team,tag:t.tag,text:t.text,h:sh,a:sa,cue:t.cue,goal:e.k==="goal",card:e.k==="red"||e.k==="yellow"}) });
  });
  return rows.slice().reverse().map(r=>`<div class="play ${r.team===my?'mine':''} ${r.goal?'goalrow':''} ${r.cue?'cue':''}">
      <span class="pq">${r.m}'</span>
      <div class="ptxt">${r.cue?"":`<b>${esc(r.team)}</b> `}${esc(r.text)}${r.tag?` <span class="dtag ${r.tag==="GOAL"?'sc':r.tag==="RED"?'rd':'yl'}">${esc(r.tag)}</span>`:""}</div>
      <span class="pscore">${r.h}&ndash;${r.a}</span></div>`).join("");
}
/* round 137 (Ian: "move the stats below, not above. Ian does not read them where they are"): the play by play and
   the stats panel sit under the run of play, right above the action bar. The note is here and not in the markup
   because an HTML comment inside the template changes every golden's screens hash without changing a word a
   reader sees, which is exactly what it did. */
function liveView(){
  const g=live.g, my=S.myTeam, last=live.drives[live.drives.length-1]||null;
  const venue=g.neutral?(g.site||"neutral site"):g.home;
  return `<div class="watchwrap">
    ${liveScoreboard()}
    ${typeof hlBox==="function"?hlBox():""}
    <div class="grouphead">Run of play</div>
    <div class="plays">${playsHTML(liveShownNow(),my,g)||`<div class="empty">${owlMark(40)}<span>Kick-off at ${esc(venue)}&hellip;</span></div>`}</div>
    ${typeof hlFeedHTML==="function"?hlFeedHTML():""}<div class="actionbar">
      <div class="wspeed">${SPEEDS.map(s=>`<button class="spbtn" data-speed="${s[0]}"
        aria-pressed="${(S.watchSpeed||"normal")===s[0]}">${s[2]}</button>`).join("")}</div>
      <div class="wctl">
        <button class="wbtn" id="wpause">${live.paused?"&#9654; Play":"&#10073;&#10073; Pause"}</button>
        <button class="wbtn ${live.paused?'hot':''}" id="wstep" title="Or press the right arrow">Next five minutes &rarr;</button>
        <button class="wbtn" id="wskip" title="Plays on at once and stops at your next call (or press Enter)">Skip to next call</button>
      </div>
    </div></div>`;
}
function liveCallView(){
  const dp=live.ask.dp, g=live.g, my=live.ask.team||S.myTeam;
  const mine=live.ask.mine, theirs=live.ask.theirs, last=live.drives[live.drives.length-1]||null;
  const whose=!live.h2h?"Your call"
    :esc((my===S.myTeam?S.career.name:S.coaches[live.h2h.coach].career.name)+"'s call · "+my);
  const desc=o=>dp.k==="turn"||dp.k==="hurt"||dp.k==="rule"?tnDesc(dp,o):(dp.k==="read"||dp.k==="prep")&&COUNTERS[o]?COUNTERS[o].d:(dp.k==="final"?finalSub(my,o):"");
  return `<div class="watchwrap">
    ${liveScoreboard()}
    <div class="callbox">
      <div class="wlabel">${whose}</div>
      <div class="calltitle">${esc(dp.h)}</div>
      <div class="callscore">${esc(my)} ${mine} &middot; ${esc(g.home===my?g.away:g.home)} ${theirs}</div>
      <div class="callsub">${esc(dp.q||"")}</div>
    </div>
    ${tnTop(g,my,dp)}${dp.k==="prep"?reportHTML(dp,g,my):dp.k==="read"||dp.k==="flank"?evidenceHTML(g,my,last,dp.k):dp.k==="late"||dp.k==="final"?legsHTML(dp)+tableStakesHTML(g,my):""}
    <div class="grouphead staffhead">The staff room</div>
    <div class="staffroom">${staffAdvice(dp,{mine:mine,theirs:theirs,q:live.drives.length,g:g,my:my}).map(s=>
      `<div class="say"><span class="facewrap ${s.who}">${staffFaceOf(s.who)}</span>
        <div class="saybody"><span class="sayname">${esc(staffNameOf(s.who))}</span>
        <span class="saytext">${esc(staffLineOf(s.who,s.line))}</span></div></div>`).join("")}</div>
    <div class="callopts">${dp.opts.map(o=>
      `<button class="advance callbtn" data-call="${esc(o[0])}">${esc(o[1])}${desc(o[0])?`<small>${esc(desc(o[0]))}</small>`:""}</button>`).join("")}</div>
    <div class="grouphead">Run of play</div>
    <div class="plays">${playsHTML(live.drives.slice(-4),my,g)}</div>
  </div>`;
}

/* ---- replays ---- */
function startWatch(g){
  if(!g||!SEA.roster)return;
  const drives=(g.drives&&g.drives.length)?g.drives:null;
  watch={g:g, script:drives?driveScript(g,drives):gameScript(g,SEA.roster[g.home],SEA.roster[g.away],watchSeed(g)),
         i:-1, paused:(S.watchStep===true)};
  reveal=null;
  tickWatch();
}
function watchView(){
  const g=watch.g, my=S.myTeam;
  const upto=watch.script.slice(0,Math.max(0,Math.min(watch.i+1,watch.script.length)));
  const cur=upto[upto.length-1]||null;
  const H=cur?cur.h:0, A=cur?cur.a:0, done=watch.i>=watch.script.length, tip=watch.i<0;
  const mine=(g.home===my)?H:A, theirs=(g.home===my)?A:H;
  const pens=g.pens?(g.pens===my||(g.pens==="home"&&g.home===my)||(g.pens==="away"&&g.away===my)):null;
  const res=done?(g.home!==my&&g.away!==my?watchRes(g,mine,theirs,pens):mine>theirs||(mine===theirs&&pens===true)?"WIN":mine===theirs&&pens===null?"DRAW":"LOSS"):"";
  const lab=done?`FINAL &middot; ${res}`
        :!done&&watch.hlClock&&typeof HL!=="undefined"&&HL.cur?`<span class="live"></span>${esc(watch.hlClock)}`:tip?`<span class="live"></span>KICK-OFF &middot; ${esc(g.title||g.site||(g.home===my?"at home":"on the road"))}`
        :`<span class="live"></span>${esc(cur.clock)}`;
  const rows=upto.filter(e=>!e.quiet);
  return `<div class="watchwrap">
    ${scoreTop(g,H,A,lab,done?(res==="WIN"?'win':res==="LOSS"?'loss':''):'')}${typeof hlBox==="function"?hlBox():""}</div>
    <div class="grouphead">Run of play</div>
    <div class="plays">${rows.slice().reverse().map(e=>`<div class="play ${e.team===my?'mine':''} ${e.outcome==="GOAL"?'goalrow':''} ${e.cue?'cue':''}">
      <span class="pq">${esc(e.clock)}</span>
      <div class="ptxt">${e.cue?"":`<b>${esc(e.team)}</b> `}${esc(e.text)}${e.outcome?` <span class="dtag ${e.outcome==="GOAL"?'sc':e.outcome==="RED"?'rd':e.outcome==="YELLOW"?'yl':'sc'}">${esc(e.outcome)}</span>`:""}</div>
      <span class="pscore">${e.h}&ndash;${e.a}</span></div>`).join("")
      ||`<div class="empty">${owlMark(40)}<span>Waiting for kick-off&hellip;</span></div>`}</div>
    <div class="actionbar">
      ${done?`<button class="wbtn" id="wrew" title="Or press the left arrow">&larr; Back into the game</button><button class="advance" id="wdone">Back to the season</button>`
      :`<div class="wspeed">${SPEEDS.map(s=>`<button class="spbtn" data-speed="${s[0]}"
          aria-pressed="${(S.watchSpeed||"normal")===s[0]}">${s[2]}</button>`).join("")}</div>
        <div class="wctl wctls">
          <button class="wbtn" id="wrew" title="Or press the left arrow">&larr; Back</button>
          <button class="wbtn" id="wpause">${watch.paused?"&#9654; Play":"&#10073;&#10073; Pause"}</button>
          <button class="wbtn ${watch.paused?'hot':''}" id="wstep" title="Or press the right arrow">Next &rarr;</button>
          <button class="wbtn" id="wskip">Skip</button>
          <input class="wscrub" id="wscrub" type="range" min="0" max="${Math.max(0,watch.script.length-1)}" value="${Math.max(0,Math.min(watch.i,watch.script.length-1))}" aria-label="Move through the game">
          <span class="wat" id="wat">${typeof watchAtLabel==="function"?watchAtLabel(watch.script[Math.max(0,Math.min(watch.i,watch.script.length-1))],watch.i):""}</span>
        </div>`}
    </div></div>`;
}

/* ---- after the game: were your reads right? ---- */
/* what the evidence said, when it pointed the other way: a read the numbers
   got wrong is a noisy sample, not a coin flip, and the verdict says so */
function readNote(e){
  if(e.k==="flank"&&e.unclear)return " The count was nearly level, a coin flip, so it isn't graded either way.";
  if(sigOff(e))return sigNote(e);
  if(e.k==="read"&&e.evid&&e.evid!==e.truth&&APPROACH[e.evid])
    return e.right?` The numbers pointed to ${APPROACH[e.evid].l}; your read was better than they were.`
      :` The numbers at the time pointed to ${APPROACH[e.evid].l}: a short stretch can mislead.`;
  if(e.k==="prep"&&e.split){ const by=typeof e.split==="string"?" "+e.split:"";   // "3-3": their last games, by system
    return ` The report was split${by}, a coin flip, so it isn't graded either way.` }
  return "";
}
/* what you chose, for the start of the card's line: one line said "First read and second read: ... the answer was
   'Go long'" when that was the pre-match pick and the cross was for a later one (Grokbot) */
function readPickLabel(e){ if(e.k==="turn"||e.k==="hurt"||e.k==="rule")return e.lab; if(e.waited)return "Wait and see"; const o=COUNTERS[e.pick]; return o?o.l:e.k==="flank"?`Overload the ${e.pick}`:"" }
function readText(e){ return readTextBase(e)+readNote(e) }
function readTextBase(e){ if(e.k==="turn"||e.k==="hurt"||e.k==="rule")return tnRead(e);
  if(e.waited)return e.unclear?`You waited and saw: the report was split, so there was nothing to set up for. They came out ${APP_ING[e.truth]}.`:e.right?`You waited, and it paid: the report pointed to ${APPROACH[e.fav].l}, and they came out ${APP_ING[e.truth]}.`:`You waited, and it cost you: the report was right, they came out ${APP_ING[e.truth]}.`;
  if(e.k==="read")return e.right?`Your read was right: they were ${APP_ING[e.truth]}.`
    :`They were ${APP_ING[e.truth]}: the answer was "${COUNTERS[APPROACH[e.truth].counter].l}".`;
  if(e.k==="prep")return e.right?`Your preparation was right: they came out ${APP_ING[e.truth]}.`
    :`You set up for the wrong thing: they came out ${APP_ING[e.truth]}.`;
  // "Right flank:" meant "correct" and read as the right-hand flank, naming the wrong side beside a tick (Muse)
  if(e.k==="corner"||e.k==="cornerd")return sclRead(e); if(e.k==="cha"||e.k==="chd")return cldRead(e);
  if(e.k==="flank")return e.right?`You read it correctly: the ${e.truth} flank was their weak one.`
    :`Their weak side was the ${e.truth} flank, not the ${e.pick}.`;
  return "";
}
