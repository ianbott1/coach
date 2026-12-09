/* Round 143, second piece. Two surfaces, counted on whichever build DIST points at:
     1. the schedule row  (team tab, via seasonLogHTML -> scheduleHTML)
     2. the Rivalries block (dynasty tab, via teamCard -> rivalryBlockHTML)
   Both are reached by setting the view the way a tab press does and nulling the three panes that outrank
   it (gameSel, playerSel, tacticsOpen), per CLAUDE.md's render-chain note.

   The rival set is the probe's OWN: LEAGUE.rivals.name where there is one, else the division where the club
   also plays outside it. Never read back from the functions under test.

   It FAILS rather than reporting zero where a sport reaches no rival row, no block row, no multi-season
   thread, or where baseball never reaches the 25-game cap that clips its oldest year.
   Env: DIST, ONLY, SEASONS. */
const path=require('path'); const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const DIST=path.resolve(process.env.DIST||'dist/site');
const ROWS=[['football-coach.html','Alabama','cfb',4],['football-coach-pro.html','Denver','nfl',3],
  ['basketball-coach.html','Duke','ncaab',4],['basketball-coach-pro.html','Boston','nba',3],
  ['hockey-coach-pro.html','Boston','nhl',3],['soccer-coach.html','Arsenal','epl',3],
  ['baseball-coach-pro.html','Seattle','mlb',3]];
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
const strip=h=>h.replace(/<[^>]*>/g,' ').replace(/&middot;/g,'.').replace(/&ndash;|&hellip;/g,'-')
  .replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
let fail=[], T={rowsExp:0,rowsGot:0,blk:0,blkAgree:0,blkDis:0,thread:0,clip:0,ctrl:0,ctrlMark:0,cup:0,arithOK:0,arithBad:0};
const misses=[], diss=[], ariths=[];
const out=[];
for(const [f,team,lg,yrs] of ROWS){
  if(ONLY&&ONLY.indexOf(lg)<0)continue;
  const A=load({file:path.join(DIST,f),
    settable:['gameSel','flash','live','view','playerSel','tacticsOpen','reveal','teamTab','dynTeam','postTab'],
    expose:['S','SEA','U','NAMES','LEAGUE','CONF','newDynasty','myTeamView','dynastyView','openOffseason','commitOffseason']});
  A.newDynasty(team,5,'T');
  const named=(a,b)=>!!(A.LEAGUE.rivals.name&&A.LEAGUE.rivals.name(a,b));
  // the probe's own division rule, read off the fixture list exactly as the feature's comment claims to
  const playsOut=t=>{ const seen=new Set();
    (A.SEA.sched||[]).forEach(g=>{ if(g.cup)return;
      if(g.home===t)seen.add(g.away); else if(g.away===t)seen.add(g.home) });
    let inD=0; seen.forEach(o=>{ if(A.CONF[o]===A.CONF[t])inD++ }); return seen.size>inD };
  /* cfb and ncaab build rivals.of from their NAMED list alone, so a conference opponent there is not a
     rivalry and must not be marked; the four pro sports and soccer build it from the division. So the rule
     is: named, or in rivals.of and the club plays outside its division. */
  const inOf=(a,b)=>((A.LEAGUE.rivals.of||{})[a]||[]).some(x=>x.o===b);
  const isRival=(a,b)=>named(a,b)||(playsOut(a)&&inOf(a,b));
  const anyNamed=A.NAMES.some(o=>o!==team&&named(team,o));
  let L={rowsExp:0,rowsGot:0,blk:0,blkAgree:0,blkDis:0,thread:0,clip:0,ctrl:0,ctrlMark:0,sawBlock:0,cup:0,arithOK:0,arithBad:0,miss:[],dis:[],arith:[]};
  const reset=()=>{ A.gameSel=null;A.playerSel=null;A.tacticsOpen=null;A.flash=null;A.reveal=null;A.dynTeam=null };
  for(let y=0;y<yrs;y++){
    let g=0;
    while(A.SEA.phase!=='done'&&g++<3000){
      A.SEA.advance();
      if(A.SEA.phase!=='week')continue;
      /* sampling every seventh advance left the card-against-block group EMPTY in four of seven sports
         (0 agreements and 0 disagreements in cfb, nfl, ncaab and epl), which is the very shape this round's
         notes call the main finding. Sample every advance whose next opponent is a rival instead. */
      const ngx=A.SEA.nextGame?A.SEA.nextGame(team):null;
      const nox=ngx?(ngx.home===team?ngx.away:ngx.home):null;
      if(!nox||!isRival(team,nox))continue;
      // the block's figure against the card's, both mid-season, so the card is actually drawn
      reset(); A.view='team'; A.teamTab='overview';
      let cardH=''; try{ cardH=A.myTeamView() }catch(e){}
      const cm=strip(cardH).match(/head-to-head: (?:you lead|you trail|level) (\d+)-(\d+)/);
      if(cm){
        reset(); A.view='dyn';
        let dh=''; try{ dh=A.dynastyView() }catch(e){}
        const nx=strip(cardH).match(/Next up[^.]*?([A-Z][A-Za-z.' ]+)/);
        const ng=A.SEA.nextGame?A.SEA.nextGame(team):null;
        const nopp=ng?(ng.home===team?ng.away:ng.home):null;
        if(nopp){
          const fr=dh.split(/<div class="frow"/).slice(1).find(r=>strip(r).indexOf(nopp)>=0);
          if(fr){ const fig=(fr.match(/class="fcfp[^"]*"[^>]*>(\d+)-(\d+)(?:-(\d+))?</)||[]).slice(1);
            if(fig[0]){ fig.unshift(null) }
            if(fig[1]){ if(fig[1]===cm[1]&&fig[2]===cm[2])L.blkAgree++; else {L.blkDis++;
              if(L.dis.length<4)L.dis.push(`${lg} vs ${nopp}: card ${cm[1]}-${cm[2]}, block ${fig[1]}-${fig[2]}`)} } }
        }
      }
      // ---- the schedule rows, on the team tab
      reset(); A.view='team'; A.teamTab='overview';
      let h=''; try{ h=A.myTeamView() }catch(e){ continue }
      const srows=h.split(/<div class="srow/).slice(1);
      srows.forEach(r=>{
        const seg=strip(r.slice(0,r.indexOf('</div>')>0?undefined:undefined));
        const opp=A.NAMES.find(o=>o!==team&&seg.indexOf(o)>=0);
        if(!opp)return;
        const mark=/class="rivmark"/.test(r), cupMark=/class="rivmark sod"/.test(r);
        if(cupMark){ L.cup++; return }      // a cup tie prints its own title in this slot, by existing design
        if(isRival(team,opp)){
          L.rowsExp++;
          if(mark)L.rowsGot++; else if(L.miss.length<4)L.miss.push(lg+': '+strip(r).slice(0,90));
          if(named(team,opp)){ L.ctrl++; if(mark)L.ctrlMark++ }
        }
      });
    }
    // ---- the Rivalries block, on the dynasty tab
    reset(); A.view='dyn';
    let d=''; try{ d=A.dynastyView() }catch(e){ d='' }
    if(/>Rivalries</.test(d)){
      L.sawBlock++;
      const frows=d.split(/<div class="frow"/).slice(1);
      frows.forEach(r=>{
        const opp=A.NAMES.find(o=>o!==team&&strip(r).indexOf(o)>=0);
        if(!opp)return;
        L.blk++;
        if(/class="rivthread"/.test(r))L.thread++;
        const clip=/rivclip/.test(r);
        if(clip)L.clip++;
        /* The arithmetic that catches a thread quietly showing a part season as a whole one: where nothing was
           dropped, the per-year tallies MUST sum to the aggregate beside them. Baseball summed to 14-24 under
           an aggregate of 14-25 with no "not kept" line, which is how the broken clip test was found. */
        const yrs=[...r.matchAll(/class="rivyr[^"]*">\s*\d+\s*<b>(\d+)-(\d+)(?:-(\d+))?<\/b>/g)];
        const agg=(r.match(/class="fcfp[^"]*"[^>]*>(\d+)-(\d+)(?:-(\d+))?</)||[]).slice(1);
        if(yrs.length&&agg[0]){
          const sw=yrs.reduce((n,m)=>n+ +m[1],0), sl=yrs.reduce((n,m)=>n+ +m[2],0);
          const ok=(sw===+agg[0]&&sl===+agg[1]);
          if(clip){ if(sw<=+agg[0]&&sl<=+agg[1])L.arithOK++; else L.arithBad++ }
          else if(ok)L.arithOK++;
          else { L.arithBad++; if(L.arith.length<5)L.arith.push(`${lg} vs ${opp}: years sum ${sw}-${sl}, aggregate ${agg[0]}-${agg[1]}, no clip line`) }
        }
      });
    }
    if(y<yrs-1){ A.openOffseason(); A.commitOffseason() }
  }
  Object.keys(L).forEach(k=>{ if(T[k]!==undefined&&typeof L[k]==='number')T[k]+=L[k] });
  L.miss.forEach(x=>misses.push(x)); L.dis.forEach(x=>diss.push(x)); L.arith.forEach(x=>ariths.push(x));
  out.push(`${lg.padEnd(5)} schedule rows: ${String(L.rowsGot).padStart(3)} of ${String(L.rowsExp).padStart(3)} rival rows marked`
    +`  | block: ${String(L.blk).padStart(2)} rows, ${L.thread} with a thread, ${L.clip} clipped`
    +`  | figure agrees with the card: ${L.blkAgree}, disagrees: ${L.blkDis}`
    +(anyNamed?`  | control (named): ${L.ctrlMark} of ${L.ctrl}`:''));
  if(!L.rowsExp)fail.push(`${lg}: never reached a rival schedule row`);
  if(!L.sawBlock)fail.push(`${lg}: never drew the Rivalries block`);
  if(anyNamed&&L.ctrl&&L.ctrlMark!==L.ctrl)fail.push(`${lg}: a NAMED rivalry lost its mark (${L.ctrlMark} of ${L.ctrl}) - the control broke`);
  if(lg==='mlb'&&!L.clip)fail.push(`mlb: never reached the 25-game cap, so the clipped-year case judged nothing`);
  if(lg!=='mlb'&&L.blk&&!L.thread)fail.push(`${lg}: block drew ${L.blk} rows and no multi-season thread`);
  if(!L.blkAgree&&!L.blkDis)fail.push(`${lg}: the card-against-block group judged NOTHING here (0 and 0)`);
}
out.forEach(l=>console.log(l));
console.log(`all: ${T.rowsGot} of ${T.rowsExp} rival schedule rows marked, ${T.blk} block rows `
  +`(${T.thread} threaded, ${T.clip} clipped), figure agrees ${T.blkAgree} disagrees ${T.blkDis}, `
  +`named-rivalry control ${T.ctrlMark} of ${T.ctrl}, thread arithmetic ${T.arithOK} ok / ${T.arithBad} bad`);
if(T.blkDis)fail.push(`the block and the card disagree on ${T.blkDis} figures`);
if(T.arithBad)fail.push(`${T.arithBad} threads do not sum to the aggregate beside them`);
if(!T.arithOK)fail.push(`the thread arithmetic group judged nothing`);
/* the trap this probe already fell into once: 0 agreements and 0 disagreements passed silently, because at
   season end there is no next-up card to read a figure off. The group must have run. */
if(T.blkAgree+T.blkDis<7)fail.push(`the card-against-block group judged only ${T.blkAgree+T.blkDis} cases, so it proves nothing`);
if(T.rowsExp&&T.rowsGot<T.rowsExp)fail.push(`${T.rowsExp-T.rowsGot} rival schedule rows carry no mark`);
misses.slice(0,8).forEach(x=>console.log('  unmarked: '+x));
diss.slice(0,8).forEach(x=>console.log('  disagree: '+x));
ariths.slice(0,8).forEach(x=>console.log('  arithmetic: '+x));
if(fail.length){ fail.forEach(x=>console.log('  FAIL '+x)); console.log('MISMATCH '+fail.length); process.exit(1) }
console.log('MATCH: every rival schedule row is marked, every block figure matches the card');
