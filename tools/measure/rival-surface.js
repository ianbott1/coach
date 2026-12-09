/* Does a rival fixture tell you it is one, and carry the head-to-head record?

   Walks a career in each of the seven games and, at every regular-season step, reads the hub's own
   next-up card (myTeamView, the screen the user sees) for the club's next league fixture.

   What counts as a rival fixture is the league's own answer: LEAGUE.rivals.name(a,b) where the
   sport names its rivalries, otherwise the division (LEAGUE.rivals.of) where the division is a
   part of who the club plays. In soccer every league fixture is a division fixture, so there the
   division is the league and not a rivalry: only the named derbies count. The rule in force is
   printed per sport.

   The card is cut into its own div segments (one visual line each) and a segment counts only if it
   carries BOTH a rivalry cue and the figure. Two traps this is built around, both of which the
   first version of this probe fell into:
     - the card already prints the division's name ("Pacific", "AL West") as the opponent's
       conference label, so the name alone is no evidence at all that the fixture is billed as a
       rivalry;
     - it prints the opponent's own W-L beside it, which can coincide with the head-to-head
       figure, so a figure found anywhere on the card is no evidence either.

   Columns:
     cards    rival fixtures whose card was read
     prior    of them, the ones with a meeting behind them (a first meeting has no record to carry)
     attrib   of those, the ones whose card attributes the head-to-head figure to the rivalry
     revCase  cards where the last meeting (this season or an earlier one) was a defeat
     revSaid  of them, the ones that say so, naming that game's score
     moved    pairs of successive cards for the same rivalry with meetings in between: the figure
              read off the EARLIER card against the figure on the LATER one must differ by exactly
              the results the walk saw in between, in the right column. A figure recomputed from a
              window can be wrong in a new way and still look right in a spot check; this is the
              check that catches it, and it is why the stale line on the published build is a FAIL
              here rather than a pass.

   With DUMP=<file> it also writes every card's markup, rival or not, keyed by sport, season, step
   and opponent, so two builds can be compared card by card (tools/measure/rival-cards-diff.js).

   The figure expected is this probe's own tally of the games it watched (SEA.weeks plus the
   postseason containers, re-enumerated after every advance and folded across seasons), never a
   figure read back out of U.series or h2hWith: a wrong record has to fail, not only a missing one.

   A sport that never reaches a rival fixture with a meeting behind it, or never reaches a revenge
   case, FAILS rather than reporting zero.

     DIST=<dir> node tools/measure/rival-surface.js          (ONLY=<lg>, SEASONS=<n> to override)
*/
const path=require('path'); const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'));
const ONLY=process.env.ONLY||'';
const OVER=process.env.SEASONS?+process.env.SEASONS:0;
/* college football and college basketball meet their rival once a season, so they need several
   seasons before a defeat is behind them and the revenge column has a case to judge */
const ROWS=[['football-coach.html','Alabama','cfb',6],['football-coach-pro.html','Denver','nfl',2],
  ['basketball-coach.html','Duke','ncaab',6],['basketball-coach-pro.html','Orlando','nba',2],
  ['hockey-coach-pro.html','Vegas','nhl',2],['soccer-coach.html','Arsenal','epl',3],
  ['baseball-coach-pro.html','Seattle','mlb',2]].filter(r=>!ONLY||r[2]===ONLY);

const CUE=/rivalry|\brivals?\b|derby|head-to-head|in the series|series\b|trophy|the bowl/i;
const REV=/revenge|payback|avenge|owe them|beat you|put you away|turned you over|knocked you out/i;

const strip=s=>String(s).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'")
  .replace(/&quot;/g,'"').replace(/&middot;/g,'.').replace(/&mdash;|&ndash;/g,'-').replace(/&nbsp;/g,' ')
  .replace(/\s+/g,' ').trim();
/* one visual line per segment: cut on the card's own block boundaries, strip tags inside them, so a
   <b>3-2</b> stays with the "in the series" that attributes it */
const segs=h=>h.replace(/<\/?(div|p|li|button|br)\b[^>]*>/g,'\u0001').split('\u0001')
  .map(strip).filter(x=>x.length>1);
const figIn=(hay,fig)=>new RegExp(`(^|[^\\d-])${fig}([^\\d-]|$)`).test(hay);

function divIsRivalry(A,team){
  const seen=new Set();
  (A.SEA.sched||[]).forEach(g=>{ if(g.cup)return;
    if(g.home===team)seen.add(g.away); else if(g.away===team)seen.add(g.home) });
  let inDiv=0; seen.forEach(o=>{ if(A.CONF[o]===A.CONF[team])inDiv++ });
  return seen.size>inDiv;
}
function rivalLabel(A,team,opp,divOK){
  const nm=A.LEAGUE.rivals.name&&A.LEAGUE.rivals.name(team,opp);
  if(nm)return {label:nm,kind:'named'};
  if(!divOK)return null;
  const hit=(A.LEAGUE.rivals.of[team]||[]).find(x=>x.o===opp);
  return hit?{label:hit.n,kind:'division'}:null;
}
/* every completed game of this club the walk has seen, in the order they were played */
function playedNow(A,team){
  const out=[], seen=new Set();
  (A.SEA.weeks||[]).forEach(W=>(W&&W.games||[]).forEach(g=>{
    if(!g||seen.has(g)||g.hp===undefined)return;
    if(g.home!==team&&g.away!==team)return; seen.add(g); out.push(g) }));
  const bag=v=>{ if(!v||typeof v!=='object')return;
    const add=a=>{ if(Array.isArray(a))a.forEach(g=>{ if(g&&g.home&&g.hp!==undefined&&!seen.has(g)
      &&(g.home===team||g.away===team)){seen.add(g);out.push(g)} }) };
    if(Array.isArray(v))add(v); else Object.keys(v).forEach(k=>add(v[k])) };
  bag(A.SEA.rounds); bag(A.SEA.bowls); bag(A.SEA.titles); bag(A.SEA.ctGames); bag(A.SEA.series);
  return out;
}
const resOf=(g,t)=>g.winner===t?'w':(g.winner&&!g.draw&&g.winner!=='draw')?'l':'d';
const scoreOf=(g,t)=>g.home===t?`${g.hp}-${g.ap}`:`${g.ap}-${g.hp}`;

function cards(h){
  const out=[], re=/<div class="nextcard([^"]*)"/g, idx=[]; let m;
  while((m=re.exec(h)))idx.push([m.index,m[1]||'']);
  idx.forEach(([i,cls],k)=>{
    const nxt=k+1<idx.length?idx[k+1][0]:h.length, gh=h.indexOf('<div class="grouphead"',i);
    out.push({cls:cls,html:h.slice(i,Math.min(nxt,gh<0?h.length:gh))}) });
  return out;
}

const fail=[], lines=[], TOT={fix:0,prior:0,attrib:0,revCase:0,revSaid:0,moved:0,movedOK:0};
for(const [f,team,lg,dflt] of ROWS){
  const seasons=OVER||dflt;
  const A=load({file:path.join(DIST,f),
    settable:['gameSel','flash','live','view','playerSel','tacticsOpen','reveal'],
    expose:['S','SEA','U','NAMES','LEAGUE','CONF','newDynasty','myTeamView','openOffseason',
            'commitOffseason','live']});
  A.newDynasty(team,5,'T');
  const divOK=divIsRivalry(A,team);
  const past={};
  const C={fix:0,prior:0,attrib:0,revCase:0,revSaid:0,steps:0,read:0,seasons:0,
    moved:0,movedOK:0,miss:[],wrong:[],revMiss:[],movedBad:[]};
  const seenCard={};             // opponent -> the figure its last card showed, and the tally then
  const dump=[];
  for(let y=1;y<=seasons;y++){
    let guard=0;
    while(A.SEA.phase!=='done'&&guard++<420){
      if(A.SEA.phase==='week'){                 // the regular season: a play-off series line carries
        A.gameSel=null; A.playerSel=null; A.tacticsOpen=null; A.flash=null; A.reveal=null;
        let h=''; try{ h=String(A.myTeamView()||'') }catch(e){ h='' }
        if(h)C.read++;
        const now={}; playedNow(A,team).forEach(g=>{
          const o=g.home===team?g.away:g.home, r=now[o]=now[o]||{w:0,l:0,d:0,last:null};
          r[resOf(g,team)]++; r.last=g });
        for(const c of cards(h)){
          if(/cupcard|bye/.test(c.cls))continue;
          const nop=/<div class="nopp">([\s\S]*?)<\/div>/.exec(c.html); if(!nop)continue;
          const oppTxt=strip(nop[1]);
          const opp=A.NAMES.filter(n=>n!==team&&oppTxt.indexOf(n)>=0)
            .sort((a,b)=>b.length-a.length)[0];
          if(!opp)continue;
          const R=rivalLabel(A,team,opp,divOK);
          if(process.env.DUMP)dump.push({lg:lg,y:A.SEA.year,step:A.SEA.step,opp:opp,
            riv:!!R,html:c.html});
          if(!R)continue;
          C.fix++;
          const P=past[opp]||{w:0,l:0,d:0,last:null}, T=now[opp]||{w:0,l:0,d:0,last:null};
          const w=P.w+T.w, l=P.l+T.l, d=P.d+T.d;
          if(w+l+d===0)continue;
          C.prior++;
          const S2=segs(c.html);
          const want=[`${w}-${l}`]; if(d)want.push(`${w}-${l}-${d}`,`${w}-${d}-${l}`);
          // a rivalry cue: the rivalry's own name counts only where the sport names it, since the
          // division's name is on the card anyway as the opponent's conference
          // the opposing head coach's own line (95_story rivalLine) is a different rivalry: it is
          // the coach you have met, not the clubs, and its figure is his record against you
          const S3=S2.filter(s=>!/, their coach:/.test(s));
          const cued=S3.filter(s=>CUE.test(s)
            ||(R.kind==='named'&&s.toLowerCase().indexOf(R.label.toLowerCase())>=0));
          const good=cued.filter(s=>want.some(fg=>figIn(s,fg)));
          if(good.length)C.attrib++;
          else if(C.miss.length<3)C.miss.push(
            `${A.SEA.year} vs ${opp} (${R.label}): wanted ${want.join('/')}, cued lines ${cued.length?JSON.stringify(cued.slice(0,2)):'none'}`);
          // a cued line carrying a W-L that is not the one the walk counted is a fault, not a gap
          const bad=cued.filter(s=>!want.some(fg=>figIn(s,fg))&&/\b\d+-\d+\b/.test(s)
            &&/in the series|rivalry|\brivals?\b|derby|head-to-head/i.test(s));
          if(bad.length&&C.wrong.length<3)
            C.wrong.push(`${A.SEA.year} vs ${opp}: wanted ${want.join('/')}, cued line says ${JSON.stringify(bad[0])}`);
          const lastG=T.last||P.last;
          if(lastG&&resOf(lastG,team)==='l'){
            C.revCase++;
            const sc=scoreOf(lastG,team);
            if(S3.some(s=>REV.test(s)&&s.indexOf(sc)>=0))C.revSaid++;
            else if(C.revMiss.length<3)
              C.revMiss.push(`${A.SEA.year} vs ${opp}: last meeting lost ${sc}, no line says so`);
          }
          /* the figure this card shows, read off its own markup */
          const fg=/(?:you lead|you trail|level) <b>(\d+)-(\d+)<\/b>/.exec(c.html)
            ||/<b>(\d+)-(\d+)<\/b> in the series/.exec(c.html);
          const shown=fg?{w:+fg[1],l:+fg[2]}:null;
          const prev=seenCard[opp];
          if(shown&&prev&&(w!==prev.w||l!==prev.l||d!==prev.d)){
            C.moved++;
            const dw=w-prev.w, dl=l-prev.l;
            if(shown.w-prev.shown.w===dw&&shown.l-prev.shown.l===dl)C.movedOK++;
            else if(C.movedBad.length<4)C.movedBad.push(
              `${A.SEA.year} vs ${opp}: walk moved +${dw}W +${dl}L, card moved from ${prev.shown.w}-${prev.shown.l} to ${shown.w}-${shown.l}`);
          }
          if(shown)seenCard[opp]={w:w,l:l,d:d,shown:shown};
        }
      }
      C.steps++;
      A.SEA.advance();
    }
    C.seasons++;
    playedNow(A,team).forEach(g=>{ const o=g.home===team?g.away:g.home,
      r=past[o]=past[o]||{w:0,l:0,d:0,last:null}; r[resOf(g,team)]++; r.last=g });
    if(y<seasons){ A.openOffseason(); const O=A.S.off;
      if(O&&O.act&&O.act.userOpen)O.move=(O.jobs&&O.jobs[0])||A.S.myTeam; A.commitOffseason();
      /* the series is club against club, so a coach who changed jobs would have the walk reading
         one club's rivalries and tallying another's */
      if(A.S.myTeam!==team)fail.push(`${lg}: the coach moved to ${A.S.myTeam} after season ${y}, so the tally and the card are about different clubs`) }
  }
  lines.push(`${lg.padEnd(5)} ${team.padEnd(16)} rivalry rule: ${(divOK?'named, else the division':'named only (the division is the league)').padEnd(38)} seasons ${C.seasons}, hub read at ${C.read} of ${C.steps} steps`);
  lines.push(`      cards ${C.fix}  prior ${C.prior}  ->  attributed record ${C.attrib}`);
  lines.push(`      revCase ${C.revCase}  ->  revSaid ${C.revSaid}`);
  lines.push(`      figure moved between cards ${C.moved}  ->  moved by what the walk saw ${C.movedOK}`);
  C.miss.forEach(x=>lines.push(`        miss: ${x}`));
  C.wrong.forEach(x=>lines.push(`        WRONG FIGURE: ${x}`));
  C.revMiss.forEach(x=>lines.push(`        rev miss: ${x}`));
  C.movedBad.forEach(x=>lines.push(`        MOVED WRONG: ${x}`));
  if(!C.fix)fail.push(`${lg}: no rival fixture reached in ${C.seasons} seasons, the probe judged nothing`);
  if(!C.prior)fail.push(`${lg}: no rival fixture with a meeting behind it, the record column judged nothing`);
  if(!C.revCase)fail.push(`${lg}: no revenge case reached, the revenge column judged nothing`);
  if(C.wrong.length)fail.push(`${lg}: a rivalry line carries a head-to-head figure the walk did not count`);
  if(C.prior&&C.attrib<C.prior)fail.push(`${lg}: ${C.prior-C.attrib} of ${C.prior} rival cards carry no attributed record`);
  if(C.revCase&&C.revSaid<C.revCase)fail.push(`${lg}: ${C.revCase-C.revSaid} of ${C.revCase} revenge cases are not said on the card`);
  if(!C.moved)fail.push(`${lg}: the figure never moved between two cards, the moved column judged nothing`);
  if(C.moved&&C.movedOK<C.moved)fail.push(`${lg}: ${C.moved-C.movedOK} of ${C.moved} moves are not the results the walk saw`);
  Object.keys(TOT).forEach(k=>TOT[k]+=C[k]);
  if(process.env.DUMP)require('fs').appendFileSync(process.env.DUMP,
    dump.map(x=>JSON.stringify(x)).join('\n')+'\n');
}
lines.forEach(x=>console.log(x));
console.log(`\nall seven: ${TOT.attrib} of ${TOT.prior} rival cards with a meeting behind them carry their record `+
  `(${TOT.fix} rival cards drawn), ${TOT.revSaid} of ${TOT.revCase} revenge cases said, `+
  `${TOT.movedOK} of ${TOT.moved} figure moves are the results the walk saw`);
if(fail.length){ console.log('\nFAIL'); fail.forEach(x=>console.log('  '+x)); process.exit(1) }
console.log('\nMATCH: every rival card carries its record and every revenge case says so');
