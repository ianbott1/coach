/* ============ game screens: hockey ============ */
/* The scoreboard (visitors first, as on any rink's clock), the run of play in
   five-minute spells with names, the evidence each call is made from, the
   call screen with the staff's advice, and the replay view. */

/* ---- names ---- */
const HK_UNIT={C:0,LW:1,RW:2,D:3,D2:4,G:5};
/* the man a big game may lose (core 59_playhurt): the best skater of the first line and pair */
function phMan(t,R,h){ let b=-1; for(let i=0;i<5;i++)if(R[i]&&!h.has(i)&&(b<0||R[i].r>R[b].r))b=i; if(b<0)return null; const k=R[BK(b)]; return {i:b,n:R[b].n,bk:k&&!h.has(BK(b))?k.n:null} }
function hkPlayer(team,unit,u){
  const R=SEA.roster&&SEA.roster[team]; if(!R)return null;
  const i=HK_UNIT[unit], hurt=new Set(SEA.talent?SEA.talent.active(team).map(x=>x.idx):[]);
  if(hkDeep(R)){ const M=hkMen(R,i,hurt,typeof deployOf==="function"?deployOf(SEA,team):null); let x=((u%100)+0.5)/100;   // engine 28: by the lines' ice
    for(const o of M){ if(x<o.s)return o.p.n; x-=o.s } return M.length?M[0].p.n:null }
  const p=hurt.has(i)?null:R[i], b=hurt.has(BK(i))?null:R[BK(i)];   // an injured player is not on the ice (Grokbot: "out 91+ game days" took a penalty)
  const pick=(b&&(u%10)<3)||!p?b:p; return pick?pick.n:null;
}
// a surname shared on the ice or pitch gets its initial ("Sissoko scored on Sissoko": Instinct)
const surname=n=>{ if(!n)return ""; const L=n.split(" ").slice(-1)[0]; try{ const g=typeof live!=="undefined"&&live&&live.g; if(g&&typeof surnameIn==="function")return surnameIn(n,g) }catch(e){} return L };
/* engine 43 (round 132): every shot on goal named, as goals are: a saved shot's shooter from the dressed men by his
   line's ice, his level and his Shooting (HK_SW, the box's own weights), from the save's own number, so the full match
   and the box score name the same man (the season stamps it on the save, e.nm, as it does a goal's scorer) */
function hkV43(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=43 }
/* round 136 (engine 44): one ledger (Muse: "saves plus goals against equal shots plus one, every game"). A side's shots on
   goal are its goals (into an empty net too, as the NHL counts them) and the other goalie's saves; a goalie's saves and
   goals against are his shots against, the empty-net goals left out (the box says how many). Overtime's chances (round
   113, drawn for the screen) are shots too: stamped on the overtime stretch as its saves (hkOTSv), so the box, the lines
   and the live panel count what the rink shows. No dice. */
function hkV44(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=44 }
/* engine 44: the goalie in net for a stretch, by roster place: the men the box credits (teamLines stamps who started and who
   came in on the first stretch, d0.gks, once the game is played), the backup from the stretch he came in on to the end
   (overtime too); before it's stamped (a game still on), the starter unless he was hurt for the game (live.hurt0: a man hurt in it
   isn't, till it's over) or the backup started */
function hkNetIdx(g,drives,d,sd,L){ const team=sd==="home"?g.home:g.away, R=(SEA.roster&&SEA.roster[team])||[], d0=drives[0]||{}, G=d0.gks&&d0.gks[sd]; let sw=false;
  for(const x of drives){ if(x.gIn&&x.gIn[sd])sw=true; if(x===d)break }
  if(G){ const nm=sw&&G.o?G.o:G.s, i=R.findIndex(p=>p&&p.n===nm); if(i>=0)return i }
  const H=L&&L.hurt0&&L.hurt0[team]||new Set(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[team]?SEA.talent.active(team).map(x=>x.idx):[]); return sw||(d0.bk&&d0.bk[sd])||H.has(5)||!R[5]?BK(5):5 }
function hkOTSv(g,d){ const L=hkOTSv0(g,d); if(d&&d.phx)L.forEach(x=>{ if(x.px===undefined)x.px=d.phx }); return L }   /* off hurt, and he has no shot in overtime either */
function hkOTSv0(g,d){ if(!d||typeof SEGS==="undefined"||d.seg<SEGS)return []; if(Array.isArray(d.sv))return d.sv;
  const gm=(d.ev||[]).find(e=>e.k==="goal"), until=d.so?65:gm?gm.m:65, r=mulberry32(strHash("ot|"+g.home+"|"+g.away+"|"+(d.sh||0)+"|"+(d.sa||0))>>>0), n=2+Math.floor(r()*3), out=[], end=Math.max(60.5,Math.min(65,until));
  for(let i=0;i<n;i++){ const m=Math.min(64,60+Math.floor((end-60)*(i+0.3+r()*0.5)/n)); out.push({m,side:r()<0.5?"home":"away",k:"sv",u:Math.floor(r()*100),ot:1}) }
  return out.sort((a,b)=>a.m-b.m) }
// (shots are less bunched than goals: each man's weight to the HK43_SP power, 0.6: the leader 330-420 at 0.5-0.7; at the goals' own weights the shots leader
// took 488 a season against the NHL's 330-405)
const HK43_SP=+((typeof process!=="undefined"&&process.env&&process.env.HK43_SP)||0.6);
function hkShotName(tm,e){ if(e.nm)return e.nm; if(e.px!==undefined&&PH_NOW===undefined)return phWith(e.px,()=>hkShotName(tm,e)); const D=hkDressed(tm,HK_SW,"sht").map(o=>Object.assign({},o,{w:Math.pow(o.w,HK43_SP)})); return hkWPick(D,((strHash(tm+"|sv|"+(e.m||0)+"|"+(e.u||0)+"|"+(e.pp?1:0))>>>0)%1000+0.5)/1000)||"a forward" }   // (a hash of the save: its minute and number alone bunched on a few men)
function hkSkater(team,u){
  const x=u%100, unit=x<30?"C":x<52?"LW":x<74?"RW":x<88?"D":"D2";
  return hkPlayer(team,unit,u)||"a forward";
}
/* who scored a goal and who set it up, from the event: the log says it and the box score credits it */
/* round 74: the scorer and the assist are drawn (from the event's own number, so the log, the box score and the season
   agree) from the ten skaters dressed, by position, rating and ice time: the top line's centre about one goal in eight,
   a depth man about one in eleven, a star more. (It was by position alone, the top centre one goal in five: with only
   the log naming scorers, a top centre would score 50 at any rating.) The season stamps the names on the event, so a
   rewatch names the same men after a trade. */
const HK_GW={C:0.10,LW:0.10,RW:0.10,D:0.045,D2:0.035}, HK_AW={C:0.12,LW:0.11,RW:0.11,D:0.075,D2:0.06}, HK_SW={C:0.10,LW:0.10,RW:0.10,D:0.09,D2:0.07};
const HK_DEPTHW=0.9, HK_PSTAR=0.55;
/* round 90 (engine 13): round 89's lean had depth men leaning to Shooting lead the league (a 57-rated backup with 75
   regular-season goals; leaders 55-75 against round 88's 48-64): less lean, more rating. Credit only: no result moves */
const HK13_ENV=k=>(typeof process!=="undefined"&&process.env&&process.env[k])||null;
/* measured (scratch r90/reg.js, regular seasons, four seeds x two): leaders 55.2 goals and 108.9 points (targets 45-57,
   95-112); a backup leads only when his starter missed the season (6-7 games). Lean 0.12 a spread held to 0.75-1.35,
   the depth man 0.7 of his weight (0.9), the men the roster doesn't carry a quarter of the goals (0.17) */
const HK13={lk:+(HK13_ENV("HK13_LK")||0.12), lmin:+(HK13_ENV("HK13_LMIN")||0.75), lmax:+(HK13_ENV("HK13_LMAX")||1.35), pstar:+(HK13_ENV("HK13_PSTAR")||0.55), depthw:+(HK13_ENV("HK13_DW")||0.7), un:+(HK13_ENV("HK13_UN")||0.25)};
const hkV13=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=13;
const hkV16=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=16;   // round 93: every goal named (credit only)
/* round 94 (engine 17, credit only; Ian: back into the 45-57 band): the depth share weighed s:d (starter : the man behind
   him) and the star factor ps */
/* measured (scratch r94 reg.js, regular seasons, four seeds): leaders 56.8 goals (61, 55, 58, 53) and 110 points (113,
   116, 109, 102) against round 93's 60 and 110-139; the lean 0.06 a spread held to 0.75-1.2 (round 90's 0.12 and 1.35),
   the star factor 0.35 (0.55), the depth share 0.3 shared evenly between a starter and the man behind him */
const HK17C={s:+(HK13_ENV("HK17C_S")||1), d:+(HK13_ENV("HK17C_D")||1), ps:+(HK13_ENV("HK17C_PS")||0.35), un:+(HK13_ENV("HK17C_UN")||0.3), lk:+(HK13_ENV("HK17C_LK")||0.06), lmax:+(HK13_ENV("HK17C_LMAX")||1.2), dw:+(HK13_ENV("HK17C_DW")||1)};
const hkV17=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=17;
const HK26_S=+(HK13_ENV("HK26_S")||0.35), HK26_R=+(HK13_ENV("HK26_R")||0.7), HK26_PS=+(HK13_ENV("HK26_PS")||0.2), HK26_A2=+(HK13_ENV("HK26_A2")||0.35);
/* round 89 (engine 12): who scores leans with Shooting, who assists with Passing (1.25x a spread, held to 0.6-1.6: at
   basketball's 1.4x, uncapped, a depth winger leaning hard to Shooting scored 103 goals; scratch r89, statsum) */
const HK_LEANK43={sht:{sht:0.6,one:0.2,dfl:0.1,pnt:0.1},pas:{pas:0.5,vis:0.25,hnd:0.15,off:0.1}};
function hkLean(p,k){ if(typeof ENGINE_V==="undefined"||ENGINE_V<12||!k||typeof attrOf!=="function"||!p)return 1; const A=attrOf(p); if(!A)return 1;
  if(hkV43()&&HK_LEANK43[k]){ const M=HK_LEANK43[k]; let d=0, w=0; for(const q in M)if(A[q]!=null){ d+=M[q]*(A[q]-p.r); w+=M[q] } if(!w)return 1;
    return Math.max(HK13.lmin,Math.min(HK17C.lmax,Math.exp(HK17C.lk*(d/w)/(attrScale().s*ATTR_SPREAD)))) }
  if(A[k]==null)return 1;
  const v=hkV17()?{lk:HK17C.lk,lmin:HK13.lmin,lmax:HK17C.lmax}:hkV13()?HK13:{lk:0.22,lmin:0.6,lmax:1.6};
  return Math.max(v.lmin,Math.min(v.lmax,Math.exp(v.lk*(A[k]-p.r)/(attrScale().s*ATTR_SPREAD)))) }
function hkDressed(tm,W,lk){ if(typeof PH_NOW!=="undefined"&&PH_NOW&&PH_NOW[0]===tm&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.993){ const z=PH_NOW, L=phWith(null,()=>hkDressed(tm,W,lk)), Q=L.filter(o=>o.i!==z[1]); return Q.length?Q:L }   /* a man goes off hurt: the others dressed have his shifts, and nobody comes out of the stand */
 
  const R=SEA.roster&&SEA.roster[tm]; if(!R)return [];
  const hurt=new Set(SEA.talent?SEA.talent.active(tm).map(x=>x.idx):[]), dep=typeof deployOf==="function"?deployOf(SEA,tm):{}, out=[];
  if(hkDeep(R)){   // engine 28: every man dressed, by his line's share of the ice, his level and his lean (11_deep)
    const ps=W===HK_AW&&ENGINE_V>=29?HK28_PSA:HK28_PS, st28=p=>Math.max(0.25,1+(p.r-60)/20*ps);   // round 116 (engine 29, so an engine 28 season replays as played): assists lean harder on the best (the points leader read 104 in a season, NHL 121-153)
    ["C","LW","RW","D","D2"].forEach(unit=>{ const i=HK_UNIT[unit], wu=W[unit]*(i>=3&&W===HK_GW?HK28_DW:1);
      hkMen(R,i,hurt,dep).forEach(o=>out.push({n:o.p.n,w:wu*o.s*st28(o.p)*hkLean(o.p,lk),p:o.p,i:o.j})) });
    return out }
  const PS=typeof ENGINE_V!=="undefined"&&ENGINE_V>=26?HK26_PS:hkV17()?HK17C.ps:hkV13()?HK13.pstar:HK_PSTAR, DW=hkV13()?HK13.depthw:HK_DEPTHW, star=p=>Math.max(0.3,1+(p.r-60)/20*PS);
  ["C","LW","RW","D","D2"].forEach(unit=>{ const i=HK_UNIT[unit], g=i<3?"f":"d", k=dep[g]||"bal", b=typeof DEPLOY!=="undefined"&&DEPLOY[g].opts[k]?DEPLOY[g].opts[k].b:POS[i].bench;
    const wu=W[unit]*(hkV17()&&i>=3&&W===HK_GW?HK17C.dw:1);   // round 94: defencemen's share of goals (dw)
    const st=hurt.has(i)?null:R[i], bk=hurt.has(BK(i))?null:R[BK(i)], top=wu*(1-b)/0.7, dp=wu*DW*b/0.3;
    if(st&&bk){ out.push({n:st.n,w:top*star(st)*hkLean(st,lk),p:st,i:i}); out.push({n:bk.n,w:dp*star(bk)*hkLean(bk,lk),p:bk,i:BK(i)}) }
    else if(st||bk){ const p=st||bk; out.push({n:p.n,w:(top+dp)*star(p)*hkLean(p,lk),p:p,i:st?i:BK(i)}) } });
  return out;
}
function hkWPick(L,x,not){ const T=L.reduce((t,o)=>t+(o.n===not?0:o.w),0); if(!(T>0))return null; let v=x*T;
  for(const o of L){ if(o.n===not)continue; v-=o.w; if(v<0)return o.n } const r=L.filter(o=>o.n!==not); return r.length?r[r.length-1].n:null }
/* the men the roster doesn't carry (the bottom six, the third pair) score about one goal in six: the log says which line */
const HK_UNNAMED=0.17, HK_DEPTH_WHO=["The fourth line","The third line","A depth forward","The third pair"];
function hkGoalNames(tm,e){ if(e.nm)return {n:e.nm, a:e.an||null, a2:e.an2||null, depth:!!e.dp}; if(e.px!==undefined&&PH_NOW===undefined)return phWith(e.px,()=>hkGoalNames(tm,e));   /* 60.993: not a man who was off hurt */
  if(typeof ENGINE_V!=="undefined"&&ENGINE_V<4){ const u=e.u||0, n=hkSkater(tm,u), a=hkSkater(tm,(u*7+3)%100);   // a season begun before round 74 names as it did
    return {n:n, a:(e.en||e.extra||!a||a===n||a==="a forward")?null:a} }
  const u=e.u||0, D=hkDressed(tm,HK_GW,"sht"), T=D.reduce((t,o)=>t+o.w,0), x=(u+0.5)/100;
  let n, depth=false;
  if(hkDeep(SEA.roster&&SEA.roster[tm])){   // engine 28: the whole squad is dressed; nobody unnamed
    n=hkWPick(D,x)||"a forward"; const AW=(e.en||e.extra)?null:hkDressed(tm,HK_AW,"pas"), a=AW?hkWPick(AW,(((u*7+3)%100)+0.5)/100,n):null;
    let a2=null; if(a&&(((u*13+5)%100)+0.5)/100<HK26_A2){ const me=D.find(o=>o.n===n), ln=me?hkLineOf(me.i):0, L2=AW.filter(o=>o.n!==n&&o.n!==a&&hkLineOf(o.i)===ln);
      a2=hkWPick(L2,(((u*31+11)%100)+0.5)/100,n) }
    return {n:n, a:a||null, a2:a2||null, depth:false} }
  const UN=hkV17()?HK17C.un:hkV13()?HK13.un:HK_UNNAMED;
  // round 93 (engine 16): the depth share is named too, from the dressed men behind the starters (both testers: goals to
  // "the fourth line" left the named goals short of the score). The leaders rise with it: the roster carries ten skaters
  // where a club dresses eighteen, so the bottom six's goals land on them (mean 60 against round 90's 55 and its 45-57 band)
  // flat, a man behind the starters three times a starter (r90/reg.js: star-weighted gave one backup 91; backups alone let
  // 50-rated men lead; 3:1 leaders 51-68, mean 60, points 110, a backup or two in the top ten)
  // engine 26 (stats): the bottom six's goals go mostly to the men behind the starters (HK26_S a starter's weight to
  // their one; a spare playing for a hurt starter counts as the starter), the better of them more (HK26_R) and forwards
  // more than defencemen: shared evenly, a top-line forward took a fifth of the depth goals on top of his own, and a
  // 49-rated spare could lead the league
  const v26=typeof ENGINE_V!=="undefined"&&ENGINE_V>=26, nP=POS.length;
  const w26=o=>{ const second=o.i>=nP&&D.some(q=>q!==o&&q.i%nP===o.i%nP), u=POS[o.i%nP].p;
    return (second?1:HK26_S)*Math.max(0.3,1+(o.p.r-60)/20*HK26_R)*(HK_GW[u]||HK_GW.C)/HK_GW.C };
  const DB=hkV16()?D.map(o=>({n:o.n,w:v26?w26(o):hkV17()?(o.i>=6?HK17C.d:HK17C.s):(o.i>=6?3:1)})):[];
  if(x>=1-UN&&DB.length)n=hkWPick(DB,(x-(1-UN))/UN)||DB[0].n;
  else if(x>=1-UN||!D.length){ n=HK_DEPTH_WHO[u%HK_DEPTH_WHO.length]; depth=true } else n=hkWPick(D,x/(1-UN))||"a forward";
  const AW=(e.en||e.extra)?null:hkDressed(tm,HK_AW,"pas"), a=AW?hkWPick(AW,(((u*7+3)%100)+0.5)/100,n):null;
  // engine 26 (stats): a second assist, from the scorer's own line, on HK26_A2 of the goals with a first one (one assist a
  // goal left the points leader at 108-122 where the NHL's were 121-153, and two or three 100-point men where it had 5-9)
  let a2=null; if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=26&&a&&!depth&&(((u*13+5)%100)+0.5)/100<HK26_A2){
    const me=D.find(o=>o.n===n), top=me?me.i<6:true, L2=AW.filter(o=>o.n!==n&&o.n!==a&&(o.i<6)===top);
    a2=hkWPick(L2,(((u*31+11)%100)+0.5)/100,n) }
  return {n:n, a:a||null, a2:a2||null, depth:depth} }
/* a played game's goals and assists by name, for one side (core: Season._resolve credits them) */
function hkLogCredit(tm,side,drives){
  const C={}, add=(nm,k)=>{ if(!nm||nm==="a forward")return; (C[nm]=C[nm]||{goals:0,ast:0})[k]++ };
  (drives||[]).forEach(d=>(d.ev||[]).forEach(e=>{ if(e.k!=="goal"||e.side!==side)return; const N=hkGoalNames(tm,e); add(N.n,"goals"); add(N.a,"ast"); add(N.a2,"ast") }));
  return C;
}
function hkGoalie(team,backup){ const R=SEA.roster&&SEA.roster[team]; if(!R)return "the goalie";
  const p=backup?R[BK(5)]:R[5]; return p?p.n:"the goalie" }
const HK_FINISH=["snaps one in off the post","jams a loose puck home at the crease","tips in a point shot","wires one over the glove","walks in alone and finishes","one-times it from the circle",
  "pounces on the loose puck","goes five-hole","finishes a two-on-one","bats it in out of mid-air","picks the top corner","banks it in off a skate"];
/* 60.5 (28 December 2026, Ian: the slap shot, and "does anyone skate around the back of the net and try to wrap a goal in the other side"): two more ways to score, in the words and so in the picture */
const hk605=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.5, HK_FINISH605=HK_FINISH.concat(["hammers a slap shot past everybody","wraps it around the net and in at the far post"]), hkFinish=()=>hk605()?HK_FINISH605:HK_FINISH;
/* the words around a goal or save: no template twice in a game until the pool runs out (Grokbot: the
   same phrases over and over; 5.4 repeats a game, measured Nov 2026) */
const HK_AFTER=["No chance for {g}.","Nothing {g} could do.","{g} never saw it.","{g} was screened on it.","",""];
/* 31 December 2026 (Ian: "I see 'nothing ___ could do' after watching them make a clear blunder, this should only show up for unstoppable goals"): what is said of the goalie has to fit the goal. One that goes through his legs, in off a wrap or out of a scramble says nothing of him */
const HK_AFTER_OK=[/top corner|one-times|tips in|two-on-one|mid-air|hammers/,/top corner|one-times|tips in|two-on-one|mid-air|hammers/,/one-times|hammers|wires one/,/hammers|point shot/,/./,/./];
const HK_SOFT=["A soft one: {g} should have had it.","That one squeezed through {g}.","Soft goal. {g} looked lost.","{g} will want that one back."];
/* round 136 (engine 44): a stop in the full match's feed, written from the stop itself: the shot's man first (the line sits
   under his club), the goalie in net after; which save it was leans on that goalie's own (his glove, blocker, pads, the slide
   across, the screen, the post, the breakaway, the rebound he leaves or doesn't), from the stop's own number */
const HK_SAVE44=[["rf","{s} robbed by {g}"],["gv","{s}'s shot gloved down by {g}"],["bl","{s} turned aside by {g}'s blocker"],["bf","{s} denied by {g}'s pad"],
  ["ln","{s} stopped by {g} sliding across"],["sc","{s} fires through a screen; {g} finds it"],["rb","{s} stopped by {g}, and no rebound"],["ps","{s} tries the wraparound; {g} seals the post"],
  ["so","{s} in alone, stopped by {g}"],["ag","{s} stoned by {g} at full stretch"]];
function hkSaveCode(gp,shooter,u,g){ const L=gp?hkGLeans(gp):{}, W=HK_SAVE44.map(t=>Math.exp(0.8*(L[t[0]]||0))), T=W.reduce((a,b)=>a+b,0);
  let x=(((strHash(String(shooter)+"|"+u+"|"+g.home+"|"+g.away)>>>0)%1000)+0.5)/1000*T, i=0; while(i<W.length-1&&x>W[i]){ x-=W[i]; i++ } return i }
function hkSaveText44(gp,shooter,u,g){ const i=hkSaveCode(gp,shooter,u,g);
  return fillTok(fillTok(HK_SAVE44[i][1],"s",surnameIn(shooter,g)),"g",gp?surnameIn(gp.n,g):"the goalie") }
const HK_REB=[1,6,9];   // engine 44: the rebound goals among HK_FINISH (the loose puck at the crease, pounced on, batted in)
const HK_SAVE=["Big save by {g} on {s}","{g} robs {s}","{s} denied by {g}'s pad","{g} gloves down a {s} shot","{g} stretches across to stop {s}"];
function pickFresh(a,u,key,used){
  if(!used)return a[u%a.length];
  const S=used[key]=used[key]||new Set(); if(S.size>=a.length)S.clear();
  for(let k=0;k<a.length;k++){ const i=(u+k)%a.length; if(!S.has(i)){ S.add(i); return a[i] } }
  return a[u%a.length];
}
// round 107: third person, naming the other side, as soccer's (Muse: "Toronto on our D before he can turn: iced it
// again", of her own Toronto): the cue's side can be yours
const HK_CUE={
  forecheck:["{t} two men in deep on the forecheck again; {o} can't get it out","{t} hem {o} in their own end: another giveaway","{t} pressure the puck carrier behind {o}'s net","{t} on {o}'s D before he can turn: iced it again"],
  trap:["{t} sit back in a 1-3-1; {o} can't get through the middle","Another failed zone entry against {t}'s trap","{t} clog up the neutral zone, waiting","{o} dump it in again; {t} won't let them carry it"],
  cycle:["{t} cycle it low below {o}'s goal line for a whole shift","{t} grind down the boards and won't give it up","{t} work it low-to-high, back to the point","{t} win another battle along the wall, keeping it in"]
};
function pickOf(a,u){return a[u%a.length]}
function hkEventText(g,e,swapped,used){ if(e.px!==undefined&&PH_NOW===undefined)return phWith(e.px,()=>hkEventText(g,e,swapped,used)); if(e.k==="hurt")return {team:e.side==="home"?g.home:g.away,tag:phTag(e),text:phSay(e)};
  const surname=n=>surnameIn(n,g);   // an initial when both sides have the surname
  const tm=e.side==="home"?g.home:g.away, opp=e.side==="home"?g.away:g.home, u=e.u||0, w=e.w!==undefined?e.w:u;
  if(e.k==="goal"){
    // the scorer and assist come from the event alone (hkGoalNames), so the box score can credit the same men;
    // a re-worded goal changes the words (w), never the scorer (Muse: a two-goal scorer at 0-0-0)
    const N=hkGoalNames(tm,e), n=N.n, a1=N.a, gk=hkGoalie(opp,swapped&&swapped[e.side==="home"?"away":"home"]);
    if(e.en)return {team:tm,tag:"EMPTY NET",text:`${n} into the empty net`};
    if(e.cp)return {team:tm,tag:"GOAL",text:`${cldText(e,n,"")}${a1?` (from ${surname(a1)})`:""}`};
    if(e.extra)return {team:tm,tag:"GOAL",text:`${n} scores with the extra attacker`};
    let how=pickFresh(hkFinish(),w>>2,"fin",used); const ast=a1?` (from ${surname(a1)})`:"";
    // engine 44: a goalie who leaves rebounds gives up more goals off them (his Rebound control; the words only)
    if(hkV44()){ const gp=((SEA.roster&&SEA.roster[opp])||[]).find(p=>p&&p.n===gk), z=gp?hkGLeans(gp).rb:0, reb=((w*37+11)%100)/100<0.25*Math.exp(-0.8*z), P=hkFinish().filter((x,i)=>HK_REB.indexOf(i)>=0===reb);
      how=pickFresh(P,w>>2,reb?"finR":"finN",used) }
    const aft=HK_AFTER.filter((x,i)=>HK_AFTER_OK[i].test(how)); how=hkGoalSay(how,w,g);
    const after=fillTok(e.soft?pickFresh(HK_SOFT,w,"soft",used):pickFresh(aft,w,"after|"+aft.length+aft[0],used),"g",surname(gk));
    return {team:tm,tag:e.pp?"PP GOAL":"GOAL",text:`${n} ${how}${ast}.${after?" "+after:""}`};
  }
  if(e.k==="pen"){ const n=hkSkater(tm,u); return {team:tm,tag:"PENALTY",text:`${n} ${hkPenSay(e)}`} }
  if(e.k==="save"&&e.cp)return {team:tm,tag:"",text:cldText(e,surname(hkShotName(opp,{m:e.m,u:u})),surname(hkGoalie(tm,swapped&&swapped[e.side])))};
  if(e.k==="save"){ const gk=hkGoalie(tm,swapped&&swapped[e.side]); return {team:tm,tag:"",text:fillTok(fillTok(pickFresh(HK_SAVE,u,"save",used),"g",surname(gk)),"s",surname(hkSkater(opp,u)))} }
  if(e.k==="chal")return {team:tm,tag:e.ok?"NO GOAL":"CHALLENGE",text:hclSay(e)};
  if(e.k==="nogoal")return {team:tm,tag:"NO GOAL",text:`have one taken off the board by a challenge`};
  if(e.k==="pull")return {team:tm,tag:"",text:`pull the goalie for an extra attacker`};
  if(e.k==="gback")return {team:tm,tag:"",text:`put the goalie back in`};
  if(e.k==="to")return {team:tm,tag:"TIMEOUT",text:`call their timeout`};
  if(e.k==="ln")return {team:tm,tag:"",text:{roll:"roll four lines",set:"go back to their lines as set",top:"lean on their top six",short:"shorten the bench"}[e.ln]||""};   // engine 26: level again, or out of reach
  if(e.k==="cue")return {team:tm,tag:"",text:fillTok(fillTok(pickFresh(HK_CUE[e.cue],u,"cue"+e.cue,used),"t",tm),"o",opp),cue:true};
  if(e.k==="swap"){ return {team:tm,tag:"",text:`${hkGoalie(tm,true)} comes in for ${surname(hkGoalie(tm,false))}`} }
  return {team:tm,tag:"",text:""};
}
const shown=e=>e.k==="pull"?!e.cont:e.k!=="cue"||((e.u||0)%3===0);   // engine 26: a goalie still out as a stretch starts isn't pulled again
function segLabel(d){ return d.seg>=SEGS?(d.so?"Shootout":"Overtime"):d.lm?"Last minute":segClock(d.seg) }
function rowsOf(g,drives){
  // round 113 (Muse: saves credited to one goalie while the rink showed the other): the words name who the rink shows in
  // net, the backup when the starter is hurt too, as the rink does (72_highlights slots)
  const hurt5=team=>{ try{ return !!(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[team]&&SEA.talent.active(team).some(x=>x.idx===5)) }catch(e){ return false } };
  const b0=(drives[0]&&drives[0].bk)||{}, rows=[], sw={home:!!b0.home||hurt5(g.home),away:!!b0.away||hurt5(g.away)}, used={}; let last=null; const said=new Set();
  drives.forEach(d=>{
    let sh=d.sh-(d.h||0), sa=d.sa-(d.a||0);
    if(d.seg>=SEGS){ (d.ev||[]).forEach(e=>{ const t=hkEventText(g,e,sw,used); rows.push({m:d.so?"SO":"OT",team:t.team,tag:"OT GOAL",text:t.text,h:d.sh,a:d.sa,goal:true}) });
      if(d.so)rows.push({m:"SO",team:d.sh>d.sa?g.home:g.away,tag:"SHOOTOUT",text:"win it in the shootout",h:d.sh,a:d.sa,goal:true});
      return }
    (d.ev||[]).filter(shown).forEach(e=>{
      if(e.k==="goal"){ if(e.side==="home")sh++; else sa++ }
      if(e.k==="swap"){ const t=hkEventText(g,e,sw); sw[e.side]=true; rows.push({m:hkEvClk(e,drives),team:t.team,tag:"",text:t.text,h:sh,a:sa}); return }
      let t=hkEventText(g,e,sw,used);
      // two goals by one side in the same minute read as one goal twice (Grokbot: the same scorer at
      // 42', near-identical text): the second gets another scorer and finish (names are words only)
      // ...and no goal reads word for word like an earlier one in the game (Grokbot saw it again, at
      // other minutes: each goal's words come from a number 0-99, so two can match)
      const sameAs=x=>(last&&last.m===e.m&&last.side===e.side&&x.text.slice(0,12)===last.text.slice(0,12))||said.has(x.text);
      if(e.k==="goal"&&sameAs(t))
        for(let k=1;k<8;k++){
          const t2=hkEventText(g,Object.assign({},e,{w:((e.u||0)+37*k)%100}),sw);
          if(!sameAs(t2)){ t=t2; break } }
      if(e.k==="goal"){ last={m:e.m,side:e.side,text:t.text}; said.add(t.text) }
      rows.push({m:hkEvClk(e,drives),team:t.team,tag:t.tag,text:t.text,h:sh,a:sa,cue:t.cue,goal:e.k==="goal"}) });
  });
  return rows;
}
function driveScript(g,drives){
  const rows=rowsOf(g,drives);
  return rows.length?rows.map(r=>({clock:r.m,team:r.team,outcome:r.tag,text:r.text,h:r.h,a:r.a,cue:r.cue}))
    :[{clock:"60'",team:"",outcome:"",text:"",h:0,a:0}];
}
/* a computer game: twelve spells whose goals add up to the final score */
function gameScript(g,rosterHome,rosterAway,seed){
  const rng=new RNG(seed), out=[];
  const reg=g.ot?Math.min(g.hp,g.ap):null;
  const split=(tot)=>{const v=Array.from({length:SEGS},()=>0); for(let i=0;i<tot;i++)v[rng.int(SEGS)]++; return v};
  const hs=split(reg!==null?reg:g.hp), as=split(reg!==null?reg:g.ap); let sh=0,sa=0;
  for(let s=0;s<SEGS;s++){ sh+=hs[s]; sa+=as[s]; const ev=[];
    for(let i=0;i<hs[s];i++)ev.push({m:s*5+rng.int(5),side:"home",k:"goal",u:rng.int(100)});
    for(let i=0;i<as[s];i++)ev.push({m:s*5+rng.int(5),side:"away",k:"goal",u:rng.int(100)});
    if(rng.r()<0.25)ev.push({m:s*5+rng.int(5),side:rng.r()<0.5?"home":"away",k:rng.r()<0.6?"save":"pen",u:rng.int(100)});
    ev.sort((x,y)=>x.m-y.m);
    out.push({seg:s,h:hs[s],a:as[s],sh:sh,sa:sa,ev:ev}) }
  if(reg!==null)out.push({seg:SEGS,sh:g.hp,sa:g.ap,ot:1,so:!!g.so,h:g.hp-reg,a:g.ap-reg,
    ev:g.so?[]:[{m:61,side:g.hp>g.ap?"home":"away",k:"goal",u:rng.int(100)}]});
  return driveScript(g,out);
}
function liveGapFor(L,mult){
  const d=L.drives[L.drives.length-1];
  const n=d&&d.ev?d.ev.filter(shown).length:0;
  return Math.max(110,Math.round((n?1300+n*350:520)*0.52/mult));
}

/* round 113 (Ian: "hockey is showing the game clock as 36', shouldn't it be three 20-minute periods that count down?"):
   the clock as a rink shows it, the period and the time left in it, from the minutes played (a fraction is seconds) */
/* reg: still in regulation, so the end of the third is 0:00 and not the start of an overtime nobody has got to (Muse, 30 December 2026: "OT 5:00" at the end of a 5-1) */
function hkClk(m,reg){ m=Math.max(0,+m||0); const mmss=x=>{ const sc=Math.max(0,Math.floor(x*60+1e-6)); return Math.floor(sc/60)+":"+String(sc%60).padStart(2,"0") };
  if(m>=60&&!reg)return "OT "+mmss(Math.max(0,5-(m-60)));
  const p=Math.min(2,Math.floor(m/20)); return ["1st","2nd","3rd"][p]+" "+mmss(20*(p+1)-m) }
/* an event's minute as the clock read it: its minute and a second drawn from its own number (the same every time) */
/* round 137: the minute the clock is drawn from, seconds and all. A list of events has to be ordered by this and
   not by e.m: the seconds above are drawn per event and run to 59, so two goals less than a minute apart could be
   listed in one order and show times in the other ("Vegas 17:39 listed after Chicago 17:10": Instinct, round 136;
   measured at 69 of 3079 goals over 503 games, and none of them crossed a period). */
/* round 164 (Muse: "a power-play goal is timestamped before the penalty"). The engine decides a power play in WHOLE
   minutes (50_game.js, Math.floor), while the time shown here adds a sub-minute offset taken from each event's own
   seed, so a goal and the penalty that made it can share a minute and be LISTED out of order. Measured on the run of
   play, which is the list the player reads: 6 of 38 and 7 of 47 power-play goals sat above their own penalty. Given
   the drives, a power-play goal is held one second behind the penalty that justifies it. Display only. */
/* 31 December 2026: goals in one minute keep the order they were scored in everywhere (the box score did already): their seconds, put in order. The clips and the run of play showed 1-1, then 0-1, then 1-1 */
const hkEvT=(e,drives)=>{ if(!e||e.m==null)return 0; const own=x=>x.m+((x.u!=null?x.u:50)%60)/60;
  if(e.k==="goal"&&Array.isArray(drives)){ const R=[]; drives.forEach(d=>(d&&!d.so&&(d.part||d).ev||[]).forEach(q=>{ if(q.k==="goal"&&q.m===e.m)R.push(q) })); const ix=R.indexOf(e);
    if(R.length>1&&ix>=0){ const ss=R.map(own).sort((a,b)=>a-b); let t=0; for(let i=0;i<=ix;i++)t=Math.max(ss[i],hkPpT(R[i],drives),i?t+1/60:0); return t } }
  return Math.max(own(e),hkPpT(e,drives)) };
function hkPpT(e,drives){
  if(!(e.k==="goal"&&e.pp)||!Array.isArray(drives))return 0;
  const F=Math.floor, opp=e.side==="home"?"away":"home"; let at=null;
  drives.forEach(d=>(d&&(d.part||d).ev||[]).forEach(q=>{ if(q.k!=="pen"||q.co||q.side!==opp)return;
    if(F(e.m)<F(q.m)||F(e.m)>F(q.m)+2)return; const qt=q.m+((q.u!=null?q.u:50)%60)/60; if(at==null||qt<at)at=qt }));
  return at!=null?at+1/60:0 }
const hkEvClk=(e,drives)=>e&&e.m!=null?hkClk(hkEvT(e,drives)):"";
/* ---- the scoreboard: visitors first ---- */
function scoreTop(g,H,A,label,cls,extra){
  return `<div class="wtop ${cls||""}">
    <div class="wlabel">${label}</div>
    <div class="wscore">
      <div class="wside ${A>H?'lead':''}"><span class="wt">${esc(g.away)}</span><span class="wn">${A}</span></div>
      <div class="wside ${H>A?'lead':''}"><span class="wt">${esc(g.home)}</span><span class="wn">${H}</span></div>
    </div>${extra||""}</div>`;
}
function shotBars(g,drives){
  const segs=drives.filter(d=>d.shots&&d.seg<SEGS), W=300, H=44, mid=H/2, bw=W/SEGS;
  const hc=teamInk(g.home), ac=teamInk(g.away);
  const bars=segs.map((d,i)=>{ const a=d.shots[1], h=d.shots[0], ha=Math.min(mid-2,a*3), hh=Math.min(mid-2,h*3);
    const ga=d.ev&&d.ev.some(e=>e.k==="goal"&&e.side==="away"), gh=d.ev&&d.ev.some(e=>e.k==="goal"&&e.side==="home");
    return `<rect x="${(i*bw+2).toFixed(1)}" y="${(mid-ha).toFixed(1)}" width="${(bw-4).toFixed(1)}" height="${ha.toFixed(1)}" rx="1.5" fill="${ac}"/>
      <rect x="${(i*bw+2).toFixed(1)}" y="${mid}" width="${(bw-4).toFixed(1)}" height="${hh.toFixed(1)}" rx="1.5" fill="${hc}"/>`+
      (ga?`<circle cx="${(i*bw+bw/2).toFixed(1)}" cy="3.5" r="3" fill="var(--sodium)"/>`:"")+
      (gh?`<circle cx="${(i*bw+bw/2).toFixed(1)}" cy="${H-3.5}" r="3" fill="var(--sodium)"/>`:"")}).join("");
  const sog=drives.length&&drives[drives.length-1].sog?drives[drives.length-1].sog:null;
  return `<div class="mom"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Shots by five minutes">
    <line x1="0" y1="${mid}" x2="${W}" y2="${mid}" stroke="var(--line)"/>
    ${[1,2].map(k=>`<line x1="${k*W/3}" y1="2" x2="${k*W/3}" y2="${H-2}" stroke="var(--line)" stroke-dasharray="2 3"/>`).join("")}${bars}</svg>
    <div class="momkey"><span style="color:${ac}">${esc(g.away)}</span><span>shots, each stretch</span><span style="color:${hc}">${esc(g.home)}</span></div></div>`;
}
function liveScoreboard(){
  const g=live.g, my=S.myTeam, H=liveH(), A=liveA();
  const held=live.hold&&!live.ask, last=held?live.drives[live.hold.n-1]:live.drives[live.drives.length-1];   // round 93: while the score is held, the clock is the held one (pro basketball read END OF Q4 at 84-94, then finished 105-106)
  const lab=`<span class="live"></span><span class="wclk">${live.hold&&!live.ask&&live.hold.clock?esc(live.hold.clock):!last?"PUCK DROP":esc(segLabel(last))}</span>
      ${g.label?" &middot; "+esc(liveLabel(g)):(g.neutral?"":(g.home===my?" &middot; at home":" &middot; on the road"))}`;
  // round 104: the game's numbers so far (the full match brings them up to its clock as it plays)
  let st=""; try{ if(HL_SPORT.hpTally){ const pb=live.pb&&live.pb.d&&!live.done, upto=pb?pbUpto():held?live.hold.n:live.drives.length, pt=!pb&&held&&typeof hlPartF==="function"?liveShownNow().find(d=>d.part):null; st=`<div class="scstats">${HL_SPORT.hpTallyHTML(HL_SPORT.hpTally(live,upto,pt?pt.part:null,pt?hlPartF(live,pt):null))}</div>` } }catch(e){}
  // round 107: the shot bars stop at the stretches shown, as the numbers do (Instinct: at 7' the bars read 4-5, the live
  // totals 2-4: the bars had the stretch's end)
  const pb2=live.pb&&live.pb.d&&!live.done, up2=pb2?pbUpto():held?live.hold.n:live.drives.length, shown=live.drives.slice(0,up2>=0?up2:live.drives.length);
  return scoreTop(g,H,A,lab,"",shotBars(g,shown)+st);   /* the totals are the numbers below the bars, which run with the clock */
}

/* ---- the evidence ---- */
function evidenceHTML(g,my,d,dp){
  const opp=g.home===my?"away":"home";
  // who's in goal: the two goalies, and what a back-to-back costs (round 44)
  if(dp.k==="gstart"&&dp.gk){ const G=dp.gk;
    return `<div class="evid"><div class="evh">Your goalies</div>
      ${G.s?`<div class="evr"><span class="evk">${esc(G.s.n)} (played last night)</span><span class="evv">${G.s.r}</span></div>`:""}
      ${G.b?`<div class="evr"><span class="evk">${esc(G.b.n)} (fresh)</span><span class="evv">${G.b.r}</span></div>`:""}
      <div class="evn">A starter on the second night of a back-to-back plays below his rating; most benches start the backup. ${G.gap!==undefined?(G.gap>=18?"The gap between these two is big.":G.gap<=8?"These two are close.":"The gap between them is middling."):""}</div></div>` }
  if(dp.k==="prep"){ const R=dp.report, n=dp.n||6;
    const e=live&&live.eng&&live.eng.gap!==undefined?(opp==="home"?live.eng.gap:-live.eng.gap):0;
    const tilt=e>60?`${esc(g[opp])} are the stronger side tonight: sides like that forecheck more often than usual.`
      :e<-60?`${esc(g[opp])} are the weaker side tonight: sides like that trap more often than usual.`
      :`An even game on paper: they're likeliest to play their usual way.`;
    return `<div class="evid"><div class="evh">${(function(){ var P=(typeof scoutPrior==="function")?scoutPrior(dp.gp):{full:true}; return P.full?esc(g[opp])+": their last "+n+" games" : P.none?esc(g[opp])+": how this side is built" : esc(g[opp])+": how this side is built, with only "+P.few+" game"+(P.few>1?"s":"")+" on them"; })()}</div>${styleRosterLine(g[opp])}
      ${SYSTEM_KEYS.map(k=>`<div class="evr"><span class="evk">${esc(SYSTEM[k].l)}</span><span class="evv">${scoutRow(R[k],n,dp.gp)}</span></div>`).join("")}
      <div class="evn">Most teams have a usual system, but not every night. ${tilt} Get it right and the work you did in practice shows; get it wrong and you're a step behind until you change it.</div>${splitNote(R)}${prepExtraHTML()}</div>`; }
  if(dp.k==="read"&&d&&d.T){ const T=d.T[opp], n=Math.max(1,T.n), per=x=>(x/n*4).toFixed(1);
    const rows=[["Giveaways they force in our zone",per(T.to),T.to/n>=1.2],["Our zone entries they kill",per(T.fe),T.fe/n>=1.2],["Shifts they cycle below our goal line",per(T.cy),T.cy/n>=1.2]];
    return `<div class="evid"><div class="evh">How ${esc(g[opp])} are playing us <span>per period</span></div>
      ${rows.map(r=>`<div class="evr ${r[2]?'hi':''}"><span class="evk">${r[0]}</span><span class="evv">${r[1]}</span></div>`).join("")}
      ${firstReadTip()}<div class="evn">League average: 2.8 of each a period. The system they play leaves one of these well above it.</div></div>`; }
  if(dp.k==="third"&&dp.tell3){ const T=dp.tell, D=dp.tell3, n=Math.max(1,T.n), per=x=>(x/n*4).toFixed(1);
    const rows=[["Giveaways they force in our zone","to"],["Our zone entries they kill","fe"],["Shifts they cycle below our goal line","cy"]];
    return `<div class="evid"><div class="evh">How ${esc(g[opp])} are playing us <span>per period | last ${D.n*5} min</span></div>
      ${rows.map(r=>`<div class="evr ${D.n&&D[r[1]]/D.n>=1.4?'hi':''}"><span class="evk">${r[0]}</span><span class="evv">${per(T[r[1]])} | ${D[r[1]]}</span></div>`).join("")}
      <div class="evn">Left: the whole game, per period. Right: counts since the second intermission. League average: 2.8 of each a period, about 1.4 in ten minutes. Some teams change system for the third, more often when they're behind. Ten minutes is a small sample: a hint, not proof.</div></div>`; }
  // the pull: who's in goal and how his night has gone (round 47, Muse: "put his night on the pull card")
  if(dp.k==="pull"&&dp.gn){ const N=dp.gn, sv=N.sa?((N.sa-N.ga)/N.sa).toFixed(3).replace(/^0/,""):"-";
    const R=SEA&&SEA.roster&&SEA.roster[my], G=R&&R.filter(p=>p&&p.p==="G")[N.bk?1:0];
    return `<div class="evid"><div class="evh">${G?esc(G.n):"Your goalie"} tonight${N.bk?" (the backup, in since the change)":""}</div>
      <div class="evr"><span class="evk">Goals against</span><span class="evv">${N.ga} on ${N.sa} shots (${sv})</span></div>
      <div class="evr"><span class="evk">Expected from those shots</span><span class="evv">${N.xga.toFixed(1)}</span></div>
      ${hkGdV()&&live&&live.eng?pullEdgeRows(g,my):""}
      <div class="evn">Pulled, he isn't stopping anything. ${N.sa&&N.ga<N.xga-1?"He's been better than his shots tonight.":N.sa&&N.ga>N.xga+1?"He's let in more than his shots were worth.":"About what his shots were worth."} Early means more time six-on-five, and more time with the net empty.${hkGdV()?` Six on five, a side scores about ${(HK_GD.f6*60).toFixed(1)} goals an hour and gives up ${(HK_GD.ag*60).toFixed(1)} into the empty net: the better side tonight gains more from the time, the weaker one gives up more.`:""}</div></div>` }
  if(dp.k==="goalie"){
    return `<div class="evid"><div class="evh">Your goalie tonight</div>
      <div class="evr"><span class="evk">Goals against</span><span class="evv">${dp.ga} on ${dp.sa} shots</span></div>
      <div class="evr ${dp.sa&&(dp.sa-dp.ga)/dp.sa<0.85?'hi':''}"><span class="evk">Save % tonight (league .900)</span><span class="evv">${dp.sa?((dp.sa-dp.ga)/dp.sa).toFixed(3).replace(/^0/,""):"-"}</span></div>
      <div class="evr ${dp.ga-dp.xga>=1.5&&dp.soft>=2?'hi':''}"><span class="evk">Expected from those shots</span><span class="evv">${dp.xga.toFixed(1)}</span></div>
      <div class="evr ${dp.soft>=2?'hi':''}"><span class="evk">Goals called soft</span><span class="evv">${dp.soft} of ${dp.ga}</span></div>
      <div class="evn">Some nights a goalie is genuinely off. More often he's just been unlucky, and his backup is a step down. Goals over the expected number can be bad luck on their own: it's soft goals that tell you he's off.</div></div>`; }
  return "";
}

/* engine 26: the pull card's evidence on who's better tonight: the chance before the puck dropped and the shots so far */
function pullEdgeRows(g,my){ const side=g.home===my?"home":"away", e=live.eng.gap!==undefined?(side==="home"?live.eng.gap:-live.eng.gap):0;
  const sh=(live.drives||[]).reduce((t,d)=>{ if(d.shots){ t[0]+=d.shots[side==="home"?0:1]; t[1]+=d.shots[side==="home"?1:0] } return t },[0,0]);
  const w=e>60?"Us, clearly":e>20?"Us, a little":e<-60?"Them, clearly":e<-20?"Them, a little":"Even";
  return `<div class="evr ${Math.abs(e)>60?'hi':''}"><span class="evk">The better side tonight, on paper</span><span class="evv">${w}</span></div>
      <div class="evr"><span class="evk">Shots on goal so far</span><span class="evv">${sh[0]}-${sh[1]}</span></div>` }
/* ---- the run of play ---- */
function playsHTML(drives,my,g,limit){
  let rows=rowsOf(g,drives); if(limit)rows=rows.slice(-limit);
  return rows.slice().reverse().map(r=>`<div class="play ${r.team===my?'mine':''} ${r.goal?'goalrow':''} ${r.cue?'cue':''}">
      <span class="pq">${esc(r.m)}</span>
      <div class="ptxt">${r.cue?"":`<b>${esc(r.team)}</b> `}${esc(r.text)}${r.tag?` <span class="dtag ${/GOAL|SHOOT|EMPTY/.test(r.tag)?'sc':'yl'}">${esc(r.tag)}</span>`:""}</div>
      <span class="pscore">${r.a}&ndash;${r.h}</span></div>`).join("");
}
/* round 137 (Ian: "move the stats below, not above. Ian does not read them where they are"): the play by play and
   the stats panel sit under the run of play, right above the action bar. The note is here and not in the markup
   because an HTML comment inside the template changes every golden's screens hash without changing a word a
   reader sees, which is exactly what it did. */
function liveView(){
  const g=live.g, my=S.myTeam;
  const venue=g.neutral?(g.site||"neutral site"):g.home;
  return `<div class="watchwrap">
    ${liveScoreboard()}
    ${typeof hlBox==="function"?hlBox():""}
    <div class="grouphead">Run of play</div>
    <div class="plays">${playsHTML(liveShownNow(),my,g)||`<div class="empty">${owlMark(40)}<span>Puck drop at ${esc(venue)}&hellip;</span></div>`}</div>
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
  const desc=o=>dp.k==="turn"||dp.k==="hurt"||dp.k==="rule"?tnDesc(dp,o):(dp.k==="read"||dp.k==="prep"||dp.k==="third")&&ANSWERS[o]?ANSWERS[o].d:"";
  return `<div class="watchwrap">
    ${liveScoreboard()}
    <div class="callbox">
      <div class="wlabel">${whose}</div>
      <div class="calltitle">${esc(dp.h)}</div>
      <div class="callscore">${esc(my)} ${mine} &middot; ${esc(g.home===my?g.away:g.home)} ${theirs}</div>
      <div class="callsub">${esc(dp.q||"")}</div>
    </div>
    ${tnTop(g,my,dp)}${evidenceHTML(g,my,last,dp)}
    <div class="grouphead staffhead">The staff room</div>
    <div class="staffroom">${staffAdvice(dp,{mine:mine,theirs:theirs,q:live.drives.length}).map(s=>
      `<div class="say"><span class="facewrap ${s.who}">${staffFaceOf(s.who)}</span>
        <div class="saybody"><span class="sayname">${esc(staffNameOf(s.who))}</span>
        <span class="saytext">${esc(staffLineOf(s.who,s.line))}</span></div></div>`).join("")}</div>
    <div class="callopts">${dp.opts.map(o=>
      `<button class="advance callbtn" data-call="${esc(o[0])}">${esc(o[1])}${desc(o[0])?`<small>${esc(desc(o[0]))}</small>`:""}</button>`).join("")}</div>
    <div class="grouphead">Run of play</div>
    <div class="plays">${playsHTML(live.drives,my,g,5)}</div>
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
  const lab=done?`FINAL${g.ot?(g.so?" / SO":" / OT"):""} &middot; ${watchRes(g,mine,theirs)}`
        :!done&&watch.hlClock&&typeof HL!=="undefined"&&HL.cur?`<span class="live"></span>${esc(watch.hlClock)}`:tip?`<span class="live"></span>PUCK DROP &middot; ${esc(g.title||g.site||(g.home===my?"at home":"on the road"))}`
        :`<span class="live"></span>${esc(cur.clock)}`;
  const rows=upto.filter(e=>e.text);
  return `<div class="watchwrap">
    ${scoreTop(g,H,A,lab,done?(mine>theirs?'win':'loss'):'')}${typeof hlBox==="function"?hlBox():""}
    <div class="grouphead">Run of play</div>
    <div class="plays">${rows.slice().reverse().map(e=>`<div class="play ${e.team===my?'mine':''} ${/GOAL|SHOOT|EMPTY/.test(e.outcome||"")?'goalrow':''} ${e.cue?'cue':''}">
      <span class="pq">${esc(e.clock)}</span>
      <div class="ptxt">${e.cue?"":`<b>${esc(e.team)}</b> `}${esc(e.text)}${e.outcome?` <span class="dtag ${/GOAL|SHOOT|EMPTY/.test(e.outcome)?'sc':'yl'}">${esc(e.outcome)}</span>`:""}</div>
      <span class="pscore">${e.a}&ndash;${e.h}</span></div>`).join("")
      ||`<div class="empty">${owlMark(40)}<span>Waiting for the puck drop&hellip;</span></div>`}</div>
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
  if(sigOff(e))return sigNote(e);
  if(e.k==="read"&&e.evid&&e.evid!==e.truth&&SYSTEM[e.evid])
    return e.right?` The numbers pointed to ${SYSTEM[e.evid].l}; your read was better than they were.`
      :` The numbers at the time pointed to ${SYSTEM[e.evid].l}: a short stretch can mislead.`;
  if(e.k==="prep"&&e.split){ const by=typeof e.split==="string"?" "+e.split:"";   // "3-3": their last games, by system
    return ` The report was split${by}, a coin flip, so it isn't graded either way.` }
  return "";
}
/* what you chose, for the start of the card's line: one line said "First read and second read: ... the answer was
   'Go long'" when that was the pre-match pick and the cross was for a later one (Grokbot) */
function readPickLabel(e){ if(e.k==="turn"||e.k==="hurt"||e.k==="rule")return e.lab; if(e.waited)return "Wait and see"; const o=ANSWERS[e.pick]; return o?o.l:e.k==="goalie"?(e.pick==="swap"?"Put in the backup":"Keep him in"):"" }
function readText(e){ return readTextBase(e)+readNote(e) }
function readTextBase(e){ if(e.k==="turn"||e.k==="hurt"||e.k==="rule")return tnRead(e);
  if(e.waited)return e.unclear?`You waited and saw: the report was split, so there was nothing to set up for. They came out playing ${SYSTEM[e.truth].l}.`:e.right?`You waited, and it paid: the report pointed to ${SYSTEM[e.fav].l}, and they came out playing ${SYSTEM[e.truth].l}.`:`You waited, and it cost you: the report was right, they came out playing ${SYSTEM[e.truth].l}.`;
  if(e.k==="draw"||e.k==="drawd")return hklRead(e); if(e.k==="cha"||e.k==="chd")return cldRead(e);
  if(e.k==="read")return e.right?`Your read was right: they were playing ${SYSTEM[e.truth].l}.`
    :`They were playing ${SYSTEM[e.truth].l}: the answer was "${ANSWERS[SYSTEM[e.truth].counter].l}".`;
  if(e.k==="prep")return e.right?`Your preparation was right: they came out playing ${SYSTEM[e.truth].l}.`
    :`You prepared for the wrong system: they came out playing ${SYSTEM[e.truth].l}.`;
  if(e.k==="third")return e.right?`Right in the third: they were playing ${SYSTEM[e.truth].l}.`
    :`In the third they were playing ${SYSTEM[e.truth].l}: the answer was "${ANSWERS[SYSTEM[e.truth].counter].l}".`;
  if(e.k==="goalie"&&e.unclear)return `One soft goal is the card's split, so it isn't counted either way: ${e.truth==="off"?"he really was off tonight":"he'd just been unlucky"}.`;
  if(e.k==="goalie")return e.truth==="off"?(e.right?"Right call: your goalie really was having a bad night.":"Your goalie really was off tonight: pulling him was right.")
    :(e.right?"Right call: he'd been unlucky, not bad.":"He'd just been unlucky: the backup was a step down.");
  return "";
}
