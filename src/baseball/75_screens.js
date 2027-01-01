/* ============ game screens: baseball ============ */
/* The line score (visitors first), the run of play an inning at a time with names, the evidence each call is made
   from, the call screen with the staff's advice, and the replay view. */

/* ---- names ---- */
function bsBatter(team,slot,u){
  const R=SEA.roster&&SEA.roster[team]; if(!R)return null;
  const i=BS_HIT[((slot%9)+9)%9], hurt=new Set(SEA.talent?SEA.talent.active(team).map(x=>x.idx):[]);
  const p=hurt.has(i)?null:R[i], b=hurt.has(BK(i))?null:R[BK(i)];
  const pick=(b&&(u%10)<1)||!p?b:p; return pick?pick.n:null;
}
const surname=n=>{ if(!n)return ""; const L=n.split(" ").slice(-1)[0]; try{ const g=typeof live!=="undefined"&&live&&live.g; if(g&&typeof surnameIn==="function")return surnameIn(n,g) }catch(e){} return L };
function bsPitcher(team,step){ const c=typeof spCtx==="function"?spCtx(team,step):null; return c&&c.n?c.n:"the starter" }
const HIT_WORD=["sacrifice fly","single","double","triple"];
const HR_WORD=["a solo home run","a two-run homer","a three-run homer","a grand slam"];
const HR_HOW=["to left","to right","to centre","over the wall in left-centre","into the second deck","just inside the foul pole"];
function pickOf(a,u){return a[u%a.length]}
/* round 61: more ways to say the same things (the log's filler "on loop": Muse), and how far a homer went (Instinct) */
const KK_LINE=[on=>`strike out the side's best chance: ${on}, nothing across`,on=>`strand ${on} with a strikeout`,
  on=>`get the big strikeout with ${on}`,on=>`escape: ${on}, and the inning ends on a swing and a miss`,on=>`strand ${on}; the threat dies on strike three`];
const DP_LINE=["turn the double play to end the threat","get two on one ground ball","turn two, and the inning's over","turn a 6-4-3 double play to kill the rally"];
const QUIET_LINE=["Both sides go quietly","Three up, three down, both ways","The pitchers trade zeroes","A quick inning","Nothing doing"];
function hrFeet(e){ return 355+(strHash("ft|"+(e.u||0)+"|"+(e.nm||"")+"|"+(e.n||1))%11)*10+(e.n===4?10:0) }
/* one event as a line of commentary */
function bsEventText(g,e){
  const tm=e.side==="home"?g.home:g.away, opp=e.side==="home"?g.away:g.home, u=e.u||0;
  const who=e.nm||bsBatter(tm,e.slot!==undefined?e.slot:u%9,u)||"their hitter";   // round 56: the engine names him
  if(e.k==="hr")return {team:tm,tag:e.n===4?"SLAM":"HR",text:`${who}: ${HR_WORD[Math.min(3,(e.n||1)-1)]} ${pickOf(HR_HOW,u>>2)}, ${hrFeet(e)} feet`};
  if(e.k==="rbi"){ if(e.hit<0)return {team:tm,tag:"RUN",text:e.hit===-4?`${who} squeezes one home: the bunt is down and ${e.r1||"the man on third"} slides in`:e.hit===-3?`${who} takes first on catcher's interference with the bases loaded: a run scores`:e.hit===-2?`${who} is hit by a pitch with the bases loaded: a run scores`:`${who} draws a bases-loaded walk: a run scores`};
    return {team:tm,tag:"RUN",text:e.hit?`${who} ${e.n>1?`drives in ${["","one","two","three"][e.n]||e.n} with`:"brings one home with"} a ${HIT_WORD[e.hit]}`:e.gb?`${who} grounds out, and a run scores`:`${who} lifts a sacrifice fly: a run scores`} }
  if(e.k==="kk")return {team:tm,tag:"",text:pickOf(KK_LINE,u)(e.on>=3?"the bases loaded":"two on")};
  if(e.k==="dp")return {team:tm,tag:"",text:e.tp?"turn a TRIPLE PLAY: third, second, first, three out on one ground ball":pickOf(DP_LINE,u)};
  if(e.k==="sb")return {team:tm,tag:"SB",text:`${who} steals ${e.to===3?"third":"second"}`};
  if(e.k==="cs")return {team:tm,tag:"CS",text:`${who} is thrown out stealing${e.to===3?" third":""}`};
  if(e.k==="po")return {team:tm,tag:"OUT",text:`${who} picks ${e.r1||"the runner"} off first`};
  if(e.k==="wp"||e.k==="pb"){ const w=e.k==="wp"?`a wild pitch from ${who}`:`a passed ball gets by ${who}`; return {team:tm,tag:e.n?"RUN":"",text:e.n?`${e.r1} scores on ${e.k==="wp"?w:"a passed ball: it gets by "+who}`:e.k==="wp"?"move up on "+w:"move up: "+w} }
  if(e.k==="err"){ const at=["","","first","second","short","third"][e.ef]||"short"; return {team:tm,tag:e.n?"RUN":"",text:e.n?`${e.r1||"A run"} scores on an error at ${at}`:`${who} is safe on an error at ${at}`} }
  if(e.k==="bk")return {team:tm,tag:e.n?"RUN":"",text:e.n?`${e.r1} scores on a balk by ${who}`:`move up on a balk by ${who}`};
  if(e.k==="d3")return {team:tm,tag:e.n?"RUN":"",text:e.n?`strike three gets away: ${who} reaches first and ${e.r1||"a run"} scores`:`${who} strikes out but reaches first: the ball got away`};
  if(e.k==="sh")return {team:tm,tag:"",text:`${who} lays down a sacrifice bunt`};
  if(e.k==="hurt")return {team:tm,tag:phTag(e),text:phSay(e)};
  if(e.k==="prun"||e.k==="glove")return {team:tm,tag:"",text:bbnSay(e)};
  if(e.k==="ph")return {team:tm,tag:"",text:e.nm?`${e.nm} pinch-hits${e.was?" for "+e.was:""}`:`send up a pinch hitter`};
  // engine 26: the pitching change and the intentional walk
  if(e.k==="pc"&&e.role==="pos")return {team:tm,tag:"",text:`${e.nm} comes off the bench to pitch. He is not a pitcher: the game is gone, and the bullpen gets a rest`};
  if(e.k==="pc")return {team:tm,tag:"",text:`Pitching change: ${e.nm} (${BS26_ROLE[e.role]||"relief"}, ${e.th==="L"?"left":"right"}-handed)${e.was?" replaces "+e.was:""}`};
  if(e.k==="visit")return {team:tm,tag:"",text:`go out to the mound to talk to ${e.nm||"the pitcher"}`};
  if(e.k==="abs")return {team:tm,tag:"",text:e.c==="K"?`challenge strike three on ${e.nm}: ${e.ok?"overturned, it missed the zone":"the call stands"}`:`challenge ball four to ${e.nm}: ${e.ok?"overturned, it caught the zone":"the call stands"}`};
  if(e.k==="ibb")return {team:tm,tag:"",text:`walk ${e.nm||"him"} intentionally`};
  return {team:tm,tag:"",text:""};
}
const shown=e=>true;
function segClock(s){ return s>=SEGS?ordw(s+1)+" (extras)":ordw(s+1) }
function segLabel(d){ return segClock(d.seg) }
function rowsOf(g,drives){
  const rows=[];
  drives.forEach(d=>{
    let sh=d.sh-(d.h||0), sa=d.sa-(d.a||0);
    const lab=segLabel(d);
    (d.ev||[]).forEach(e=>{ const t=bsEventText(g,e); if(!t.text)return;
      if(e.k==="hr"||e.k==="rbi"||((e.k==="wp"||e.k==="pb"||e.k==="err"||e.k==="bk"||e.k==="d3")&&e.n)){ if(e.side==="home")sh+=e.n||1; else sa+=e.n||1 }
      rows.push({m:lab,team:t.team,tag:t.tag,text:t.text,h:Math.min(sh,d.sh),a:Math.min(sa,d.sa),goal:e.k==="hr"}) });
    // a quiet inning says so now and then
    if(!(d.ev||[]).length&&(d.seg%3===1))rows.push({m:lab,team:"",tag:"",text:QUIET_LINE[(strHash((g.home||"")+(g.away||""))+d.seg)%QUIET_LINE.length],h:d.sh,a:d.sa,cue:true});
  });
  return rows;
}
function driveScript(g,drives){
  const rows=rowsOf(g,drives);
  return rows.length?rows.map(r=>({clock:r.m,team:r.team,outcome:r.tag,text:r.text,h:r.h,a:r.a,cue:r.cue}))
    :[{clock:"9th",team:"",outcome:"",text:"",h:0,a:0}];
}
/* a computer game: nine innings (more if it went long) whose runs add up to the final score */
function gameScript(g,rosterHome,rosterAway,seed){
  const rng=new RNG(seed), out=[], n=Math.max(SEGS,(g.drives&&g.drives.length)||(g.ot?SEGS+1:SEGS));
  const split=(tot,last)=>{const v=Array.from({length:n},()=>0); for(let i=0;i<tot;i++)v[rng.int(last)]++; return v};
  const hs=split(g.hp,n), as=split(g.ap,n); let sh=0,sa=0;
  for(let s=0;s<n;s++){ sh+=hs[s]; sa+=as[s]; const ev=[];
    const runs=(side,k)=>{ let left=k; while(left>0){ const hr=rng.r()<0.35, m=Math.min(left,hr?1+rng.int(Math.min(3,left)):1+rng.int(Math.min(2,left)));
      ev.push(hr?{k:"hr",side:side,n:m,u:rng.int(100),slot:rng.int(9)}:{k:"rbi",side:side,n:m,hit:1+rng.int(2),u:rng.int(100)}); left-=m } };
    runs("away",as[s]); runs("home",hs[s]);
    out.push({seg:s,h:hs[s],a:as[s],sh:sh,sa:sa,ev:ev}) }
  return driveScript(g,out);
}
function liveGapFor(L,mult){
  const d=L.drives[L.drives.length-1];
  const n=d&&d.ev?d.ev.length:0;
  return Math.max(110,Math.round((n?1300+n*350:700)*0.52/mult));
}
/* ---- the line score: visitors first ---- */
function scoreTop(g,H,A,label,cls,extra){
  return `<div class="wtop ${cls||""}">
    <div class="wlabel">${label}</div>
    <div class="wscore">
      <div class="wside ${A>H?'lead':''}"><span class="wt">${esc(g.away)}</span><span class="wn">${A}</span></div>
      <div class="wside ${H>A?'lead':''}"><span class="wt">${esc(g.home)}</span><span class="wn">${H}</span></div>
    </div>${extra||""}</div>`;
}
/* now: the live score (round 56: at a call in the middle of an inning the big score had the inning's runs and the
   line score didn't, "5TH INNING, DOWN 2" over a line reading 1-0: Instinct, Muse). The inning under way gets its
   runs so far, and R is the score itself. */
/* round 105: the hits the full match has shown: while an inning plays back, its own count; at a call inside an inning,
   the innings before and the at-bats of this one shown before the call (live.pbSeen) */
function bsShownHits(){ if(typeof live==="undefined"||!live||live.done)return null;
  const keep=hh=>{ live.hitsShown={n:live.drives.length,hh:hh}; return hh };
  if(live.pb){ if(live.pb.hits)return keep(live.pb.hits); return live.hitsShown&&live.hitsShown.n===live.drives.length?live.hitsShown.hh:null }   // a playback that hasn't drawn yet: what was shown before it
  const S0=live.pbSeen; if(S0&&live.eng&&typeof live.eng.partial==="function"){ let D=null; try{ D=live.eng.partial() }catch(e){}
    if(D&&Array.isArray(D.pl)&&D.seg===S0.seg){ const pd=live.drives[live.drives.length-1], hh=pd&&pd.hits?pd.hits.slice():[0,0], HIT={s1:1,s2:1,s3:1,hr:1};
      for(let i=0;i<Math.min(S0.n,D.pl.length);i++){ const q=D.pl[i]; if(q&&q.t==="pa"&&HIT[q.o])hh[q.s]++; if(q&&q.o==="e1"){ while(hh.length<4)hh.push(0); hh[3-q.s]++ } } return keep(hh) } }
  return live.hitsShown&&live.hitsShown.n===live.drives.length?live.hitsShown.hh:null }   // just after a call: what was shown, until the inning plays on
function lineScore(g,drives,now){
  const ls=drives.length?drives[drives.length-1]:null, done={h:ls?ls.sh:0,a:ls?ls.sa:0};
  const part=now&&(now.h>done.h||now.a>done.a)?{h:now.h-done.h,a:now.a-done.a}:null;
  const n=Math.max(SEGS,drives.length+(part?1:0)), cell=(v,b)=>`<td${b?' class="b"':''}>${v===null||v===undefined?"":v}</td>`;
  const row=(side,tm)=>`<tr><th>${esc((t=>t.length>11?t.slice(0,10)+"\u2026":t)(tm.replace(" All-Stars","")))}</th>${Array.from({length:n},(_,i)=>{ const d=drives[i]; if(!d&&part&&i===drives.length)return cell(part[side]||0); return cell(d?(side==="h"&&d.seg>=SEGS-1&&d.h===0&&d.sh>d.sa&&!(d.ev||[]).some(e=>e.side==="home"&&e.k!=="pc"&&e.k!=="ibb")&&i===drives.length-1&&live&&live.done?"x":d[side]):null) }).join("")}${cell(now?now[side]:done[side],true)}${cell((()=>{ const hh=bsShownHits(); return hh?hh[side==="h"?0:1]:null })()!=null?bsShownHits()[side==="h"?0:1]:drives.length?drives[drives.length-1].hits?drives[drives.length-1].hits[side==="h"?0:1]:"":"")}${typeof bsErrV==="function"&&bsErrV()?cell((bsShownHits()||(drives.length&&drives[drives.length-1].hits)||[])[side==="h"?2:3]||0):""}</tr>`;   /* round 105: in the full match, the hits as shown (held through a call inside an inning) */
  return `<div class="linescore"><table><tr><th></th>${Array.from({length:n},(_,i)=>`<td>${i+1}</td>`).join("")}<td class="b">R</td><td>H</td>${typeof bsErrV==="function"&&bsErrV()?"<td>E</td>":""}</tr>${row("a",g.away)}${row("h",g.home)}</table></div>`;
}
function liveScoreboard(){
  const g=live.g, my=S.myTeam, H=liveH(), A=liveA();
  const held=live.hold&&!live.ask, last=held?live.drives[live.hold.n-1]:live.drives[live.drives.length-1];   // round 93: while the score is held, the clock is the held one (pro basketball read END OF Q4 at 84-94, then finished 105-106)
  // round 107: on a call inside an inning, the header is the call's inning (Grokbot: "After the 6th" over a card headed
  // "7th inning, tied")
  const lab=`<span class="live"></span>${live.hold&&!live.ask&&live.hold.clock?esc(live.hold.clock):live.ask&&live.ask.dp&&live.ask.dp.inn?esc(ordw(live.ask.dp.inn))+" inning":!last?"FIRST PITCH":"After the "+esc(segLabel(last))}
      ${g.label?" &middot; "+esc(liveLabel(g)):(g.neutral?"":(g.home===my?" &middot; at home":" &middot; on the road"))}`;
  return scoreTop(g,H,A,lab,"",lineScore(g,live.drives,{h:H,a:A}));
}
/* ---- the evidence ---- */
function firstReadTip(){ return "" }
function evidenceHTML(g,my,d,dp){
  const opp=g.home===my?"away":"home";
  if(dp.k==="prep"){ const R=dp.report, n=6;
    return `<div class="evid"><div class="evh">${(function(){ var P=(typeof scoutPrior==="function")?scoutPrior(dp.gp):{full:true}; return P.full?esc(g[opp])+": their last "+n+" games at the plate" : P.none?esc(g[opp])+": how this side is built" : esc(g[opp])+": how this side is built, with only "+P.few+" game"+(P.few>1?"s":"")+" on them"; })()}</div>${styleRosterLine(g[opp])}
      ${APPROACH_KEYS.map(k=>`<div class="evr"><span class="evk">${esc(APPROACH[k].l)}</span><span class="evv">${scoutRow(R[k],n,dp.gp)}</span></div>`).join("")}
      <div class="evn">Most lineups have a usual approach, but not every day. Get the plan right and your pitchers take something off their bats; get it wrong and they're a step ahead until you change it.</div>${splitNote(R)}${prepExtraHTML()}</div>`; }
  if(dp.k==="read"&&dp.tell){ const T=dp.tell, A=BS_TELL_AVG;
    // each against the league average, marked either way when it's well off it (round 58: only highs were marked: Muse)
    const M=bsMarks(T), mark=i=>M[i]>0?"&#9650;":M[i]<0?"&#9660;":"";
    const plv=T.bip?T.pull/T.bip:null, ppv=T.pa?T.pit/T.pa:null, whv=T.pa?(T.wh||0)/T.pa:null;
    const rows=[["Balls in play pulled",plv===null?"-":Math.round(100*plv)+"%",mark(0)],["Pitches an at-bat",ppv===null?"-":ppv.toFixed(1),mark(1)],
      ["Swings and misses an at-bat",whv===null?"-":whv.toFixed(2),mark(2)]];
    return `<div class="evid"><div class="evh">How ${esc(g[opp])} are hitting <span>three innings</span></div>
      ${rows.map(r=>`<div class="evr ${r[2]?'lo':''}"><span class="evk">${r[0]}</span><span class="evv">${r[2]?r[2]+" ":""}${r[1]}</span></div>`).join("")}
      <div class="evn">League average: ${Math.round(100*A[0])}% of balls in play pulled, ${A[1].toFixed(1)} pitches an at-bat, ${A[2].toFixed(2)} swings and misses. &#9650; well above it, &#9660; well below. Pull hitters pull it; patient hitters see pitches; contact hitters don't miss. Three innings is a small sample.</div></div>`; }
  // engine 26: the bullpen calls show the men: role, hand, rest and season, and your starter's pitches and times through
  if(dp.v26&&(dp.k==="pull"||dp.k==="pen"||dp.k==="penu")){ const team=my, sl=n=>{ const s=bsRelief(team)[n]; return s&&s.g?`${s.g} games, ${(s.er*27/Math.max(1,s.outs)).toFixed(2)} ERA${s.sv?`, ${s.sv} saves`:""}${s.hld?`, ${s.hld} holds`:""}`:"first outing" };
    const rest=c=>c.py>0&&c.p2>0?"third day running":c.py>0?`${c.py} pitches yesterday`:c.p2>0?"pitched the day before":"rested";
    const now=dp.cur?`<div class="evr ${dp.cur.np>=30?'hi':''}"><span class="evk">In now: ${esc(dp.cur.n)}</span><span class="evv">${dp.cur.np} pitches, ${dp.cur.bf} batters${dp.cur.ra?`, ${nOf(dp.cur.ra,"run")}`:""}</span></div>`
      :dp.sp?`<div class="evr ${dp.np>=90?'hi':''}"><span class="evk">${esc(dp.sp)}, your starter</span><span class="evv">${dp.np} pitches${dp.bf!=null?`, ${dp.bf} batters (${["","first","second","third","fourth"][Math.min(4,dp.tto||1)]} time through)`:""}${dp.ra?`, ${nOf(dp.ra,"run")}`:""}</span></div>`:"";
    return `<div class="evid"><div class="evh">Your bullpen</div>${now}
      ${(dp.pen||[]).map(c=>`<div class="evr ${c.py>0&&c.p2>0||c.py>=BS26.heavy?'lo':''}"><span class="evk">${esc(c.n)}: ${esc(BS26_ROLE[c.role]||"relief")}, ${c.th==="L"?"left":"right"}-handed</span><span class="evv">${esc(rest(c))}; ${esc(sl(c.n))}</span></div>`).join("")}
      <div class="evn">Hitters do better each time through the order (MLB starters 2016-25: .713 OPS the first time, .747 the second, .780 the third), and a starter loses a little with every pitch past about ${BS26.p0}. A reliever who pitched yesterday is a shade slower, and much slower on a third day running. Left-handed hitters hit left-handed pitchers worst. A new pitcher must face three batters or finish the inning.</div></div>` }
  if(dp.k==="abs")return absEvid(dp); if(dp.k==="visit")return visEvid(dp);
  if(dp.k==="ibb"){ const line=nm=>{ const P=dp.team?bsPlayer(dp.team,nm):null, L=P&&P.st2; return L&&L.ab?`${(L.h/L.ab).toFixed(3).replace(/^0/,"")}, ${L.hr||0} HR`:"no at-bats yet" };
    return `<div class="evid"><div class="evh">The intentional walk</div>
      <div class="evr hi"><span class="evk">Up: ${esc(dp.up||"their hitter")}</span><span class="evv">${esc(line(dp.up))}</span></div>
      <div class="evr"><span class="evk">On deck: ${esc(dp.next||"the next man")}</span><span class="evv">${esc(line(dp.next))}</span></div>
      <div class="evn">A walk puts the winning run a base nearer and sets up a force at every base. It pays only when the man on deck is a much weaker hitter (here ${dp.gap} rating points). Your assistant walks him from the seventh in a game within two runs, when the gap is ${BS26.ibbGap} points or more.</div></div>` }
  if(dp.k==="pinch"&&dp.vals){ const pl=bsBatsWords;
    return `<div class="evid"><div class="evh">The pinch hitter, against ${esc(dp.pn||"their pitcher")} (${dp.th==="L"?"left":"right"}-handed)</div>
      <div class="evr"><span class="evk">Up: ${esc((dp.q.match(/\. (.+?) is up/)||[])[1]||"your hitter")}</span><span class="evv">rated ${dp.upR!=null?dp.upR:"-"}, ${pl(dp.upBats)}, ${dp.upV!=null&&isFinite(dp.upV)?Math.round(dp.upV):"-"} against this pitcher</span></div>
      ${dp.vals.map(v=>`<div class="evr ${dp.upV!=null&&v[1]-dp.upV>=BS26.phMin?'hi':''}"><span class="evk">Bench: ${esc(v[0])}</span><span class="evv">rated ${v[2]}, ${pl(v[3])}, ${isFinite(v[1])?v[1]:"-"} against this pitcher</span></div>`).join("")}
      <div class="evn">Against a pitcher of the other hand a hitter is worth about ${BS26.xPt?Math.round(BS26.platL/BS26.xPt):"a few"} points more if he bats left, ${BS26.xPt?Math.round(BS26.platR/BS26.xPt):"a few"} if he bats right (a switch-hitter always has the platoon side). A pinch hitter stays in for the rest of the game. Your assistant sends one up when he's ${BS26.phMin} points better against this pitcher and you're not ahead.</div></div>` }
  if(dp.k==="pull")return `<div class="evid"><div class="evh">${dp.sp?esc(dp.sp)+", your starter today":"Your starter today"}</div>
      <div class="evr ${dp.bf>=24?'hi':''}"><span class="evk">Batters faced</span><span class="evv">${dp.bf}</span></div>
      <div class="evr ${dp.ra>=3?'hi':''}"><span class="evk">Runs allowed</span><span class="evv">${dp.ra}</span></div>
      <div class="evn">Past about eighteen batters a starter gets a little worse with every one he faces; the bullpen is fresh, and a shade below a good starter. Your assistant goes to the pen when he's spent or hit hard.</div></div>`;
  // round 58: the evidence for both (their season lines; the runner's speed, the catcher's arm)
  if(dp.k==="pinch"){ const line=nm=>{ const P=dp.team?bsPlayer(dp.team,nm):null, L=P&&P.st2; if(!L||!L.ab)return "no at-bats yet";
      return `${(L.h/L.ab).toFixed(3).replace(/^0/,"")}, ${L.hr||0} HR in ${L.ab} at-bats` };
    const due=dp.q.match(/\. (.+?) is up/), who=due?due[1]:null, bench=dp.opts[0][1].replace(/^Pinch-hit:?\s*/,"");
    return `<div class="evid"><div class="evh">The pinch hitter</div>
      ${who?`<div class="evr"><span class="evk">Up: ${esc(who)}</span><span class="evv">${line(who)}</span></div>`:""}
      ${dp.opts[0][1]!=="Pinch-hit"?`<div class="evr"><span class="evk">Bench: ${esc(benchName(dp))}</span><span class="evv">${line(benchName(dp))}</span></div>`:""}
      <div class="evn">A pinch hitter helps by how much better a hitter he is than the man he bats for, and costs you that man for the rest of the game. Your assistant sends one up when the bench bat is the better hitter and you're not ahead.</div></div>` }
  if(dp.k==="steal"){ const P=dp.team&&dp.runner?bsPlayer(dp.team,dp.runner):null, sb=P&&P.st2?P.st2.sb||0:0;
    return `<div class="evid"><div class="evh">Sending the runner</div>
      <div class="evr"><span class="evk">${esc(dp.runner||"The runner")}</span><span class="evv">${esc(dp.speed||"average")}${P?`, ${sb} steal${sb===1?"":"s"} this season`:""}</span></div>
      <div class="evr"><span class="evk">Their catcher${dp.catcher?": "+esc(dp.catcher):""}</span><span class="evv">${esc(dp.arm||"an average arm")}</span></div>
      <div class="evn">An average runner against an average arm makes it about three times in four; speed helps, a strong arm hurts. Made, he's in scoring position; caught, the inning may be over. Your assistant sends him only when he should make it comfortably.</div></div>` }
  return "";
}
/* ---- the run of play ---- */
function playsHTML(drives,my,g,limit){
  let rows=rowsOf(g,drives); if(limit)rows=rows.slice(-limit);
  return rows.slice().reverse().map(r=>`<div class="play ${r.team===my?'mine':''} ${r.goal?'goalrow':''} ${r.cue?'cue':''}">
      <span class="pq">${esc(r.m)}</span>
      <div class="ptxt">${r.cue||!r.team?"":`<b>${esc(r.team)}</b> `}${esc(r.text)}${r.tag?` <span class="dtag ${/HR|SLAM|RUN/.test(r.tag)?'sc':'yl'}">${esc(r.tag)}</span>`:""}</div>
      <span class="pscore">${r.a}&ndash;${r.h}</span></div>`).join("");
}
/* round 137 (Ian: "move the stats below, not above. Ian does not read them where they are"): the play by play and
   the stats panel sit under the run of play, right above the action bar. The note is here and not in the markup
   because an HTML comment inside the template changes every golden's screens hash without changing a word a
   reader sees, which is exactly what it did. */
/* round 137 (Ian: "show the full lineup in batting order so on-deck and in-the-hole are readable"). The nine in
   order, the man at the plate marked, and the two after him. Each slot's man is read off the game's own at-bat log
   as far as the screen has shown it, so a pinch hitter shows in the slot he took and the list cannot name a man the
   play log does not; a slot the log has not reached yet falls back to the card the engine wrote for today
   (bsLineup26, the same inputs the game used). Whose turn it is comes from the last entry shown: the side that was
   batting, or the other one if that entry made the third out (a caught stealing ends a half inning too, which is
   why the side is taken from the last entry of any kind and not from the last at-bat). */
function bsLineupHTML(){ try{
  const g=live.g, SH=HL_SPORT.bsShownPA(live)||[];
  const seen={home:{},away:{}}, lastSlot={home:null,away:null}; let last=null;
  SH.forEach(q=>{ if(!q)return;
    if(q.t==="pa"&&q.slot!=null){ const sd=q.s===0?"home":"away", sl=((q.slot%9)+9)%9; seen[sd][sl]=q.nm; lastSlot[sd]=sl }
    last=q });
  const was=last?(last.s===0?"home":"away"):"away", side=last&&(last.outs||0)>=3?(was==="home"?"away":"home"):was;
  const tm=g[side], opp=g[side==="home"?"away":"home"];
  const at=lastSlot[side]==null?0:(lastSlot[side]+1)%9;
  const LU=(()=>{ try{ if(typeof bsV26==="function"&&bsV26()){ const K=bsLineup26(tm,SEA.step,opp); if(K&&K.lu)return K.lu } }catch(e){}
    try{ return lineupOf(tm)||[] }catch(e){ return [] } })();
  const RW=(()=>{ try{ return HL_SPORT.bsRows(live) }catch(e){ return {} } })();
  const rows=[]; for(let i=0;i<9;i++){
    let nm=seen[side][i]||LU[i]||null; if(!nm)try{ nm=bsBatter(tm,i,0) }catch(e){}
    if(!nm)continue;
    const r=RW[tm+"|"+nm], day=r&&(r.ab||r.bb)?HL_SPORT.bsBatDay(r):"";
    const tag=i===at?"At the plate":i===(at+1)%9?"On deck":i===(at+2)%9?"In the hole":"";
    rows.push(`<div class="lurow${i===at?" at":""}"><span class="lun">${i+1}</span><span class="luman lsp" data-lsp="${esc(tm)}|${esc(surname(nm))}" data-lsn="${esc(nm)}" role="button" tabindex="0">${esc(surname(nm))}</span>`
      +(tag?`<span class="lutag">${tag}</span>`:"")+(day?`<span class="luday">${esc(day)}</span>`:"")+`</div>`) }
  if(rows.length<9)return "";
  return `<div class="grouphead">Batting order &middot; ${esc(tm)}</div><div class="lineup">${rows.join("")}</div>`;
}catch(e){ return "" } }
function liveView(){
  const g=live.g, my=S.myTeam;
  const venue=g.neutral?(g.site||"neutral site"):g.home;
  return `<div class="watchwrap">
    ${liveScoreboard()}
    ${typeof hlBox==="function"?hlBox():""}
    ${bsLineupHTML()}
    <div class="grouphead">Run of play</div>
    <div class="plays">${playsHTML(liveShown(),my,g)||`<div class="empty">${owlMark(40)}<span>First pitch at ${esc(venue)}&hellip;</span></div>`}</div>
    ${typeof hlFeedHTML==="function"?hlFeedHTML():""}<div class="actionbar">
      <div class="wspeed">${SPEEDS.map(s=>`<button class="spbtn" data-speed="${s[0]}"
        aria-pressed="${(S.watchSpeed||"normal")===s[0]}">${s[2]}</button>`).join("")}</div>
      <div class="wctl">
        <button class="wbtn" id="wpause">${live.paused?"&#9654; Play":"&#10073;&#10073; Pause"}</button>
        <button class="wbtn ${live.paused?'hot':''}" id="wstep" title="Or press the right arrow">Next inning &rarr;</button>
        <button class="wbtn" id="wskip" title="Plays on at once and stops at your next call (or press Enter)">Skip to next call</button>
      </div>
    </div></div>`;
}
function liveCallView(){
  const dp=live.ask.dp, g=live.g, my=live.ask.team||S.myTeam;
  const mine=live.ask.mine, theirs=live.ask.theirs, last=live.drives[live.drives.length-1]||null;
  const whose=!live.h2h?"Your call"
    :esc((my===S.myTeam?S.career.name:S.coaches[live.h2h.coach].career.name)+"'s call · "+my);
  const desc=o=>dp.k==="turn"||dp.k==="hurt"||dp.k==="rule"?tnDesc(dp,o):(dp.k==="read"||dp.k==="prep")&&ANSWERS[o]?ANSWERS[o].d:"";
  return `<div class="watchwrap">
    ${liveScoreboard()}
    <div class="callbox">
      <div class="wlabel">${whose}</div>
      <div class="calltitle">${esc(dp.h)}</div>
      <div class="callscore">${esc(my)} ${mine} &middot; ${esc(g.home===my?g.away:g.home)} ${theirs}</div>
      <div class="callsub">${esc(dp.q||"")}</div>
    </div>
    ${tnTop(g,my,dp)}${evidenceHTML(g,my,last,dp)}
    ${dp.k==="pitch"||dp.k==="swing"?"":`<div class="grouphead staffhead">The staff room</div>
    <div class="staffroom">${staffAdvice(dp,{mine:mine,theirs:theirs,q:live.drives.length}).map(s=>
      `<div class="say"><span class="facewrap ${s.who}">${staffFaceOf(s.who)}</span>
        <div class="saybody"><span class="sayname">${esc(staffNameOf(s.who))}</span>
        <span class="saytext">${esc(staffLineOf(s.who,s.line))}</span></div></div>`).join("")}</div>`}
    ${dp.k==="pitch"||dp.k==="swing"?bpCards(dp):dp.k==="abs"?absCards(dp):`<div class="callopts">${dp.opts.map(o=>
      `<button class="advance callbtn" data-call="${esc(o[0])}">${esc(o[1])}${desc(o[0])?`<small>${esc(desc(o[0]))}</small>`:""}</button>`).join("")}</div>`}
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
  const lab=done?`FINAL${g.ot?" / "+(SEGS+g.ot):""} &middot; ${watchRes(g,mine,theirs)}`
        :!done&&watch.hlClock&&typeof HL!=="undefined"&&HL.cur?`<span class="live"></span>${esc(watch.hlClock)}`:tip?`<span class="live"></span>FIRST PITCH &middot; ${esc(g.title||g.site||(g.home===my?"at home":"on the road"))}`
        :`<span class="live"></span>${esc(cur.clock)}`;
  const rows=upto.filter(e=>e.text);
  return `<div class="watchwrap">
    ${scoreTop(g,H,A,lab,done?(mine>theirs?'win':'loss'):'')}${typeof hlBox==="function"?hlBox():""}
    <div class="grouphead">Run of play</div>
    <div class="plays">${rows.slice().reverse().map(e=>`<div class="play ${e.team===my?'mine':''} ${/HR|SLAM|RUN/.test(e.outcome||"")?'goalrow':''} ${e.cue?'cue':''}">
      <span class="pq">${esc(e.clock)}</span>
      <div class="ptxt">${e.cue?"":`<b>${esc(e.team)}</b> `}${esc(e.text)}${e.outcome?` <span class="dtag ${/HR|SLAM|RUN/.test(e.outcome)?'sc':'yl'}">${esc(e.outcome)}</span>`:""}</div>
      <span class="pscore">${e.a}&ndash;${e.h}</span></div>`).join("")
      ||`<div class="empty">${owlMark(40)}<span>Waiting for the first pitch&hellip;</span></div>`}</div>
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
/* the bench bat named in the call */
function benchName(dp){ const m=dp.q.match(/Pinch-hit with (.+?)\?/); return m?m[1]:"" }
/* which number gives each approach away (round 61, Muse: say which tell predicted the night). From BS_TELL. */
const READ_TELL={pull:"The tell for pull hitters: balls in play pulled. They pull about two in three.",
  patient:"The tell for a patient lineup: pitches an at-bat. They see about four and a half.",
  contact:"The tell for a contact lineup: swings and misses. They miss about half as often as other lineups."};
function readNote(e){ const t=readNote0(e);
  return t+(e.k==="read"&&!e.right&&!e.waited&&READ_TELL[e.truth]?" "+READ_TELL[e.truth]:"") }
function readNote0(e){
  if(sigOff(e))return sigNote(e).replace("a short stretch","three innings");
  if(e.k==="read"&&e.evid&&e.evid!==e.truth&&APPROACH[e.evid])
    return e.right?` The numbers pointed to ${APP_ING[e.evid]}; your read was better than they were.`
      :` The numbers at the time pointed to ${APP_ING[e.evid]}: three innings can mislead.`;
  if(e.k==="prep"&&e.split){ const by=typeof e.split==="string"?" "+e.split:"";
    return ` The report was split${by}, a coin flip, so it isn't graded either way.` }
  return "";
}
function readPickLabel(e){ if(e.k==="turn"||e.k==="hurt"||e.k==="rule")return e.lab; if(e.waited)return "Wait and see"; const o=ANSWERS[e.pick]; return o?o.l:"" }
function readText(e){ return readTextBase(e)+readNote(e) }
function readTextBase(e){ if(e.k==="turn"||e.k==="hurt"||e.k==="rule")return tnRead(e);
  const A=k=>APP_ING[k]||k;
  if(e.waited)return e.unclear?`You waited and saw: the report was split. Their hitters were ${A(e.truth)}.`:e.right?`You waited, and it paid: the report pointed to ${A(e.fav)}, and they weren't.`:`The report was right: they were ${A(e.truth)}. Setting up for it would have helped from the first pitch.`;
  if(e.k==="atbat"||e.k==="pitchto")return bs9Read(e); if(e.k==="pitch"||e.k==="swing")return bpRead(e); if(e.k==="abs")return absRead(e); if(e.k==="visit")return visRead(e);
  if(e.k==="read")return e.right?`Your read was right: their hitters were ${A(e.truth)}.`
    :`Their hitters were ${A(e.truth)}: the plan was "${ANSWERS[APPROACH[e.truth].counter].l}".`;
  if(e.k==="prep")return e.right?`Your plan was right: they came out ${A(e.truth)}.`
    :e.followed?`You set up for what the report said most; they came out ${A(e.truth)} instead.`:`You planned for another approach: they came out ${A(e.truth)}.`;   // round 107: it said "the wrong lineup" when the plan matched the report (Grokbot)
  return "";
}

/* round 82: the pitching staff by role (Ian: restructure the rotation and the bullpen). Five starters turn a game each
   (the three at the top and the two behind the first two); the closer; the set-up man (the 8th, the 9th when the closer
   rests); the long man (in early when a starter is knocked out). Tap one pitcher, then another, and they trade jobs:
   kept with the day it was done, as a promotion is, so a reload plays the season the same way. A job's weight in the
   team's strength goes with it: an ace in the bullpen pitches less. */
const BS_ROLES=()=>[[BS_SP[0],"Starter 1"],[BS_SP[1],"Starter 2"],[BS_SP[2],"Starter 3"],[BK(BS_SP[0]),"Starter 4"],[BK(BS_SP[1]),"Starter 5"],
  [BS_CL,"Closer"],[BK(BS_CL),"Set-up"],[BK(BS_SP[2]),"Long relief"]];
function staffRolesHTML(){
  if(S.off||!SEA||!SEA.roster)return ""; const my=S.myTeam, R=SEA.roster[my]||[], hurt={}; SEA.talent.active(my).forEach(e=>hurt[e.idx]=e);
  const rows=BS_ROLES().map(([i,lab],k)=>{ const p=R[i]; if(!p)return ""; const sel=ROLE_SEL===i, line=p.st2&&p.st2.g?statLine(p.st2.gs?"SP":"CL",p.st2):"";
    return `${k===5?`<div class="fnote" style="margin:10px 0 2px">Bullpen</div>`:""}<div class="prow2${sel?" feat":""}" style="align-items:center">
      <div class="pmain"><div class="pname"><span style="color:var(--muted);font-size:12px;display:inline-block;min-width:78px">${esc(lab)}</span>${plLink(my,p.n)}${hurt[i]?` <span class="outtag">OUT ${outFor(hurt[i].w,my)}</span>`:""}</div>
        <div class="psub">${p.pot>p.r?"ceiling "+p.pot:"at ceiling"}${line?" &middot; "+esc(line):""}</div></div>
      ${i<POS.length&&ROLE_SEL===null?`<button class="promo" data-feat="${i}" aria-pressed="${S.featured===i}">${S.featured===i?"Featured":"Feature"}</button>`:""}
      <button class="promo" data-role="${i}" aria-pressed="${sel}">${sel?"Cancel":ROLE_SEL!==null?"Swap here":"Move"}</button><span class="prate">${p.r}</span></div>` }).join("");
  return `<div class="grouphead">Pitching staff</div><div class="note">${ROLE_SEL!==null?`Now tap the job to give ${esc((R[ROLE_SEL]||{}).n||"")}: the two trade places.`:"Five starters take a game each; the closer has the 9th, the set-up man the 8th, the long man comes in early. Tap Move, then another pitcher, to trade their jobs; Feature gives a top-four arm more innings and faster development."}</div><div class="card" style="padding:6px 12px">${rows}</div>${bsPenCardHTML(my)}` }
/* engine 26: today's bullpen, all nine by name: the job, the hand, the rating, yesterday's work and the season so far.
   The three from the roster are the jobs above; the other six are the club's own arms, named by the club's season */
function bsPenCardHTML(my){ if(typeof bsV26!=="function"||!bsV26())return ""; const P=bsPen26(my,SEA.step); if(!P||!P.length)return ""; const S0=bsRelief(my), OWN={}; (bsPenOf(my)||[]).forEach(p=>{ if(p)OWN[p.n]=p });   // engine 31: the six are the club's own men (age, contract)
  const rows=P.map(([n,r,l,role,py,p2])=>{ const s=S0[n], rest=py>0&&p2>0?"third day running: only in a pinch":py>=BS26.heavy?`${py} pitches yesterday: resting`:py>0?`pitched yesterday (${py})`:p2>0?"pitched the day before":"rested";
    const line=s&&s.g?`${s.g} G, ${(s.er*27/Math.max(1,s.outs)).toFixed(2)} ERA${s.sv?`, ${s.sv} SV`:""}${s.hld?`, ${s.hld} HLD`:""}`:"no outings yet";
    return `<div class="prow2" style="align-items:center"><div class="pmain"><div class="pname"><span style="color:var(--muted);font-size:12px;display:inline-block;min-width:78px">${esc(BS26_ROLE[role]||"relief")}</span>${plSafe(my,n)} <span style="color:var(--muted)">${l?"LHP":"RHP"}</span></div>
      <div class="psub">${esc(rest)} &middot; ${esc(line)}${OWN[n]?` &middot; age ${OWN[n].age} &middot; ${money2(OWN[n].k.sal)} a year, ${OWN[n].k.yrs} year${OWN[n].k.yrs===1?"":"s"} left${OWN[n].car&&OWN[n].car.g?` &middot; career ${OWN[n].car.g} G, ${(OWN[n].car.er*27/Math.max(1,OWN[n].car.outs)).toFixed(2)} ERA`:""}`:""}</div></div><span class="prate">${r}</span></div>` }).join("");
  return `<div class="grouphead">Bullpen today</div><div class="card" style="padding:6px 12px">${rows}</div>` }
/* the man a big game may lose (core 59_playhurt): the best bat in the day's nine, the catcher aside */
function phMan(t,R,h,ctx,sd){ const L=ctx&&ctx.lineup&&ctx.lineup[sd]||[], c=ctx&&ctx.catcher&&ctx.catcher[sd]; let b=-1; L.forEach(n=>{ if(n===c)return; const i=R.findIndex(p=>p&&p.n===n); if(i>=0&&!h.has(i)&&(b<0||R[i].r>R[b].r))b=i }); return b<0?null:{i:b,n:R[b].n,bk:null} }
