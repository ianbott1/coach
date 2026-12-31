/* ============ the people (round 111): who they are, how they feel, and what they ask of you ============
   Ian: the human layer that makes Football Manager and OOTP addictive. Every player in the league has a few durable
   traits (ambition, loyalty, temperament, professionalism, leadership), fixed by his name so they never need a draw
   and an old save's players have them too. Each season every player carries a morale (0-100), moved after every game
   by what's true of him: the result, whether he played, whether he expects to, his form, his contract, a losing run,
   and what you did (benching him, starting the kid over him, a promise kept or broken). Morale is the season's own,
   like a player's stats: kept on the Season's roster copy, rebuilt by the replay, banked into the universe at the
   season's end (moC, tr) so the next season starts from where this one left him.

   What it does, modestly and measured (test/morale.js): a club's starters' morale and its dressing room's chemistry
   move its chance in a level game by up to MO_WP (2 points), and a buzzing crowd adds a little at home (FAN_WP). Over
   the summer a happy, professional player develops a touch faster (moraleDev, in each league's aging). Every team in
   the league plays by the same rules; only yours gets asked.

   What it asks: one decision at a time, never more than about one a week of games (TALK_GAP): a player wants more
   minutes, a veteran you benched, a rookie who wants a mentor, a rift after a losing run, a trade request, contract
   talk, a leader to name captain, and the press after a big game. Each has two or three answers whose effects depend on
   the man (his traits are shown: that's the evidence), and are remembered (trust, a promise, the captaincy). Leave it
   and your assistant answers, which changes nothing: a simmed season is never worse for it.

   Determinism: nothing here draws from the season's dice. Every choice is keyed by its own hash (strHash), so the games'
   random numbers are exactly as they were; only the strength edge moves results, and only on engine PEOPLE_V seasons.
   Your answers are kept in S.talks ("year:step" -> answer) and replayed by rebuild at the same point. */
const PEOPLE_ON=!(typeof process!=="undefined"&&process.env&&process.env.PEOPLE_ON==="0");
const PEOPLE_V=25;                       // the engine on which morale plays (20_engine ENGINE_NOW)
const MO_WP=+((typeof process!=="undefined"&&process.env&&process.env.MO_WP)||0.02);   // a level game's chance, at the extremes of morale
const FAN_WP=0.008;                      // a crowd at the extremes, at home
const MO_MID=68.5, MO_SPAN=25;             // a starting unit's morale: where it's neutral, and how far is "all the way"
function pplOn(){ return PEOPLE_ON&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=PEOPLE_V }
function pplCollege(){ return !!(LEAGUE.classes&&LEAGUE.classes.length) }

/* ---- traits: 1-20 each, a triangle around 10, from the name (no dice) ---- */
const TRAIT_KEYS=[["am","ambition"],["lo","loyalty"],["te","temperament"],["pr","professionalism"],["le","leadership"]];
const _TRAITS=new Map();
function traitsOf(p){
  if(!p||!p.n)return {am:10,lo:10,te:10,pr:10,le:10};
  let t=_TRAITS.get(p.n); if(t)return t;
  const h=k=>strHash("psy|"+k+"|"+p.n), u=x=>(x%10007)/10007;
  const v=k=>{ const a=h(k), b=h(k+"2"); return Math.max(1,Math.min(20,1+Math.round((u(a)+u(b))/2*19))) };
  t={am:v("am"),lo:v("lo"),te:v("te"),pr:v("pr"),le:v("le")};
  // leaders are rarer than the rest: the top of the scale is earned
  if(t.le>14&&(h("lx")%3))t.le-=3;
  _TRAITS.set(p.n,t); return t }
function ageOf(p){ return pplCollege()?18+(p.c||0):(p.age||p.c||27) }
function isVet(p){ return pplCollege()?(p.c||0)>=3:ageOf(p)>=30 }
function isYoung(p){ return pplCollege()?(p.c||0)===0:ageOf(p)<=22 }
/* what the man in charge is called: a manager in soccer and baseball (Instinct, 30 December 2026) */
function bossWord(up){ const w=SPORT.id==="soccer"||SPORT.id==="baseball"?"manager":"head coach"; return up?w[0].toUpperCase()+w.slice(1):w }
/* (each phrase has to follow "He's": "He's cuts corners", Instinct, 30 December 2026) his personality in a few words, the strongest traits first (the evidence a conversation is answered on) */
function traitWords(p){
  const t=traitsOf(p), out=[];
  const W={am:["driven","content with his lot"],lo:["loyal to the "+clubWord(),"a bit of a mercenary"],te:["unflappable","short-tempered"],
    pr:["a model professional","one to cut corners"],le:["a leader in the room","one who keeps to himself"]};
  TRAIT_KEYS.map(([k])=>[k,t[k]]).sort((a,b)=>Math.abs(b[1]-10.5)-Math.abs(a[1]-10.5)).forEach(([k,v])=>{
    if(v>=14)out.push(W[k][0]); else if(v<=6)out.push(W[k][1]) });
  return out.slice(0,3) }
function moWord(m){ return m>=82?"delighted":m>=68?"happy":m>=52?"settled":m>=38?"uneasy":m>=24?"unhappy":"furious" }
function moTone(m){ return m>=68?"ok":m<38?"no":"" }
function moBase(p){ const t=traitsOf(p); return 60+(t.pr-10)*0.45+(t.te-10)*0.3+(p.tr||0)*2.5 }

/* ---- the season's state (sea.ppl): not saved, rebuilt by the replay ---- */
function gamesPer(sea){ try{ return sea.sched.length*2/NAMES.length }catch(e){ return 17 } }
function pplInit(sea,u){
  if(!pplOn()||!sea.roster)return;
  const G=gamesPer(sea), P={fan:{},chem:{},run:{},cap:{},roles:{},duel:{},prom:{},asked:{},news:[],q:[],pend:null,last:-99,said:null,n:0,
    f:Math.max(0.2,Math.min(1.3,Math.sqrt(17/Math.max(1,G)))), gap:LEAGUE.daily?7:2, G:G};
  Object.defineProperty(sea,"ppl",{value:P,writable:true,enumerable:false});
  NAMES.forEach(t=>{ P.fan[t]=u&&u.fans&&u.fans[t]!=null?55+(u.fans[t]-55)*0.6:55;
    P.cap[t]=u&&u.caps&&u.caps[t]||null; P.chem[t]=60; P.run[t]={n:0,won:null};
    const R=sea.roster[t]||[];
    R.forEach(p=>{ if(!p)return; const b=moBase(p); p.mo=Math.round(b+(p.moC!=null?(p.moC-b)*0.4:0)) });
    // a captain still on the roster steadies the room
    if(P.cap[t]&&!R.some(p=>p&&p.n===P.cap[t]))P.cap[t]=null;
    if(P.cap[t]){ const c=R.find(p=>p&&p.n===P.cap[t]); P.chem[t]+=Math.max(0,traitsOf(c).le-10)*0.5 }
    P.roles[t]=R.slice(0,POS.length).map(p=>p?p.n:null) });
  pplMid(sea);
}
/* a club's morale on the field: its starting unit, weighted by position, plus the room's chemistry */
function teamMorale(sea,t){
  const P=sea.ppl, R=sea.roster&&sea.roster[t]; if(!P||!R)return MO_MID;
  const hurt=new Set(sea.talent.active(t).map(e=>e.idx)); let s=0,W=0;
  POS.forEach((Q,i)=>{ const p=hurt.has(i)?R[BK(i)]:R[i]; if(!p||p.mo==null)return; const w=Q.w||1; s+=w*p.mo; W+=w });
  return (W?s/W:MO_MID)+((P.chem[t]||60)-60)*0.35 }
/* the strength it's worth (elo points): both sides, every game, on engine PEOPLE_V */
function moraleEdge(sea,t,home){
  if(!pplOn()||!sea||!sea.ppl||!sea.roster)return 0;
  // in elo, from a chance: the league's own curve at a level game (wpScale: its logistic scale; dp/dd = ln10/4s)
  const k=(typeof wpScale==="function"?wpScale("balanced"):400)*4/Math.LN10;
  let e=Math.max(-1,Math.min(1,(teamMorale(sea,t)-(sea.ppl.mid||MO_MID))/MO_SPAN))*MO_WP*k;
  if(home)e+=Math.max(-1,Math.min(1,((sea.ppl.fan[t]||55)-55)/40))*FAN_WP*k;
  return e }
/* the summer: a happy, professional player grows a touch faster; a miserable one stalls (each league's aging adds it) */
function moraleDev(p){
  const fm=typeof formDev==="function"?formDev(p):0;   // engine 59.5: how he played this season (97_form)
  if(!PEOPLE_ON||!p||p.moC==null)return fm;
  const t=traitsOf(p);
  return fm+Math.max(-0.8,Math.min(0.8,(p.moC-60)/40*0.5+(t.pr-10)/10*0.3+(p.mentor?0.4:0))) }

/* after every game (Season._resolve): queued, and read at the step's end */
function pplNote(sea,r){
  if(!sea.ppl||!r||!r.home)return;
  const sh=r.shift||0, ew=r.winner?(sea.elo[r.winner]-sh):0, el=r.loser?(sea.elo[r.loser]+sh):0;
  peopleMet(sea,r);
  sea.ppl.q.push({h:r.home,a:r.away,w:r.winner||null,d:!!r.draw,m:r.margin||0,cup:!!r.cup,po:sea.phase!=="week",up:!!(r.winner&&ew<el-60)});
  // two stars meeting: your best player against theirs, game by game (a rivalry between players)
  const my=sea.userTeam; if(!my||(r.home!==my&&r.away!==my))return;
  const opp=r.home===my?r.away:r.home, a=starOf(sea,my), b=starOf(sea,opp); if(!a||!b)return;
  const k=a.n+"|"+b.n, D=sea.ppl.duel[k]=sea.ppl.duel[k]||{a:a.n,b:b.n,tb:opp,pa:a.p,pb:b.p,g:0,w:0,l:0,xa:0,xb:0};
  D.g++; if(r.winner===my)D.w++; else if(r.winner)D.l++; D.tb=opp;
  const pr=(p)=>p.last&&p.last.week===sea.step&&typeof statProd==="function"?statProd(p.last.pos,Object.assign({g:1},p.last.line)):0;
  D.xa+=pr(a); D.xb+=pr(b) }
function starOf(sea,t){ const R=sea.roster[t]; if(!R)return null; const hurt=new Set(sea.talent.active(t).map(e=>e.idx));
  let best=null; R.slice(0,POS.length).forEach((p,i)=>{ if(p&&!hurt.has(i)&&(!best||p.r>best.r))best=p }); return best }

/* the end of a step: every club that played */
function pplStep(sea,phase,at){
  if(at===undefined)at=sea.step;
  const P=sea.ppl; if(!P||!sea.roster){ if(P)P.q=[]; return }
  const by={}; P.q.forEach(g=>{ [g.h,g.a].forEach(t=>{ (by[t]=by[t]||[]).push(g) }) }); P.q=[];
  const f=P.f, RN=n=>n+(P.G>50?2:P.G>20?1:0);
  Object.keys(by).forEach(t=>{
    const R=sea.roster[t]; if(!R)return;
    const hurt=new Set(sea.talent.active(t).map(e=>e.idx)), run=P.run[t];
    by[t].forEach(g=>{
      const won=g.w===t, lost=!!g.w&&!won, big=(g.po?1.5:1)*(g.up?1.4:1);
      if(!g.cup||g.po){ if(g.d){ run.n=0; run.won=null } else if(run.won===won)run.n++; else { run.won=won; run.n=1 } }
      // the fans: results, a big night bigger, and back toward the middle
      const fan=P.fan[t]; P.fan[t]=Math.max(5,Math.min(98,fan+(won?2.4:lost?-2.4:0)*big*f+(55-fan)*0.035*f));
      P.chem[t]=Math.max(20,Math.min(95,P.chem[t]+(won?0.5:lost?-0.5:0)*f+(60-P.chem[t])*0.03*f));
      /* round 147. Instinct, 10 December 2026: "the player rarely hears the story: morale moves and nobody says
         why". Every reviewer put the living dressing room first, and the engine already knows the answer, it just
         never said it. So each man's move is recorded with the terms that caused it, for the user's club only.
         DELIBERATELY numerically inert: every statement that touches `d` below is byte for byte what it was, and
         the W lines recompute the same expressions separately. Morale values do not move by a thousandth, which
         is a property the goldens can check: this build adds words and nothing else. */
      /* keyed by club, and recorded for EVERY user-coached club (u.coach[t].you), not just sea.userTeam, which
         is Object.keys(users)[0] (20_engine.js:633). In a shared seat the second coach's team card would
         otherwise have shown the FIRST coach's dressing room. */
      const WHY=((typeof U!=="undefined"&&U&&U.coach&&U.coach[t]&&U.coach[t].you)||t===sea.userTeam)?[]:null;
      R.forEach((p,i)=>{ if(!p)return; const T=traitsOf(p), tf=1.3-(T.te-1)/19*0.6, st=startsAt(i)?p:R[i-POS.length];
        let d=(won?2:lost?-2:0)*big*tf;
        const W=WHY?{res:(won?2:lost?-2:0)*big*tf,play:0,form:0,deal:0,run:0}:null;
        const active=startsAt(i)?!hurt.has(i):hurt.has(i-POS.length);
        if(startsAt(i))d+=active?0.6:-0.3;
        else if(active)d+=0.8;
        else if(st&&wantsToStart(p,st))d-=0.3+T.am/20;
        else d-=0.05;
        if(W){ if(startsAt(i))W.play=active?0.6:-0.3;
          else if(active)W.play=0.8;
          else if(st&&wantsToStart(p,st))W.play=-(0.3+T.am/20);
          else W.play=-0.05;
          W.sat=!startsAt(i)&&!active; W.played=active; W.start=startsAt(i) }
        const fm=typeof formOf==="function"&&p.st2?formOf(p,p.p||POS[i%POS.length].p):null; if(fm==="hot")d+=0.8; else if(fm==="cold")d-=0.6;
        if(!pplCollege()&&p.k&&p.k.yrs<=1&&T.am>=13&&T.lo<=9)d-=0.5;
        if(lost&&run.n>=RN(3)&&T.te<=7)d-=0.8;
        if(W){ if(fm==="hot")W.form=0.8; else if(fm==="cold")W.form=-0.6;
          if(!pplCollege()&&p.k&&p.k.yrs<=1&&T.am>=13&&T.lo<=9)W.deal=-0.5;
          if(lost&&run.n>=RN(3)&&T.te<=7)W.run=-0.8;
          WHY.push({n:p.n,d:d,w:W}) }
        p.mo=Math.max(3,Math.min(97,p.mo+d*f+(moBase(p)-p.mo)*0.07*f)) });
      if(WHY&&WHY.length){ P.why=P.why||{}; P.why[t]={s:at,won:won,lost:lost,men:WHY.sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,6)} } });
    // a leader steps up: a losing run, and a man the room listens to calls them together (once a run)
    if(run.won===false&&run.n===RN(3)&&!g0(by[t]).po){ const L=R.filter(p=>p&&traitsOf(p).le>=15&&p.mo>=45).sort((a,b)=>traitsOf(b).le-traitsOf(a).le)[0];
      if(L){ P.chem[t]=Math.min(95,P.chem[t]+5); R.forEach(p=>{ if(p)p.mo=Math.min(97,p.mo+2) });
        if(t===sea.userTeam)P.news.push({s:at,k:"lead",n:L.n,cap:P.cap[t]===L.n}) } }
  });
  // what the coaches did since the last step: a starter now on the bench (by choice: an injured man keeps his slot)
  NAMES.forEach(t=>{ const R=sea.roster[t]; if(!R)return; const was=P.roles[t]||[], now=R.slice(0,POS.length).map(p=>p?p.n:null);
    was.forEach((n,i)=>{ if(!n||now.indexOf(n)>=0)return; const j=R.findIndex(p=>p&&p.n===n); if(j<0||startsAt(j))return;   // gone, or still starting
      const p=R[j], T=traitsOf(p), took=R[j-POS.length], kid=took&&ageOf(took)+4<=ageOf(p);
      p.mo=Math.max(3,p.mo-(10+T.am*0.4)*(1.3-(T.te-1)/19*0.6)*(kid?1.4:1)); p.bench=sea.step;
      if(took){ took.mo=Math.min(97,took.mo+5) }
      if(t===sea.userTeam)P.news.push({s:at,k:"bench",n:p.n,by:took?took.n:null,kid:!!kid}) });
    P.roles[t]=now });
  // promises: kept when he's starting, broken when the time runs out
  const my=sea.userTeam;
  Object.keys(P.prom).forEach(n=>{ const pr=P.prom[n], R=sea.roster[pr.t]||[], i=R.findIndex(p=>p&&p.n===n);
    if(i<0){ delete P.prom[n]; return }
    const p=R[i];
    if(i<POS.length){ p.mo=Math.min(97,p.mo+8); p.tr=Math.min(3,(p.tr||0)+1); delete P.prom[n]; if(pr.t===my)P.news.push({s:at,k:"kept",n:n}) }
    else if(sea.step>=pr.by){ p.mo=Math.max(3,p.mo-16); p.tr=Math.max(-3,(p.tr||0)-2); P.chem[pr.t]=Math.max(20,P.chem[pr.t]-3); delete P.prom[n];
      if(pr.t===my)P.news.push({s:at,k:"broke",n:n}) } });
  if(my&&!(sea.humans&&sea.humans.length>1)&&by[my])talkNext(sea,by[my],phase);
  pplMid(sea);
}
/* the league's own middle: a club's morale counts against it, so the edge is about being happier than the rest */
function pplMid(sea){ let s=0,n=0; NAMES.forEach(t=>{ if(sea.roster[t]){ s+=teamMorale(sea,t); n++ } }); sea.ppl.mid=n?s/n:MO_MID }
function g0(L){ return L[L.length-1]||{} }
/* a starter by his slot, or a sport's second man at a spot that starts two (football's line and corners, core asks the sport) */
function startsAt(i){ return i<POS.length||(typeof sportStarts==="function"&&sportStarts(i)) }
function wantsToStart(p,st){ const T=traitsOf(p); return p.r>=st.r-3||(T.am>=14&&p.r>=st.r-6) }

/* ---- conversations: one at a time, at most one a TALK_GAP ---- */
const TALK_KINDS={
  press:  {h:"The press want you"},
  trade:  {h:"wants out"},
  bench:  {h:"isn't taking the bench well"},
  minutes:{h:"wants more minutes"},
  rift:   {h:"A rift in the room"},
  contract:{h:"wants to talk contract"},
  mentor: {h:"wants a mentor"},
  role:   {h:"wants a bigger role"},
  captain:{h:"A leader in the room"}
};
/* Round 150 build 2, engine 50: THE NIGHT BEFORE THE ONE THAT ENDS IT.
   Both testers asked for this and neither got it: "No Game 7 dressing room, no senior
   night, no veteran's last game", and Muse's Winnipeg, whose Game 6 elimination "looked
   exactly like a November game". The result card already says where a series stands AFTER
   a game. Nothing ever said what the next one is.
   The night before Game 7 IS the night after Game 6, and talkNext already runs after
   games, so this needs no new hook: after a play-off game, if one more defeat ends your
   season, the room gets the moment and you pick one line. No stat bonus beyond what any
   team talk does; the point, in the testers' words, is that the night gets a face. The
   face is the captain YOU named if he is still here (P.cap), else your senior veteran,
   which is what makes it yours rather than a generic card.
   The win target is not hardcoded: each built page carries only its own league's code, so
   ROUND_WIN is there in baseball, where rounds are best-of-3, 5 and 7, and absent in
   basketball and hockey, which are first to 4. */
function decV50(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=50 }
function serNeed(r){ try{ if(typeof ROUND_WIN!=="undefined"&&ROUND_WIN&&ROUND_WIN[r]!=null)return ROUND_WIN[r] }catch(e){} return 4 }
/* The game this is handed is a SUMMARY the morale queue builds, {h,a,w,d,m,cup,po,up}
   (93_morale line 101), not the game object the postseason keeps in series.games. The
   first version looked the series up by g.series and by identity in x.games, and it could
   never match: it fired 0 times in a career that reached the conference finals. So find
   the series by the two clubs instead, and do not trust x.w to name a club on 0 wins,
   because it only gains a key when a club first wins. */
function inSeries(x,t){ return x&&(x.hi===t||x.lo===t||(x.w&&x.w[t]!=null)) }
function deciderOf(sea,g,my,opp){
  try{ if(!decV50()||!g||!g.po||!opp||!sea.series)return null;
    let X=null, rk=null;
    Object.keys(sea.series).forEach(r=>{ (sea.series[r]||[]).forEach(x=>{
      if(X||!x||x.winner)return;
      if(inSeries(x,my)&&inSeries(x,opp)){ X=x; rk=r } }) });
    if(!X)return null;
    const need=serNeed(rk), yw=(X.w&&X.w[my])||0, ow=(X.w&&X.w[opp])||0;
    if(ow!==need-1)return null;                      /* one more defeat and it is over */
    return {need:need,yw:yw,ow:ow,both:yw===need-1,round:rk} }catch(e){ return null } }
function decFace(P,R,my){
  try{ const cap=P.cap&&P.cap[my]&&R.find(p=>p&&p.n===P.cap[my]);
    if(cap)return {p:cap,cap:true};
    const starters=R.slice(0,POS.length).filter(Boolean);
    const vet=starters.filter(isVet).sort((a,b)=>(traitsOf(b).le-traitsOf(a).le)||b.r-a.r)[0];
    const any=vet||starters.sort((a,b)=>(traitsOf(b).le-traitsOf(a).le)||b.r-a.r)[0];
    return any?{p:any,cap:false}:null }catch(e){ return null } }
function talkGate(sea,k,n,pct){ return (strHash(sea.year+"|"+sea.step+"|"+k+"|"+(n||""))%100)<pct }
function talkNext(sea,games,phase){
  const P=sea.ppl, my=sea.userTeam, R=sea.roster[my]; if(!R||P.pend&&!P.pend.done)return;
  if(sea.step-P.last<P.gap)return;
  const reg=phase==="week", run=P.run[my], RN=n=>n+(P.G>50?2:P.G>20?1:0), g=g0(games), won=g.w===my, lost=!!g.w&&!won;
  const once=(k,n)=>!P.asked[k+"|"+(n||"")], mk=(k,o)=>{ P.asked[k+"|"+(o.n||"")]=1; P.last=sea.step; P.n++; P.pend=Object.assign({id:sea.step,y:sea.year,k:k,done:null},o) };
  const opp=g.h===my?g.a:g.h, riv=LEAGUE.rivals&&LEAGUE.rivals.name?!!LEAGUE.rivals.name(my,opp):false;
  /* Round 149 build 3, engine 49: THE PRESS ASKS ABOUT THE RIVALRY YOU EARNED.
     The press already chased rivalries, but only the ones the league wrote into LEAGUE.rivals, so a club that
     had beaten you four times running was never a question. The ledger knows better. Only after a defeat,
     because the night you break the streak is the result card's banner and does not need a microphone too,
     and on its own gate at a higher chance than the scripted derby, which comes round every season anyway. */
  const ownRec=rivV49()&&lost?rivBefore(my,opp,null):null, owned=rivOwned(ownRec);
  // the press: after a play-off game, a run of three (or six), a rivalry, sometimes an upset. The players' own questions
  // come first in the season; in the play-offs the press does
  const streak=run.n===RN(3)||run.n===RN(6);
  const press=g.w&&(g.po||streak&&!g.cup||riv&&talkGate(sea,"pressr",opp,25)||owned&&talkGate(sea,"pressn",opp,60)||g.up&&talkGate(sea,"pressu",opp,pcOn()?60:20)||pcOn()&&reg&&!g.cup&&talkGate(sea,"pressv",opp,LEAGUE.daily?14:40));
  const doPress=()=>{ mk("press",{won:won,lost:lost,opp:opp,po:!!g.po,up:!!g.up,run:streak?run.n:0,riv:riv,m:g.m,owned:owned,ol:owned&&ownRec?ownRec.l:0,on:owned&&ownRec?ownRec.n:0,big:pcOn()&&(g.m||0)>=(SPORT.id==="football"?21:SPORT.id==="basketball"?18:SPORT.id==="baseball"?6:3),close:pcOn()&&(g.m||0)<=(SPORT.id==="football"?3:SPORT.id==="basketball"?4:1)}); if(pcOn())pcAsk(sea,P.pend) };
  /* the night before the one that ends it comes before any microphone */
  const dec=deciderOf(sea,g,my,opp);
  if(dec){ const dk="decider|"+sea.year+"|"+dec.round;
    if(!P.asked[dk]){ const F=decFace(P,R,my);
      if(F){ P.asked[dk]=1;
        mk("decider",{n:F.p.n,opp:opp,yw:dec.yw,ow:dec.ow,both:dec.both,cap:F.cap});
        return } } }
  if(press&&!reg){ if((P.ppress||0)<(pcOn()?4:2)){ P.ppress=(P.ppress||0)+1; doPress() } return }   // two in a play-off run at most
  if(!reg)return;
  const hurt=new Set(sea.talent.active(my).map(e=>e.idx)), live=R.map((p,i)=>({p:p,i:i})).filter(x=>x.p&&!hurt.has(x.i));
  // a trade request (college: thinking about the portal): miserable, and not the kind to stay out of loyalty
  const tr=live.filter(x=>x.p.mo<25&&(traitsOf(x.p).am>=12||traitsOf(x.p).lo<=8)&&once("trade",x.p.n)).sort((a,b)=>b.p.r-a.p.r)[0];
  if(tr){ mk("trade",{n:tr.p.n}); return }
  // a veteran you benched
  const bn=live.filter(x=>!startsAt(x.i)&&x.p.bench!=null&&sea.step-x.p.bench<=P.gap+1&&x.p.mo<50&&isVet(x.p)&&once("bench",x.p.n))[0];
  if(bn){ mk("bench",{n:bn.p.n,st:R[bn.i-POS.length]?R[bn.i-POS.length].n:null}); return }
  // a backup who thinks he should be starting
  const mn=live.filter(x=>!startsAt(x.i)&&R[x.i-POS.length]&&wantsToStart(x.p,R[x.i-POS.length])&&x.p.mo<46&&once("minutes",x.p.n)).sort((a,b)=>a.p.mo-b.p.mo)[0];
  if(mn&&talkGate(sea,"minutes",mn.p.n,70)){ mk("minutes",{n:mn.p.n,st:R[mn.i-POS.length].n,slot:mn.i-POS.length}); return }
  // a starter who wants more of the team run through him: driven, unhappy, and the club losing more than it wins
  const W=sea.rec&&sea.rec[my], losing=W&&W[1]>W[0];
  const rl=live.filter(x=>x.i<POS.length&&x.p.mo<48&&traitsOf(x.p).am>=13&&once("role",x.p.n)).sort((a,b)=>a.p.mo-b.p.mo)[0];
  if(rl&&(losing||rl.p.mo<40)&&talkGate(sea,"role",rl.p.n,60)){ mk("role",{n:rl.p.n}); return }
  // a rift after a losing run: the loudest man and the shortest fuse
  if(lost&&run.n>=RN(3)&&P.chem[my]<58&&once("rift","")){ const S1=R.filter(Boolean).sort((a,b)=>(b.r+traitsOf(b).am)-(a.r+traitsOf(a).am))[0];
    const S2=R.filter(p=>p&&p!==S1).sort((a,b)=>traitsOf(a).te-traitsOf(b).te)[0];
    if(S1&&S2){ mk("rift",{n:S1.n,n2:S2.n}); return } }
  // the press in the season: a few, so the room is heard (2 in the NFL, 3 in the NBA and the NHL, 5 in baseball)
  if(press&&(P.press||0)<(pcOn()?Math.max(5,Math.round(P.G/14)):Math.max(2,Math.round(P.G/30)))){ P.press=(P.press||0)+1; doPress(); return }
  // contract talk: a leading player in his last year, happy enough to want to stay
  if(!pplCollege()){ const top=R.slice(0,POS.length).filter(Boolean).sort((a,b)=>b.r-a.r).slice(0,3);
    const ct=top.filter(p=>p.k&&p.k.yrs<=1&&p.mo>=55&&traitsOf(p).am>=11&&once("contract",p.n))[0];
    if(ct&&talkGate(sea,"contract",ct.n,40)){ mk("contract",{n:ct.n}); return } }
  // a rookie who wants a veteran's guidance
  const rk=live.filter(x=>isYoung(x.p)&&(x.p.pot||0)-x.p.r>=8&&x.p.mo>=40&&once("mentor",x.p.n)).sort((a,b)=>b.p.pot-a.p.pot)[0];
  const vet=R.filter(p=>p&&isVet(p)).sort((a,b)=>traitsOf(b).le-traitsOf(a).le)[0];
  if(rk&&vet&&(P.mentors||0)<2&&talkGate(sea,"mentor",rk.p.n,25)){ P.mentors=(P.mentors||0)+1; mk("mentor",{n:rk.p.n,n2:vet.n}); return }
  // a captain: a room with nobody leading it, and a man it listens to
  /* round 136 (engine 44; both testers): a captain from the starters only */
  if(!P.cap[my]&&once("captain","")){ const L=(eng44()?R.slice(0,POS.length):R).filter(p=>p&&traitsOf(p).le>=14&&p.mo>=55).sort((a,b)=>traitsOf(b).le-traitsOf(a).le||b.r-a.r)[0];
    if(L&&talkGate(sea,"captain",L.n,45)){ mk("captain",{n:L.n}); return } }
  /* engine 60.95: and with nothing else to settle, the day before one that people will be watching (core 93_press) */
  if(pcOn()){ const pr=pcPre(sea); if(pr){ mk("press",pr); pcAsk(sea,P.pend) } }
}
/* the answers each kind offers; def is your assistant's (it changes nothing) */
function talkOpts(T){
  const O={
    press:T.won?[["praise","Praise the players"],["challenge","Demand more"],["deflect","Keep it short"]]
                :[["protect","Take the blame"],["challenge","Call them out"],["deflect","Keep it short"]],
    trade:[["promise","Promise him a bigger role"],["refuse","He's going nowhere"],["listen","Say you'll listen to offers"]],
    bench:[["explain","Explain the decision"],["challenge","Tell him to win it back"],["mentor","Ask him to lead from the bench"]],
    minutes:[["start","Start him next game"],["earn","Tell him to earn it"],["promise","Promise him his chance"]],
    rift:[["star","Back your star"],["meeting","Clear the air as a team"],["captain","Leave it to the senior players"]],
    contract:[["promise","Promise talks in the "+(typeof OFFW==="function"?OFFW():"summer")],["focus","Ask him to focus on the season"]],
    mentor:[["pair","Pair him with a veteran"],["staff","Extra sessions with the staff"]],
    captain:[["name","Name him captain"],["wait","Not yet"]],
    role:[["feature","Run more through him"],["buyin","Tell him to buy in"]],
    decider:[["believe","Tell them you believe"],["calm","Keep it simple"],["everything","Ask for everything"]]
  };
  return O[T.k]||[] }
const TALK_DEF={decider:"calm",role:"assist",press:"deflect",trade:"assist",bench:"assist",minutes:"assist",rift:"captain",contract:"assist",mentor:"assist",captain:"wait"};
function talkFind(sea,n){ const R=sea.roster[sea.userTeam]||[]; return R.find(p=>p&&p.n===n)||null }
/* apply an answer: what changes, and a line saying how it landed. Deterministic from the men and the moment. */
function applyTalk(sea,T,a){
  const P=sea.ppl, my=sea.userTeam, R=sea.roster[my]||[], p=T.n?talkFind(sea,T.n):null, q=T.n2?talkFind(sea,T.n2):null;
  const t=p?traitsOf(p):null, add=(x,v)=>{ if(x)x.mo=Math.max(3,Math.min(97,x.mo+v)) }, all=v=>R.forEach(x=>add(x,v)),
    chem=v=>{ P.chem[my]=Math.max(20,Math.min(95,P.chem[my]+v)) }, fan=v=>{ P.fan[my]=Math.max(5,Math.min(98,P.fan[my]+v)) },
    trust=(x,v)=>{ if(x)x.tr=Math.max(-3,Math.min(3,(x.tr||0)+v)) };
  let out="", tone="";
  const assist=a==="assist";
  /* he was traded away with the question still open: nothing to answer. It threw, and the season could not go on (27 December 2026) */
  if(!p&&!assist&&(/^(trade|bench|minutes|contract|mentor|role|captain)$/.test(T.k)||T.k==="rift"&&a==="star")){ T.done=a; P.said={id:T.id,st:sea.step,k:T.k,n:T.n,a:a,l:`${T.n} is at another club now, so there is nothing left to settle.`,tone:""}; return P.said.l }
  if(T.k==="press"&&T.qs){ if(/^pc:/.test(a)){ const z=pcApply(sea,T,a); out=z.l; tone=z.t } else { out="An assistant took the questions. Nobody wrote much down."; tone="" } }
  else if(T.k==="press"){
    const starters=R.slice(0,POS.length).filter(Boolean), avg=k=>starters.reduce((s,x)=>s+traitsOf(x)[k],0)/Math.max(1,starters.length);
    if(a==="praise"){ starters.forEach(x=>add(x,2+(traitsOf(x).am>=13?1:0))); fan(T.won?2:-2); out=T.won?"The players liked hearing it. So did the fans.":"Praise after that? The fans didn't buy it."; tone=T.won?"ok":"no" }
    else if(a==="protect"){ all(3); chem(2); fan(-1); out="You took it on yourself. The room noticed; a few fans wanted someone else's head."; tone="ok" }
    else if(a==="challenge"){ starters.forEach(x=>{ const y=traitsOf(x); add(x,y.pr>=12?2:y.te<=7?-4:-1) }); chem(-1); fan(T.lost?3:1);
      out=avg("pr")>=11?"Your professionals took it as it was meant. The fans loved it.":"It stung. Not everyone in there took it as a challenge."; tone=avg("pr")>=11?"ok":"no" }
    else { out="Nothing to see. The story moves on."; tone="" }
  }else if(assist){ out="Your assistant had a quiet word. Nothing changes, for better or worse."; tone="" }
  else if(T.k==="decider"){
    const sN=R.slice(0,POS.length).filter(Boolean), le=p?traitsOf(p).le:10;
    if(a==="believe"){ all(le>=13?5:3); chem(le>=13?4:2); if(p)trust(p,1);
      out=le>=13?`${T.n} said his piece after you. They go out believing it.`
        :`They heard it. ${T.n} nodded along, and the room is steadier for it.`; tone="ok" }
    else if(a==="calm"){ sN.forEach(x=>add(x,traitsOf(x).te>=12?4:2)); chem(3);
      out=`No speeches. ${T.n} liked that; the nervous ones in there needed it.`; tone="ok" }
    else { sN.forEach(x=>{ const y=traitsOf(x); add(x,y.pr>=13?4:y.te<=7?-5:0) }); chem(-1); fan(2);
      out=sN.filter(x=>traitsOf(x).te<=7).length>=2
        ? `You asked for everything. ${T.n} is with you; one or two in there went quiet.`
        : `You asked for everything, and ${T.n} made sure they heard it.`; tone="" }
  }
  else if(T.k==="trade"){
    if(a==="promise"){ add(p,12); P.prom[p.n]={t:my,by:sea.step+P.gap*2}; out=`${p.n} will hold you to it. If he isn't starting soon, it gets worse.`; tone="ok" }
    else if(a==="refuse"){ if(t.te>=12){ add(p,-2); out=`${p.n} took it like a pro. He isn't happy, but he'll play.`; tone="" } else { add(p,-10); chem(-4); trust(p,-1); out=`${p.n} took it badly, and the room heard about it.`; tone="no" } }
    else { add(p,8); chem(-3); fan(-2); out=`${p.n} is calmer. His teammates have noticed he's halfway out the door.`; tone="" }
  }else if(T.k==="bench"){
    if(a==="explain"){ const v=t.lo>=12?7:t.lo<=7?1:4; add(p,v); if(v>=4)trust(p,1); out=v>=4?`${p.n} didn't like it, but he respects you for saying it to his face.`:`${p.n} heard you out. He doesn't agree.`; tone=v>=4?"ok":"" }
    else if(a==="challenge"){ if(t.te>=12||t.pr>=14){ add(p,5); out=`${p.n} is going to make you pick him again. Good.`; tone="ok" } else { add(p,-6); chem(-3); out=`${p.n} heard it as a slight. It's in the room now.`; tone="no" } }
    else { if(t.le>=13){ add(p,4); chem(5); out=`${p.n} is leading the young ones. The room is better for it.`; tone="ok" } else { add(p,-4); out=`${p.n} doesn't see himself as a coach yet. He wants to play.`; tone="no" } }
  }else if(T.k==="minutes"){
    if(a==="start"){ add(p,8); trust(p,1); out=`${p.n} starts next game. ${T.st?T.st+" knows what that means for him.":""}`; tone="ok" }
    else if(a==="earn"){ if(t.pr>=12){ add(p,4); out=`${p.n} went straight back to work. He'll push hard for the spot.`; tone="ok" } else { add(p,-7); trust(p,-1); out=`${p.n} heard "no", and he's sulking.`; tone="no" } }
    else { add(p,7); P.prom[p.n]={t:my,by:sea.step+P.gap*2}; out=`${p.n} is waiting on that chance now. Don't make him wait too long.`; tone="" }
  }else if(T.k==="rift"){
    if(a==="star"){ add(p,6); add(q,-10); chem(-3); out=`${p.n} has your backing. ${q?q.n:"The other side"} feels hung out to dry.`; tone="no" }
    else if(a==="meeting"){ const L=R.some(x=>x&&traitsOf(x).le>=14); chem(L?7:2); all(L?2:-1); out=L?"It got loud, then it got better. The senior players carried it.":"It didn't clear the air much. Nobody in there leads the room."; tone=L?"ok":"" }
    else { out="You let the senior players sort it out."; tone="" }
  }else if(T.k==="contract"){
    if(a==="promise"){
      /* Round 149 build 2, engine 49: YOUR WORD IS YOUR REPUTATION.
         The receipts recorded kept and broke all night and nothing ever read them. Now the record decides what
         a promise is worth. A man who has watched you break your word takes less from the same sentence and
         gives you no trust for it; a man who has seen you keep it takes more. Same words, different value,
         which is the point: the promise stops being free. Confined to your own club and run through the
         existing add and trust channels, so no league-wide calibration target can move. */
      const rep=rivV49()?repOf(my):null, doubt=!!(rep&&rep.broke), good=!!(rep&&rep.kept&&!rep.broke);
      add(p, doubt?3:good?8:6); trust(p, doubt?0:1);
      P.asked["promised|"+p.n]=1; prMake(sea,my,R.indexOf(p),p,"contract");
      out=`${p.n} is happy to wait for the ${typeof OFFW==="function"?OFFW():"summer"}. He'll remember if the call never comes.`
        +(doubt?` So does the room: ${rep.broke===1?"you made this promise once before and broke it":`you have broken this promise ${rep.broke} times`}.`
         :good?` Your word has been good before, and he knows it.`:``);
      tone="ok" }
    else { if(t.pr>=12){ add(p,1); out=`${p.n} understands. The season first.`; tone="" } else { add(p,-5); out=`${p.n} took that as a no.`; tone="no" } }
  }else if(T.k==="mentor"){
    if(a==="pair"){ add(p,6); p.mentor=1; if(q){ const v=traitsOf(q); add(q,v.le>=12?3:v.am>=14?-3:0) } out=`${p.n} is with ${q?q.n:"a veteran"} now.${q&&traitsOf(q).am>=14&&traitsOf(q).le<12?" The veteran would rather be worrying about his own game.":""}`; tone="ok" }
    else { add(p,3); out=`${p.n} gets the extra sessions. It's not quite what he asked for.`; tone="" }
  }else if(T.k==="role"){
    if(a==="feature"){ add(p,8); R.forEach(x=>{ if(x&&x!==p&&traitsOf(x).am>=13)add(x,-2) }); chem(-1); out=`${p.n} has the ball more. A couple of other ambitious men have noticed.`; tone="ok" }
    else { if(t.pr>=12||t.lo>=14){ add(p,3); chem(1); out=`${p.n} bought in. The team comes first, he says, and seems to mean it.`; tone="ok" } else { add(p,-6); trust(p,-1); out=`${p.n} heard it as a lecture.`; tone="no" } }
  }else if(T.k==="captain"){
    if(a==="name"){ const prev=P.cap[my]?talkFind(sea,P.cap[my]):null; if(prev&&prev!==p)add(prev,-8); P.cap[my]=p.n; add(p,6); chem(4+Math.max(0,t.le-14)); out=`${p.n} is your captain.`; tone="ok" }
    else { out=`${p.n} keeps leading without the armband.`; tone="" }
  }
  T.done=a; P.said={id:T.id,st:sea.step,k:T.k,n:T.n,a:a,l:out,tone:tone};
  return out }
/* your club's next game starts: a question still open is answered (yours from the log, else your assistant's) */
function pplResolve(sea){
  pcOpen(sea);
  const P=sea.ppl; if(!P||!P.pend||P.pend.done)return;
  const T=P.pend, a=(sea.talkLog&&sea.talkLog[T.y+":"+T.id])||(T.qs?"assist":TALK_DEF[T.k])||"assist";
  applyTalk(sea,T,a) }
/* yours, at the click */
function answerTalk(a){
  const T=SEA&&SEA.ppl&&SEA.ppl.pend; if(!T||T.done)return;
  if(T.qs?!(a==="assist"||/^pc:[a-z]+[0-2](,[a-z]+[0-2])*$/.test(a)):!talkOpts(T).some(o=>o[0]===a))return;
  if(typeof memTalk==="function")memTalk(T,a);
  S.talks=S.talks||{}; S.talks[T.y+":"+T.id]=a; SEA.talkLog=S.talks;
  /* ROUND 151, tier 1 thread 4: THE NIGHT IS RECORDED.
     The triage asks for the biggest night to be "recorded on the season card and in the
     Dynasty page", and round 150 built the room but not the record: `S.talks` keeps only
     "year:id" -> answer, with no trace of WHICH kind of night it was, so nothing
     downstream could report it and `95_card.js` had no mention of a talk at all. The
     choice was applied and then invisible.
     Kept additively, so a career that predates this simply has no night for its past
     seasons. Only the decider is kept: it is the one the triage names, and a card that
     listed every team talk would say nothing. */
  try{ if(T.k==="decider"){
    const lab=(talkOpts(T).find(o=>o[0]===a)||[])[1]||"";
    S.nights=S.nights||{};
    S.nights[T.y]={a:a,lab:lab,n:T.n||"",opp:T.opp||"",yw:T.yw,ow:T.ow};
  } }catch(e){}
  if(T.k==="minutes"&&a==="start"&&T.slot!=null){ const R=SEA.roster[S.myTeam]; if(R&&R[BK(T.slot)]&&R[BK(T.slot)].n===T.n&&typeof promote==="function"){ applyTalk(SEA,T,a); promote(T.slot); return } }
  applyTalk(SEA,T,a); save(); render() }

/* ---- on screen ---- */
function talkWho(n){ const R=SEA.roster[S.myTeam]||[], i=R.findIndex(p=>p&&p.n===n); return i<0?null:{p:R[i],i:i,pos:R[i].p||POS[i%POS.length].p} }
function traitLine(p){ const w=traitWords(p); return w.length?w.join(", "):"nothing out of the ordinary" }
/* what's being asked, in words: the man, his situation, his character (the evidence; never the answer) */
function talkText(T){
  const A=T.n?talkWho(T.n):null, B=T.n2?talkWho(T.n2):null, p=A&&A.p, nm=x=>plSafe(S.myTeam,x||"");
  const who=A?`${nm(T.n)} (${esc(A.pos)}, ${p.r})`:"", ch=p?` He's ${esc(traitLine(p))}.`:"", college=pplCollege();
  /* round 146: a pending conversation names a man, and he can LEAVE before it is answered: a trade empties his
     roster slot, talkWho then returns null, and the branches below read moWord(p.mo), p.c and ageOf(p) on it.
     The team screen died on "Cannot read properties of null (reading 'mo')" through talkHTML, teamPanel and
     render, from tdDo: make a trade and the screen is gone. `ch` was already guarded and these were not.
     A conversation about a man who is no longer at the club is stale, so draw nothing: talkHTML renders
     nothing when h is empty. Guarding is safe by construction, because p is null exactly when A is null (the
     roster scan skips empty slots), so every path this touches is a path that crashed. "press" is excluded
     because it is about the team and does not read the man. */
  if(T.n&&!p&&T.k!=="press")return {h:"",b:""};
  const res=T.won?"win":T.lost?(LEAGUE.draws?"defeat":"loss"):"draw";
  switch(T.k){
    case "press": return {h:T.owned?`The press, after ${esc(T.opp)} again`:T.po?"The press, after a play-off game":T.up?(T.won?"The press want the upset story":ENGINE_V>=59.5&&SEA&&SEA.rec&&SEA.rec[S.myTeam]&&SEA.rec[S.myTeam].reduce((q,v)=>q+(+v||0),0)<5?"The press want to know what went wrong":"The press smell a crisis"):T.run?`The press, after ${T.run} straight ${T.won?"wins":"defeats"}`:`The press, after the ${esc(T.opp)} game`,
      b:T.owned?`Microphones after the ${res} against ${esc(T.opp)}, who have now taken ${T.ol} of your ${T.on} meetings. Everyone in the room knows the number. What you say reaches them and the stands.`
        :`Microphones after the ${res} against ${esc(T.opp)}. What you say reaches the dressing room and the stands.`};
    case "decider": return {
      h:T.both?`The night before the last one`:`Lose and the season is over`,
      b:(T.both?`It is level at ${T.yw}&ndash;${T.ow} against ${esc(T.opp)} and the next one is the last one.`
         :`${esc(T.opp)} lead the series ${T.ow}&ndash;${T.yw}. One more defeat and the season is over.`)
        +` ${who}${T.cap?", the captain you named,":", your senior man,"} is on his feet in there, and the room is waiting on you.${ch}`};
    case "trade": return {h:college?`${nm(T.n)} is thinking about transferring`:`${nm(T.n)} wants out`,
      b:`${who}, and ${moWord(p.mo)}. He wants a ${college?"fresh start somewhere else":"trade"}.${ch}`};
    case "bench": return {h:`${nm(T.n)} isn't taking the bench well`,
      b:`You started ${nm(T.st)} over him. ${who}, ${college?"a "+esc(classTag(p.c)||"senior"):ageOf(p)+" years old"}, and ${moWord(p.mo)}.${ch}`};
    case "minutes": { const st=SEA.roster[S.myTeam][T.slot];
      return {h:`${nm(T.n)} wants to start`,b:`${who} behind ${nm(T.st)}${st?` (${st.r})`:""}, and ${moWord(p.mo)}.${ch}`} }
    case "rift": return {h:`A rift: ${nm(T.n)} and ${nm(T.n2)}`,
      b:`The losing has got personal. ${nm(T.n)} is ${esc(traitLine(p))}; ${nm(T.n2)} is ${esc(B?traitLine(B.p):"unsettled")}. Chemistry: ${moWord(SEA.ppl.chem[S.myTeam])}.`};
    case "contract": return {h:`${nm(T.n)} wants to talk about a new deal`,
      b:`${who}, in the last year of his contract and ${moWord(p.mo)}.${ch}`};
    case "mentor": return {h:`${nm(T.n)} wants a mentor`,
      b:`${who}, ${college?"a freshman":ageOf(p)+" years old"}, ceiling ${p.pot}. He'd like time with ${nm(T.n2)}${B?`, who is ${esc(traitLine(B.p))}`:""}.`};
    case "role": return {h:`${nm(T.n)} wants a bigger role`,
      b:`${who}, ${moWord(p.mo)}, and he thinks the team would win more with more through him.${ch}`};
    case "captain": return {h:`Make ${nm(T.n)} captain?`,
      b:`The room listens to him. ${who}, ${moWord(p.mo)}.${ch}`};
  }
  return {h:"",b:""} }
/* one of the staff on it: each voice leans its own way (the bold answer, the kind one, the careful one), never the answer */
const TALK_STAFF={
  bears:{role:"Give him the ball! Give everyone the ball!",press:"Tell them we're coming for everyone. Then leave.",trade:"Nobody leaves the bears. NOBODY.",bench:"Tell him to win it back. Bears earn things.",
    minutes:"Start him! Chaos is a ladder.",rift:"Back the star. Stars win games.",contract:"Make him sweat. Then pay him.",mentor:"Throw him in. That's mentoring.",captain:"Armband! Now! Big ceremony!"},
  pearl:{role:"He just wants to help! Let him!",press:"Say something nice about them. They worked so hard!",trade:"Maybe he just needs someone to listen?",bench:"Tell him why. He deserves to hear it from you.",
    minutes:"He's waited so patiently. Promise him something!",rift:"Get everyone in one room. Hugs, maybe?",contract:"Tell him we love him! Talks after the season!",mentor:"Everyone needs a friend in a new place!",captain:"He'd be SO good at it."},
  capy:{role:"Some men are better for being asked to share. Others, I fear, simply resent it.",press:"I would say as little as possible. It has rarely failed anyone.",trade:"I'd want to know his character before promising anything. Promises, I find, come due.",
    bench:"It depends rather on the man, doesn't it. Some take a challenge; some take offence.",minutes:"A promise is only as good as the date it's kept by.",
    rift:"Whether a meeting helps depends, I suspect, on who's in the room to lead it.",contract:"A professional will wait. Others, in my experience, hear 'no'.",
    mentor:"Some veterans enjoy it. Others would rather mind their own game.",captain:"An armband changes a man, sometimes. Not always for the better."}
};
/* the same three leanings from a realistic staff room (S.staffReal): plain words, still never the answer */
const TALK_STAFF_REAL={
  bears:{role:"Give him more of it. Players like that want the weight.",press:"Be bold. Tell them what we're going to do.",trade:"Nobody walks out on this group. I'd tell him that.",bench:"Make him earn it back. That's how it works here.",
    minutes:"I'd start him and see what he's got.",rift:"Back your best player. The room follows him.",contract:"Let him sweat a little. Then pay him.",mentor:"Throw him in. He'll learn faster playing.",captain:"Give it to him now. Make it a statement."},
  pearl:{role:"He wants to help. I'd hear him out.",press:"The players worked hard for that. I'd give them the credit.",trade:"He might just need someone to listen to him.",bench:"He deserves to hear the reason from you.",
    minutes:"He's been patient. I'd give him something to hold on to.",rift:"Get them in one room and talk it through.",contract:"Tell him we want him. Talks after the season.",mentor:"A good veteran beside him would help.",captain:"The room already looks to him. I'd make it official."},
  capy:{role:"Some players are better for being asked to share. Some resent it.",press:"I'd say as little as possible.",trade:"I'd want to know the player before promising anything.",bench:"Depends on the man. Some take a challenge, some take offence.",
    minutes:"A promise is only as good as the date it's kept by.",rift:"A meeting helps if there's someone in the room to lead it.",contract:"A professional will wait. Others hear no.",
    mentor:"Some veterans like it. Others would rather mind their own game.",captain:"An armband changes some players. Not always for the better."}
};
function talkStaff(T){
  const order=["capy","pearl","bears"], who=order[strHash(T.y+"|"+T.id+"|"+T.k)%3], line=(staffReal()?TALK_STAFF_REAL:TALK_STAFF)[who]&&(staffReal()?TALK_STAFF_REAL:TALK_STAFF)[who][T.k];
  if(!line||typeof STAFF==="undefined"||!STAFF[who])return "";
  return `<div class="say tight"><span class="facewrap ${who}">${staffFaceOf(who)}</span><div class="saybody"><span class="sayname">${esc(staffNameOf(who))}</span><span class="saytext">${esc(staffLineOf(who,line))}</span></div></div>` }
/* the card in "Needs a decision": the question, or how your answer landed */
function talkHTML(my){
  if(!SEA||!SEA.ppl||my!==S.myTeam||isHotSeat())return "";
  const P=SEA.ppl, T=P.pend, said=P.said;
  if(T&&!T.done&&T.qs)return pcHTML(T);
  if(T&&!T.done){ const x=talkText(T); if(!x.h)return "";
    const pic=[T.n,T.n2].map(n=>{ const A=n?talkWho(n):null; return A&&A.p&&typeof faceSVG==="function"?faceSVG(A.p.n,teamColor(my),46,A.p.age||A.p.c):"" }).join("");   /* the men it is about, in pictures (Ian, 29) */
    return `<div class="attn talk">${pic?`<div class="talkpics">${pic}</div>`:""}<div class="attnmain"><div class="fname">${x.h}</div><div class="cdesc">${x.b}</div>${typeof memTalkQ==="function"?memTalkQ(T):""}</div>
      <div class="attnbtns">${talkOpts(T).map(([a,l])=>`<button class="attnbtn" data-talk="${a}">${esc(l)}</button>`).join("")}</div></div>
      <div class="fnote talknote">Play on and your assistant has a quiet word instead.</div>`+talkStaff(T) }
  if(said&&said.st===SEA.step&&T&&T.qs&&T.hd)return pcPaper(T,said);
  if(said&&said.st===SEA.step)return `<div class="note talkdone ${said.tone||""}">${esc(said.l)}</div>`;
  return "" }
/* round 147. Instinct: "morale moves and nobody says why", and every reviewer put the living dressing room
   first. The engine has always known the answer (the result, who played, who sat, form, a contract running
   down, a losing run getting to a short fuse); it simply never said it. 93_morale records those terms per man
   now, and this says them, naming the two who rose most and the two who fell most.
   No number, no bar and no gauge, though Muse asks for one three times: Ian's rule is to describe effects in
   words rather than show the engine's figures, and a reason beats a meter anyway, which is what Instinct
   actually asked for ("every morale move gets a reason line"). */
function moraleWhyHTML(my){
  try{
    const P=SEA&&SEA.ppl, Q=P&&P.why&&P.why[my]; if(!Q||!Q.men||!Q.men.length)return "";
    const sur=n=>esc(String(n||"").split(" ").slice(-1)[0]);
    /* the reason is a NUMBER-NEUTRAL noun phrase on purpose, so two men who moved for the same reason can share
       one sentence without the pronouns going wrong. The first version read "Tyler is not, he sat it out", which
       has no antecedent when nobody rose, and said it twice for two men. Read off the screen, not guessed at. */
    const why=w=>{ const b=[["play",w.play||0],["form",w.form||0],["deal",w.deal||0],["run",w.run||0]]
        .sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))[0];
      const k=b[0], v=b[1];
      if(!v)return "the result";
      if(k==="play")return v>0?(w.start?"picked to start":"minutes off the bench"):(w.sat?"left out":"behind someone now");
      if(k==="form")return v>0?"in form":"off form";
      if(k==="deal")return "a contract running down";
      return "the run of results" };
    const say=(list,good)=>{ const by={}, order=[];
      list.forEach(x=>{ const r=why(x.w); if(!by[r]){ by[r]=[]; order.push(r) } by[r].push(sur(x.n)) });
      return order.map(r=>{ const ns=by[r], many=ns.length>1,
        who=many?(ns.slice(0,-1).join(", ")+" and "+ns[ns.length-1]):ns[0];
        return who+(good?(many?" are happier: ":" is happier: "):(many?" took it badly: ":" took it badly: "))+r }) };
    const up=Q.men.filter(x=>x.d>0.4).slice(0,2), dn=Q.men.filter(x=>x.d<-0.4).slice(0,2);
    const bits=[Q.won?"The win lifted the room":Q.lost?"That defeat hurt":"The draw left the room flat"]
      .concat(say(up,true)).concat(say(dn,false));
    if(bits.length<2)return "";
    return `<div class="fnote roomwhy">${bits.join(". ")}.</div>` }catch(e){ return "" } }
/* the team card's line: the dressing room, the fans, the captain */
function roomLineHTML(my){
  if(!SEA||!SEA.ppl||!SEA.roster||!SEA.roster[my])return "";
  const P=SEA.ppl, m=teamMorale(SEA,my), f=P.fan[my], fw=f>=80?"buzzing":f>=64?"happy":f>=46?"content":f>=30?"restless":"angry";
  const tag=(v,t)=>`<span class="${v>=64?"ok":v<38?"no":""}" style="color:${v>=64?"var(--good,#7bd88f)":v<38?"var(--bad,#ff7a7a)":"inherit"}">${t}</span>`;
  return `<div class="roomline fnote" title="How your players feel (their morale, and how they get on) and how your supporters feel. A happy room plays a little better; a buzzing crowd helps a little at home.">Dressing room: ${tag(m,moWord(m))} &middot; Fans: ${tag(f,fw)}${P.cap[my]?` &middot; Captain: ${esc(P.cap[my])}`:""}</div>`+moraleWhyHTML(my) }
/* the player's page: who he is, and how he is */
function personHTML(p,team){
  if(!SEA||!SEA.ppl||!p)return "";
  const w=traitWords(p), tr=p.tr||0, cap=SEA.ppl.cap[team]===p.n;
  return `<div class="fnote" style="margin:-4px 0 10px">${cap?"<b>Captain</b> &middot; ":""}${p.mo!=null?`${esc(moWord(p.mo).replace(/^./,c=>c.toUpperCase()))}`:""}${w.length?` &middot; ${esc(w.join(", "))}`:""}${team===S.myTeam&&tr?` &middot; ${tr>0?"trusts you":"doesn't trust you"}`:""}</div>` }
/* the week's news: what happened in your room */
function peopleNews(my){
  if(!SEA||!SEA.ppl)return [];
  const out=[];
  SEA.ppl.news.filter(x=>x.s===SEA.step-1).forEach(x=>{
    if(x.k==="lead")out.push({p:70,k:"room",tone:"gold",h:`${x.n} calls a players' meeting`,b:x.cap?"The captain, doing what captains do.":"Nobody asked him to. The room listened."});
    if(x.k==="bench")out.push({p:66,k:"room",tone:"muted",h:`${x.n} to the bench`,b:x.kid?`${x.by} gets the start, and he's younger. ${x.n} has noticed.`:`${x.by||"Someone else"} starts. ${x.n} isn't pleased.`});
    if(x.k==="kept")out.push({p:62,k:"room",tone:"gold",h:`${x.n} gets his chance`,b:"You said you would. He hasn't forgotten."});
    if(x.k==="broke")out.push({p:72,k:"room",tone:"flag",h:`${x.n} is still waiting`,b:"The chance you promised hasn't come. He's stopped expecting it."});
  });
  return out }

/* ---- the staff room: characters or real names (round 111) ----
   Ian's cast (Two Bears, Pearl, the Apprehensive Capybara) or a real-sounding staff with jobs, by a setting (S.staffReal):
   realistic by default in the pro leagues, the characters in college. The same three voices and the same advice; the
   realistic staff don't bark or ask for cake. */
const STAFF_ROLES={
  football:{bears:"Assistant head coach",pearl:"Quality control coach",capy:"Senior assistant"},
  basketball:{bears:"Lead assistant",pearl:"Video coordinator",capy:"Assistant coach"},
  hockey:{bears:"Associate coach",pearl:"Video coach",capy:"Assistant coach"},
  soccer:{bears:"Assistant manager",pearl:"Performance analyst",capy:"First-team coach"},
  baseball:{bears:"Third-base coach",pearl:"Analytics coordinator",capy:"Bench coach"}
};
// round 113 (Ian: "the bears, capybara and Pearl added a lot of personality, put them back"): the characters in every
// game by default; the real-sounding staff stay a setting
function staffReal(){ try{ if(S&&S.staffReal!=null)return !!S.staffReal }catch(e){} return false }
function staffPerson(who){
  const sp=(typeof SPORT!=="undefined"&&SPORT.id)||"football", team=(typeof S!=="undefined"&&S&&S.myTeam)||"", h=strHash("staff|"+who+"|"+team+"|"+sp);
  const F=["Mike","Dave","Chris","Brian","Kevin","Paula","Tom","Matt","Dana","Ryan","Marcus","Andre","Luis","Sean","Pat","Greg","Jen","Wes","Nate","Erin","Rob","Tess","Gary","Lena"];
  const L=["Kessler","Reyes","Abbott","Doyle","Whitfield","Okafor","Brennan","Castillo","Lindqvist","Marsh","Pruitt","Haddad","Sutton","Varga","Delaney","Moreau","Tanaka","Ruiz","Fenwick","Osei"];
  return {n:F[h%F.length]+" "+L[(h>>>8)%L.length],role:(STAFF_ROLES[sp]||STAFF_ROLES.football)[who]||"Assistant"} }
function staffNameOf(who){ if(!staffReal())return STAFF[who]?STAFF[who].name:who; const x=staffPerson(who); return x.n+", "+x.role.toLowerCase() }
function staffFaceOf(who){
  if(!staffReal())return typeof STAFF_PIC!=="undefined"&&STAFF_PIC[who]?`<img class="castpic" src="${STAFF_PIC[who]}" alt="">`:staffFace(who);
  const x=staffPerson(who), ini=x.n.split(" ").map(w=>w[0]).join(""), col={bears:"#C9A173",pearl:"#E8C494",capy:"#9BA7B4"}[who]||"#9BA7B4";
  return `<svg viewBox="0 0 40 40" class="face" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="${col}"/><text x="20" y="25" text-anchor="middle" font-size="13" font-family="system-ui,sans-serif" font-weight="700" fill="#14171F">${esc(ini)}</text></svg>` }
const STAFF_WHIMSY=/\bbears?\b|mascot|woof|squirrel|treat bag|capybara|chocolate cake|cookies and cream|tail going|spin in a circle|is it dinner|can we go outside|\bBALL\b|someone's at the door/i;
const STAFF_PLAIN={bears:["Be aggressive here. Make them deal with us.","I'd go for it. Fortune favours the side that takes the risk.","Push. Sitting back is how you lose this.","Attack. That's my whole view."],
  pearl:["I'd go with what we've just seen.","The last few minutes say a lot. I'd trust them.","I'd back the players here.","Let's go with what's in front of us."],
  capy:["I'd be careful here.","I'd keep it steady.","I'd rather not take the risk.","Nothing rash, if it were up to me."]};
/* a line said by the realistic staff: the barks and the cake go; a line that is nothing but character becomes plain advice */
function staffLineOf(who,line){
  if(!staffReal()||typeof line!=="string")return line;
  let t=line.replace(/^(Woof! |SQUIRREL\. |Ooh, ooh, ooh! |Was that the treat bag\? \.\.\. Anyway\. |Someone's at the door! \.\.\. No\. False alarm\. )/,"")
    .replace(/ (Woof!|\(Tail going\. Very hard\.\)|Can we go outside after\?|Also, is it dinner\? It smells like dinner\.|I'm going to spin in a circle about this\.|Ball\. BALL\. Sorry — the actual ball\. Carry on\.)$/,"");
  if(STAFF_WHIMSY.test(t)){ const L=STAFF_PLAIN[who]||STAFF_PLAIN.capy; t=L[strHash(line)%L.length] }
  return t }

/* ---- storylines that outlast a season (round 111) ----
   Kept in the save, per coach (S.saga), written as each season is banked and read back in the next:
     duels  your best player against each opponent's, meeting by meeting, whoever they now play for
     caps   your captains: when named, and whether he came up through your club
     chase  a veteran star chasing his first title with you, and the night he gets it
     gone   who left you, and how he felt about it: a bitter departure, and the night he comes back to face you
   Lines go into the season's history entry (entry.people) and the team page's season story. Nothing here moves a game. */
const SAGA_DUELS=40;
function sagaOf(){ return S.saga=S.saga||{duels:{},caps:{},chase:{},gone:{}} }
/* ===== Round 149: THE PROMISE IS A RECEIPT, NOT A FEELING =====
   Both full-season reviews of 11 December found the same thing. Bich: the promise made in Week 3 is never said
   out loud. Muse: "the promise disappears at the contract screen", and her pass condition is that a save and
   reload must preserve the choice, the reason and the status even when the man has moved.

   What was there before, and why none of it could have worked. The answer wrote P.asked["promised|"+name]=1
   and that was the whole of it:
     - NOTHING read it back. One grep over src/, one hit, and it is the write.
     - It could not survive a reload. sea.ppl is non-enumerable (93_morale.js:59 says so, and the measurement
       agrees: a 977KB save contains no "promised|", no "asked", no "ppl").
     - It was keyed by name, which this codebase's own notes warn against, because a club can carry two men of
       one name.
   So the game said "He'll remember if the call never comes" and then nothing in it could remember anything.

   The receipt lives on the saga (S.saga), which is the career's own story book: it already carries duels, the
   captaincies, the chases and the men who left, it is saved (measured: a value written there appears in the
   save text), and it is what the Dynasty pages read. It is keyed by SLOT, the same identity the contract row
   uses (94_staffplan.js: R=U.roster[my], rows by index), with the name kept beside it so a slot that has
   changed hands can be spotted rather than silently mistaken for the man who was promised. */
/* ===== Round 149, thread two: THE NEMESIS =====
   Bich: "The game remembered my calls; it did not remember my nemesis." Cleveland beat his Orlando five times
   and knocked them out of the Cup without the game naming it. Muse found the same and set the test: the rematch
   carries ONE REAL MISMATCH from the series, and other games get nothing.

   Two measurements changed this build, and both are the reason it is small.

   First, the card is NOT silent. `nextUpHTML` already draws the career head-to-head and the last result: facing a
   side that had beaten it twice it said "0-2 against them in your games, last time they won, 3-4" in hockey,
   soccer and baseball, unprompted. So nothing here adds a second W-L line.

   Second, the rivalry framing that does exist is keyed to the opposing COACH, not the club: `S.rivals` is
   documented at `95_story.js:7` as "each opposing head coach you've met", and `rivalLine` returns nothing unless
   that man has a record against you. A CLUB that keeps beating you under different coaches is never named. That
   is the actual gap behind Bich's Cleveland, and it is what these two functions fill.

   And no new store: `S.h2h` is already the career record club by club (in COACH_FIELDS, banked once a season by
   `h2hBank`, walked by `h2hGames` over the weeks AND the postseason containers, so a cup exit counts). An
   earlier version of this code banked its own copy on the saga, which was a duplicate of a ledger that was
   already right; it is gone. Reading the existing ledger also means an old career has its rivalries on load.

   The rule came from the data, one season in each of the seven. A fixed loss count cannot work, because baseball
   meets a rival 13 times and college football once. A share of the meetings with a floor of two defeats picks
   hockey's Toronto 0-4, baseball's NY Yankees 3-10 and soccer's Manchester City 0-3, and refuses pro football's
   Denver 1-1, which is the row that should be refused. The share alone qualified 15 of 31 clubs in hockey, so
   ONE club is named and the rest stay silent, which is Muse's condition and both reviewers' own word, singular. */
/* The floor is THREE defeats, not two, and the measurement is why. At two, baseball's card called Houston "the
   one that keeps beating you" in April on an 0-2 record, while that season's real tormentor was the Yankees at
   3-10: a sentence that strong has to be earned, and two defeats does not earn it. At three, the clubs the
   reviewers actually named still qualify (Toronto 0-4, Manchester City 0-3, the Yankees 3-10) and the thin ones
   do not. A club met once or twice a season reaches three across seasons instead, out of the career ledger,
   which is the whole point of a career remembering. */
/* ===== Round 149, engine 49: THE RIVALRY ANSWERS BACK =====
   Round 149 wrote three ledgers and read none of them. S.h2h now holds every club you have played, banked
   correctly across seasons (test/h2h-bank.js counts it), and all it does is print a record on a fixture card.
   A record is not a rivalry. What a player tells a friend about is the night the club that has owned him for
   three seasons finally loses, and nothing in the game marks that night at all.

   So: a club you have played enough times has a STATE, read from the ledger, and the game acts on it. The
   fixture card says which of you owns the other instead of reciting a number. The result card marks the night a
   streak ends, in the banner slot the title nights use, because that is the same kind of night.

   Every surface here is a pure read. Nothing in this block writes to the save, because a render that wrote a
   status destroyed a settled promise earlier tonight (a kept receipt came back as "gone"), and the rule that
   came out of it is that no read may write. The year a streak broke is therefore derived from the ledger, not
   stored, which also means an older career gets it the moment it adopts engine 49.

   Gated on 49, so a released career plays its current season exactly as it did and picks this up at its summer. */
function rivV49(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=49 }

/* The record against one club BEFORE a given game. h2hWith counts the season under way, so by the time a result
   card draws, the win it is announcing is already inside the record: a card that read the record straight would
   say the streak was alive while showing the scoreline that ended it. Subtracting the game is what lets the
   banner be true. */
function rivBefore(team,opp,g){
  try{ if(!opp||opp===team)return null;
    const H=(typeof h2hWith==="function")?h2hWith(opp):null; if(!H)return null;
    let w=H.w||0, l=H.l||0, d=H.d||0;
    if(g){ if(g.winner===team)w--; else if(g.winner&&g.winner!==team&&!g.draw)l--; else d--;
      if(w<0||l<0||d<0)return null }                      // the game is not in this record: say nothing
    const n=w+l+d; if(!n)return null;
    return {w:w, l:l, d:d, n:n} }catch(e){ return null } }
/* Round 150 build 3, engine 50: ONE REAL FACT ABOUT HOW THEY BEAT YOU.
   Muse asked for "one real mismatch from the series" in the scout, and round 149 answered
   with an aggregate score. Its own triage says a score is not a mismatch: a goals-for total
   is the same KIND of fact as the W-L already on the card, only bigger. This reads the box
   scores instead and names the man who did the damage.
   No new state is needed to find him. Every player already carries pl.gl, a flat per-game
   log written by logGame: step, the opponent's index in NAMES, flags (bit 0 home, bit 1
   cup), points for, points against, his position index, then his stat line.
   MEASURED, and it bounds what the sentence may claim: gl is a SEASON log. After the summer
   no player has one and it rebuilds from step 0, so this speaks for the season in progress
   and says so. Nothing banks it, so at the first meeting of a new season against a club you
   met last year there is no man named yet, which is honest rather than wrong.
   RANKING, and the first version of this got it wrong twice over. statProd is a TOTAL, not
   a per-game rate: an RB line doubled scores exactly double (nfl 10.80 -> 21.60, mlb 4.71
   -> 9.42), so the first fix's rate*games squared the games and was right only by accident.
   The real fault is that statProd is not comparable ACROSS positions: a closer's single
   good appearance scores 33.2 where a designated hitter's whole series of .308 with 3 home
   runs and 9 RBI scores 15.2. A man who appeared in one of seven meetings is not how they
   beat you, whatever he scores, so he must have turned up for at least half of them; among
   those who did, the plain total decides. */
function nemManOf(opp,my){
  try{ if(!decV50())return null;                       /* on engine 49 the fact does not exist at all */
    if(!opp||!my||typeof glStride!=="function"||typeof NAMES==="undefined")return null;
    const R=(SEA.roster||{})[opp]; if(!R)return null;
    const w=glStride(), oi=NAMES.indexOf(my); if(oi<0)return null;
    const men=[];
    R.forEach(p=>{ if(!p||!p.gl)return;
      let n=0, agg=null, pos=null;
      for(let j=0;j+w<=p.gl.length;j+=w){
        if(p.gl[j+1]!==oi)continue;                        /* only his games against you */
        const P=POS[p.gl[j+5]]; if(!P)continue;
        const keys=(typeof STAT_KEYS!=="undefined"&&STAT_KEYS[P.p])||[];
        if(!agg){ agg={}; pos=P.p }
        keys.forEach((k,i)=>{ agg[k]=(agg[k]||0)+(p.gl[j+6+i]||0) });
        n++ }
      if(!n||!agg||!pos)return;
      agg.g=n;
      let v=0; try{ v=statProd(pos,agg) }catch(e){ v=0 }
      if(!(v>0))return;
      /* a man whose line his own sport has no words for cannot carry the fact */
      let words=""; try{ words=(typeof statLine==="function"&&statLine(pos,agg))||"" }catch(e){ words="" }
      if(!words.trim())return;
      men.push({n:p.n,pos:pos,g:n,v:v,line:agg,words:words}) });
    if(!men.length)return null;
    const most=men.reduce((m,x)=>x.g>m?x.g:m,0), need=Math.max(1,Math.ceil(most/2));
    const turned=men.filter(x=>x.g>=need);
    const pool=turned.length?turned:men;
    return pool.reduce((b,x)=>!b||x.v>b.v?x:b,null) }catch(e){ return null } }
function rivOwned(r){ return !!(r&&r.l>=NEM_MIN_L&&r.l>=r.n*NEM_SHARE) }
function rivOwner(r){ return !!(r&&r.w>=NEM_MIN_L&&r.w>=r.n*NEM_SHARE) }

/* Which of you owns the other, in a word, or null when the series says nothing yet. */
function rivWord(team,opp){
  try{ const r=rivBefore(team,opp,null); if(!r)return null;
    if(rivOwned(r))return "owned";
    if(rivOwner(r))return "owner";
    if(r.n>=4&&Math.abs(r.w-r.l)<=1&&r.l>=2)return "even";
    return null }catch(e){ return null } }

/* The night it ends. Drawn in the hero banner, where the title nights go, and only for a club that owned you
   going in: three defeats at minimum and two thirds of the series. */
function rivBreakHTML(g,team){
  try{ if(!rivV49()||!g||!team||g.winner!==team)return "";
    const opp=g.home===team?g.away:g.home; if(!opp)return "";
    const b=rivBefore(team,opp,g); if(!rivOwned(b))return "";
    const run=b.l, since=(typeof h2hWith==="function"&&h2hWith(opp)||{}).y;
    return `<div class="rivbreak"><b>THAT IS THE ONE.</b> ${esc(opp)} had taken ${run===b.n?`every one of your ${run} meetings`:`${run} of your ${b.n}`}`
      +`${since!=null?` since ${esc(String(since))}`:``}. Not tonight.</div>`;
  }catch(e){ return "" } }
const NEM_MIN_L=3, NEM_SHARE=2/3;
/* every club this coach has a record against: the career ledger, plus this season where it is not banked yet */
function nemRec(team,opp){
  try{ if(!opp||opp===team)return null;
    const H=(typeof h2hWith==="function")?h2hWith(opp):null;    // career + this season, the card's own source
    if(!H)return null;
    const n=(H.w||0)+(H.l||0)+(H.d||0); if(!n)return null;
    return {opp:opp, n:n, w:H.w||0, l:H.l||0, d:H.d||0, s:H.s, y:H.y,
            nemesis:(H.l||0)>=NEM_MIN_L&&(H.l||0)>=n*NEM_SHARE} }catch(e){ return null } }
/* THE nemesis, singular: the club that has actually done the most damage, or null */
function nemTop(team){
  try{ const seen={};
    try{ Object.keys((typeof S!=="undefined"&&S&&S.h2h)||{}).forEach(o=>seen[o]=1) }catch(e){}
    try{ (SEA&&SEA.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{
      if(!g||g.hp===undefined)return; if(g.home===team)seen[g.away]=1; else if(g.away===team)seen[g.home]=1 })) }catch(e){}
    let best=null;
    Object.keys(seen).forEach(opp=>{ const r=nemRec(team,opp); if(!r||!r.nemesis)return;
      if(!best){ best=r; return }
      if(r.l!==best.l){ if(r.l>best.l)best=r; return }
      const rs=r.l/r.n, bs=best.l/best.n;
      if(rs!==bs){ if(rs>bs)best=r; return }
      if(r.opp<best.opp)best=r });                    // a tie settled by name, so the answer never wobbles
    return best }catch(e){ return null } }
/* ONE real mismatch out of the series' own box scores, in words. Muse's test, and it must stay a FACT: the
   aggregate score across the meetings, which is sport-neutral and says how they beat you rather than only that
   they did. Never a plan hint, which CLAUDE.md forbids ("the game never tells the player which plan is best"). */
function nemFact(team,opp){
  try{ const live=(typeof h2hGames==="function"?h2hGames(team):[]).filter(g=>g&&(g.home===opp||g.away===opp));
    const B=((typeof S!=="undefined"&&S&&S.h2h)||{})[opp]||null;
    const banked=(typeof S!=="undefined"&&S&&S.h2hY!==undefined&&typeof SEA!=="undefined"&&SEA&&S.h2hY===SEA.year);
    /* the banked aggregate, plus this season's games when the season is not banked yet, which is exactly how
       h2hWith counts the record itself: the two must agree or the line contradicts the line above it */
    let mine=B&&B.gf!=null?B.gf:0, theirs=B&&B.ga!=null?B.ga:0, cov=B&&B.gn!=null?B.gn:0,
        worst=B&&B.worst!=null?B.worst:0;
    if(!banked)live.forEach(g=>{ const m=g.home===team?g.hp:g.ap, o=g.home===team?g.ap:g.hp;
      if(m===undefined||o===undefined)return; mine+=m; theirs+=o; cov++; if(o>m&&o-m>worst)worst=o-m });
    if(!cov||theirs<=mine)return null;             // nothing to report unless they have actually outscored you
    return {mine:mine, theirs:theirs, cov:cov, worst:worst} }
  catch(e){ return null } }
/* the one real mismatch, in words, from the man's own box scores */
function nemManLine(opp,my){
  try{ const m=nemManOf(opp,my); if(!m)return "";
    const words=m.words; if(!words)return "";
    return `<div class="nemman"><b>${esc(m.n)}</b> (${esc(m.pos)}) is where it goes wrong: `
      +`${esc(words)}${m.g>1?` across your ${m.g} meetings this season`:` in that game`}.</div>`;
  }catch(e){ return "" } }
function nemLine(opp){
  try{ if(typeof S==="undefined"||!S||!S.myTeam||!opp)return "";
    const my=S.myTeam, top=nemTop(my);
    if(!top||top.opp!==opp)return "";
    const f=nemFact(my,opp); if(!f)return "";
    const word=rivV49()?rivWord(my,opp):null;
    const man=nemManLine(opp,my);
    if(word==="owned")return `<div class="nemline"><b>This club owns you.</b> `
      +`${esc(opp)} have outscored you ${f.theirs}-${f.mine} across ${f.cov===1?"the one meeting counted":"the "+f.cov+" meetings counted"}`
      +(f.worst>1?`, the worst of them by ${f.worst}`:``)+`.</div>`+man;
    /* the count is the meetings the aggregate ACCOUNTS FOR, never the record's own total: an older career has no
       banked aggregate, and saying "your four meetings" over two games' worth of goals would be a false fact */
    return `<div class="nemline"><b>This is the one that keeps beating you.</b> `
      +`${esc(opp)} have outscored you ${f.theirs}-${f.mine} across `
      +`${f.cov===1?"the one meeting counted":"the "+f.cov+" meetings counted"}`
      +(f.worst>1?`, the worst of them by ${f.worst}`:``)+`.</div>`+man;
  }catch(e){ return "" } }
function prBook(){ const G=sagaOf(); return G.prom=G.prom||{} }
function prKey(team,slot){ return team+"|"+slot }
/* record a promise the moment it is made, so a reload cannot lose it */
function prMake(sea,team,slot,p,kind){
  try{ if(!p||slot==null||slot<0)return null;
    const B=prBook(), k=prKey(team,slot), y=sea&&sea.year, kd=kind||"contract";
    /* An UPSERT, not a write, and that is not a nicety: your answers live in S.talks and are replayed by the
       rebuild at the same point (93_morale.js:23, 99_app.js:823), so this runs again on every load. Keyed by
       the man, the team and the year, a replay finds the record it wrote last time instead of adding a second
       open promise for the same word, which would then be settled twice. */
    let found=null;
    Object.keys(B).forEach(kk=>{ const x=B[kk];
      if(x&&x.team===team&&x.who===p.n&&x.y===y&&x.kind===kd)found=x });
    if(found){ found.slot=slot; return found }
    B[k]={who:p.n, slot:slot, team:team, kind:kd, y:y, step:sea&&sea.step, status:"open"};
    return B[k] }catch(e){ return null } }
/* The open promise for the man in this slot, or null.

   This function must never destroy the record it reads, and two measured faults in the first version did exactly
   that. A roster reorder (a promotion, a benching) moves a man to another slot, and the first version then saw a
   stranger in slot 3, wrote status="gone" and returned null: the promise vanished silently, which is the very
   failure this round exists to fix. It also overwrote a SETTLED outcome, so a record reading "kept" became "gone"
   the next time a screen was drawn. Measured both ways before this rewrite.

   So: follow the man by name across the roster when his slot has moved, and re-point the receipt at the slot he
   is in now, which is repair rather than loss. Two namesakes mean we do not guess (this repo's notes warn that a
   club can carry two men of one name), and a man who is not on the roster at all is left for the summer to
   settle: `prSummer` closes open promises once a season, which is the right place for an outcome, not a render. */
/* What your word has been worth, out of the receipts the summers settled. */
function repOf(team){
  try{ const B=prBook(); let kept=0, broke=0, gone=0;
    Object.keys(B).forEach(k=>{ const r=B[k]; if(!r||r.team!==team)return;
      if(r.status==="kept")kept++; else if(r.status==="broke")broke++; else if(r.status==="gone")gone++ });
    return {kept:kept, broke:broke, gone:gone} }catch(e){ return {kept:0, broke:0, gone:0} } }
function prFor(team,slot){
  try{ const B=prBook(), R=(typeof U!=="undefined"&&U.roster&&U.roster[team])||[], m=R[slot];
    if(!m)return null;
    const k=prKey(team,slot), r=B[k];
    if(r&&r.status==="open"&&r.who===m.n)return r;          // the common case: he is where he was
    /* He has moved. Ask the question the other way round: is there an open promise for THE MAN standing in this
       slot, whatever slot it was written against? Looking the record up by slot alone was not enough, and the
       measurement is why this is written this way: the first version only repaired itself when something
       happened to query the OLD slot, and the contract row iterates the slots men are in NOW, so a promised man
       who had been promoted or benched was still silently skipped. */
    let found=null, count=0;
    Object.keys(B).forEach(kk=>{ const x=B[kk];
      if(x&&x.status==="open"&&x.team===team&&x.who===m.n){ found=x; count++ } });
    if(count!==1)return null;      // two men of one name, both promised: do not guess (this repo's own warning)
    if(found.slot!==slot){ const old=prKey(team,found.slot); found.slot=slot; B[prKey(team,slot)]=found; if(old!==prKey(team,slot))delete B[old] }
    return found }catch(e){ return null } }
/* how it ended, written where the career can read it back */
/* Round 149 build 5, engine 49: A BROKEN PROMISE IS A GRUDGE.
   The game already had the beat, and well: a man who left on bad terms is marked bitter, the fixture card says he
   faces the club he left and hasn't forgotten how it ended, and peopleMet writes "came back with Houston and beat
   you" into the season's story. It was keyed on morale and trust alone, so the one thing most likely to make a
   professional leave angry did not count at all: you told him the call would come in the summer, and then it
   didn't. He walks out with his morale intact and the game treats it as an ordinary departure.
   peopleDepart runs before the summer settles the receipts, so an unkept promise is still open here, which is
   exactly the state that says you owed him and he is leaving anyway. */
function prOpenFor(team,name){
  try{ if(!team||!name)return false;
    const B=prBook(); let hit=false;
    Object.keys(B).forEach(k=>{ const r=B[k];
      if(r&&r.status==="open"&&r.team===team&&r.who===name)hit=true });
    return hit }catch(e){ return false } }
function prClose(team,slot,how){ try{ const r=prBook()[prKey(team,slot)]; if(r&&r.status==="open")r.status=how }catch(e){} }
/* 27 December 2026: you take another job. The summer settles the club you are at, so a promise at the one you left stayed open for ever. It closes as "left": not kept, not broken (repOf counts neither), because
   the day it was due never came with you there. Called first of all as the summer is committed (99_app.js), so the contract decisions you made and walked away from settle nothing. */
function prLeave(team){ try{ const B=prBook(), y=(typeof SEA!=="undefined"&&SEA)?SEA.year:null; Object.keys(B).forEach(k=>{ const r=B[k]; if(r&&r.status==="open"&&r.team===team){ r.status="left"; r.endY=y } }) }catch(e){} }
/* the summer settles every open promise, so the career's book records how each one ended rather than losing it.
   Called once as the summer is committed (99_app.js), after the roster has taken the summer's moves: the man is
   either still in his slot, which is the call made, or he is not, which is the call that never came. */
function prSummer(team){
  try{ const B=prBook(), R=(typeof U!=="undefined"&&U.roster&&U.roster[team])||[],
      P=(typeof S!=="undefined"&&S&&S.off&&S.off.picks)||null,
      yr=(typeof SEA!=="undefined"&&SEA)?SEA.year:null, out={kept:0,broke:0,open:0,gone:0};
    Object.keys(B).forEach(k=>{ const r=B[k];
      if(!r||r.status!=="open"||r.team!==team)return;
      /* Find the man by NAME, not by the slot the record carries. The first version trusted r.slot and so wrote
         a FALSE "broke" into the save for a man still on the roster whose slot had moved: measured, a promise
         kept came out as broken. Nothing is worse here than telling a player he broke his word when he kept it. */
      let hits=0, at=-1; for(let i=0;i<R.length;i++) if(R[i]&&R[i].n===r.who){ hits++; at=i }
      const here=hits===1;
      if(here)r.slot=at;
      const up=!!(P&&P.asks&&at>=0&&P.asks[at]!==undefined);
      /* a promise to a man with years still to run is not due, so it stays open for the summer that is */
      if(here&&!up){ out.open++; return }
      if(!here){ r.status="gone"; r.endY=yr; out.gone++; return }   // traded or retired: nothing left at stake
      /* settled by the DECISION, which is what the player actually did, not by the roster afterwards */
      const kept=!!(P&&P.resign&&P.resign[at]);
      r.status=kept?"kept":"broke"; r.endY=yr; if(kept)out.kept++; else out.broke++ });
    return out }catch(e){ return {kept:0,broke:0,open:0,gone:0} } }
function homegrown(p,team){ const H=p&&p.hist||[]; return H.length>=2&&H.every(x=>x.t===team) }
/* this season's stories, before the summer moves anyone: the entry gets its lines */
function peopleBank(entry,team){
  if(!SEA||!SEA.ppl||!S.myTeam)return;
  const G=sagaOf(), my=team||S.myTeam, P=SEA.ppl, R=SEA.roster[my]||[], yr=SEA.year, out=[];
  // the duels: merged into the career's book; this season's best told
  let best=null;
  Object.keys(P.duel).forEach(k=>{ const d=P.duel[k], B=G.duels[k]=G.duels[k]||{a:d.a,b:d.b,pa:d.pa,pb:d.pb,g:0,w:0,l:0,xa:0,xb:0,y0:yr};
    B.g+=d.g; B.w+=d.w; B.l+=d.l; B.xa+=d.xa; B.xb+=d.xb; B.tb=d.tb; B.y1=yr;
    if(d.g>=2&&B.g>=3&&(!best||B.g>best.g))best=B });
  const keep=Object.keys(G.duels).sort((a,b)=>G.duels[b].g-G.duels[a].g).slice(0,SAGA_DUELS), D2={}; keep.forEach(k=>D2[k]=G.duels[k]); G.duels=D2;
  if(best)out.push(`${best.a} and ${best.b}: ${best.w}-${best.l} in their meetings${best.y0<yr?` since ${best.y0}`:""}`);
  // the captain
  const cap=P.cap[my], C=cap&&R.find(p=>p&&p.n===cap);
  if(C){ const c=G.caps[cap]=G.caps[cap]||{y0:yr,home:homegrown(C,my)||(pplCollege()&&(C.hist||[]).every(x=>x.t===my))}; c.y1=yr;
    out.push(c.y0===yr?`${cap} named captain${c.home?", one of your own":""}`:`${cap} captain for ${yr-c.y0+1} seasons${c.home?", one of your own":""}`) }
  // the chase: your best veteran without a title with you
  const won=SEA.champion===my;
  let still=null;
  Object.keys(G.chase).forEach(n=>{ const x=G.chase[n]; if(x.won)return; const p=R.find(q=>q&&q.n===n);
    if(won&&p){ x.won=yr; out.push(`${n} finally has his title${x.since<yr?`, ${yr-x.since+1} seasons into the chase`:""}`) }
    else if(p&&x.since<yr&&(!still||p.r>still.p.r))still={n:n,p:p,x:x} });
  if(still)out.push(`${still.n} still chasing a title, ${yr-still.x.since+1} seasons on${pplCollege()?"":` (${ageOf(still.p)})`}`);
  const vet=R.slice(0,POS.length).filter(p=>p&&isVet(p)).sort((a,b)=>b.r-a.r)[0];
  if(vet&&!won&&vet.r>=R.slice(0,POS.length).filter(Boolean).reduce((m,p)=>Math.max(m,p.r),0)-2&&!G.chase[vet.n]){ G.chase[vet.n]={since:yr,age:ageOf(vet)}; out.push(`${vet.n}, ${pplCollege()?"in his last year":ageOf(vet)}, still chasing a title`) }
  // a man who left you badly, back to face you
  (P.met||[]).forEach(m=>out.push(m));
  // the stands at the end of it
  const f=P.fan[my]; if(f>=80||f<30)out.push(f>=80?"The crowd ended the season buzzing":"The crowd ended the season angry");
  if(out.length)entry.people=out.slice(0,5) }
/* after the summer: who left, and how */
function peopleDepart(before,entry,team){
  if(!SEA||!SEA.ppl||!S.myTeam||!before)return;
  const G=sagaOf(), my=team||S.myTeam, now=new Set((U.roster[my]||[]).filter(Boolean).map(p=>p.n)), out=[];
  const top=before.filter(Boolean).sort((a,b)=>b.r-a.r).slice(0,5).map(p=>p.n);
  before.forEach(p=>{ if(!p||now.has(p.n))return; const live=findLive(p.n), mo=live&&live.mo!=null?live.mo:60, tr=live&&live.tr||0;
    const owed=rivV49()&&prOpenFor(my,p.n);          // engine 49: you promised him the call, and he is leaving without it
    const bitter=mo<40||tr<0||!!owed; if(!bitter&&top.indexOf(p.n)<0)return;
    G.gone[p.n]={from:my,y:SEA.year,bitter:bitter,r:p.r};
    if(bitter&&!pplCollege())out.push(`${p.n} left on bad terms`) });
  const K=Object.keys(G.gone); if(K.length>30)K.sort((a,b)=>G.gone[a].y-G.gone[b].y).slice(0,K.length-30).forEach(k=>delete G.gone[k]);
  if(out.length&&entry)entry.people=(entry.people||[]).concat(out) }
function findLive(n){ for(const t of NAMES){ const p=(SEA.roster[t]||[]).find(q=>q&&q.n===n); if(p)return p } return null }
/* the next game's card: two stars meeting again; a man back to face the club he left */
function peopleNextLine(opp){
  if(!SEA||!SEA.ppl||!S.saga)return "";
  const G=S.saga, my=S.myTeam, a=starOf(SEA,my), b=starOf(SEA,opp), out=[];
  if(a&&b){ const d=G.duels[a.n+"|"+b.n], c=SEA.ppl.duel[a.n+"|"+b.n], g=(d?d.g:0)+(c?c.g:0), w=(d?d.w:0)+(c?c.w:0), l=(d?d.l:0)+(c?c.l:0);
    if(g>=3)out.push(`The two stars meet again, ${esc(a.n)} and ${esc(b.n)}: ${w}-${l} in their meetings`) }   // round 113 (Instinct: "Dimitrov against Rutherford" read as a pitching matchup with another man starting)
  const said=typeof memNextMan==="function"?memNextMan(opp):"";   /* he says it himself on this card (core 94_memory) */
  (SEA.roster[opp]||[]).forEach(p=>{ const x=p&&G.gone[p.n]; if(x&&x.from===my&&p.n!==said)out.push(`${esc(p.n)} faces the ${clubWord()} he left${x.bitter?", and he hasn't forgotten how it ended":""}`) });
  return out.length?`<div class="nrec pplnext">${out.slice(0,2).join(" &middot; ")}</div>`:"" }
/* after a game against a man who left you: kept for the season's story (the season's own, rebuilt by replay) */
function peopleMet(sea,r){
  if(!sea.ppl||!S||!S.saga||!S.saga.gone)return;
  const my=sea.userTeam; if(!my||(r.home!==my&&r.away!==my))return; const opp=r.home===my?r.away:r.home;
  (sea.roster[opp]||[]).forEach(p=>{ const x=p&&S.saga.gone[p.n]; if(!x||x.from!==my||!x.bitter)return; const k=p.n+"|"+opp;
    sea.ppl.metK=sea.ppl.metK||{}; if(sea.ppl.metK[k])return; sea.ppl.metK[k]=1;
    (sea.ppl.met=sea.ppl.met||[]).push(`${p.n} came back with ${opp}${r.winner===opp?" and beat you":r.winner===my?", and lost":""}`) }) }
/* the history book's line for a season */
function peopleRowLine(L){ return L&&L.length?`<div class="ystory">${L.map(esc).join(" &middot; ")}</div>`:"" }
/* the team page at the season's end: the room's season in a few lines */
function peopleSeasonHTML(){
  if(!SEA||!SEA.ppl||SEA.phase!=="done")return "";
  const e={}; const keep=S.saga?JSON.stringify(S.saga):null;
  try{ peopleBank(e) }finally{ if(keep)S.saga=JSON.parse(keep); else delete S.saga }   // a look, not the banking
  const P=SEA.ppl, my=S.myTeam, n=Object.keys(P.asked).filter(k=>!/^promised\|/.test(k)).length;
  const L=(e.people||[]).slice(); if(n)L.push(`${n} conversation${n===1?"":"s"} with your players and the press`);
  return L.length?`<div class="grouphead">The dressing room's season</div><div class="note">${L.map(esc).join(". ")}.</div>`:"" }
