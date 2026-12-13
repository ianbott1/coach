/* Round 151 build 1: draft night's room lines.
   The room says what the picks MEAN for you: a man off your board taken, a run at a
   position, or failing both, who just went.

   HOW THIS TEST FAILS. The room is UNGATED (Ian, 12 December 2026), so there is no engine
   to turn it off and an engine axis would prove nothing. It fails on the PUBLISHED build
   instead, where no .dnsay exists at all: run it with DIST=<a dir holding the published
   pages> and every group reports 0 and the run exits non-zero.

   The board is CONSTRUCTED, per CLAUDE.md: a board of men still available can never be
   raided, and the first version of this probe built exactly that and reported a working
   feature as dead. Here the board is seeded with men the draft has already taken.  */
const path=require('path');
const {load}=require('./harness.js');
const DIST=process.env.DIST||'dist';
const CASES=[['football-coach-pro.html','Kansas City','nfl'],
             ['hockey-coach-pro.html','Boston','nhl'],
             ['basketball-coach-pro.html','Boston','nba'],
             ['baseball-coach-pro.html','Seattle','mlb']];
let G={raid:0,count:0,run:0,fallback:0,plural:0,arrives:0,waits:0,skip:0}, bad=[], reached=0;
const say=(...a)=>console.log(...a);
for(const [file,team,lg] of CASES){
  let A;
  try{ A=load({file:path.resolve(DIST,file),
    expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','dnOn','dnState','dnTeam','dnRoomLines','draftNightHTML','ENGINE_V','LEAGUE']}) }
  catch(e){ bad.push(`${lg}: load failed ${e.message}`); continue }
  A.newDynasty(team,5,'T');
  let n=0;
  while(n<500&&!(A.S.off&&A.S.off.picks)){ try{ A.doAdvance() }catch(e){ break } n++;
    let g=0; while(A.live&&!A.live.done&&g<9000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
  if(!(A.S.off&&A.S.off.picks)){ bad.push(`${lg}: never reached a summer in ${n} advances`); continue }
  if(!A.dnOn()){ say(`  ${lg}: no draft in this game, skipped`); continue }
  reached++;
  const D=A.dnState(), P=A.S.off.picks, taken=(D.picks||[]).map(d=>d.pid);
  if(taken.length<2){ bad.push(`${lg}: only ${taken.length} picks before yours, cannot build the case`); continue }
  const avail=(D.prospects||[]).filter(p=>!p.taken).map(p=>p.pid);

  /* ROUND 151: the room only speaks about picks that have ARRIVED, which is the point of
     the staging. So reveal the batch before reading its lines, or every group reports 0 on
     a build where the room works. (It did exactly that the first time: raid, count,
     fallback and plural all fell to 0 together, which is the signature of a precondition,
     not four separate faults.) */
  /* Set the cursor the way the VIEW does, not with a sentinel: draftNightHTML keys
     S.dnRev to the batch's last pick and resets to k:0 whenever the key does not match,
     so {key:9e9} was silently overwritten and every group still read a closed room. Draw
     once to let the view key it, then open it. */
  A.draftNightHTML();
  if(A.S.dnRev)A.S.dnRev.k=9999;
  /* case 1: a man who WAS taken sits top of your board */
  P.board=[taken[1],avail[0],taken[0],avail[1]].filter(x=>x!=null);
  let h=A.draftNightHTML();
  let lines=(h.match(/<div class="dnsay">([\s\S]*?)<\/div>/g)||[]).map(x=>x.replace(/<[^>]*>/g,'').trim());
  const top=lines.find(x=>/top of your board/.test(x));
  if(top){ G.raid++ } else bad.push(`${lg}: a drafted man was top of the board and the room did not say so; lines: ${JSON.stringify(lines)}`);
  const cnt=lines.find(x=>/off your board/.test(x)&&/are gone/.test(x));
  if(cnt){ G.count++;
    /* nOf takes its plural third: "2 mans" shipped once and a count would have passed it */
    if(/\d+ mans\b/.test(cnt))bad.push(`${lg}: plural is wrong: "${cnt}"`); else G.plural++ }
  else bad.push(`${lg}: two board men were gone and the room drew no count line; lines: ${JSON.stringify(lines)}`);

  /* case 2: no board at all, so the room must still say who just went */
  P.board=[];
  h=A.draftNightHTML();
  lines=(h.match(/<div class="dnsay">([\s\S]*?)<\/div>/g)||[]).map(x=>x.replace(/<[^>]*>/g,'').trim());
  const fb=lines.find(x=>/#\d+/.test(x));
  if(fb)G.fallback++; else bad.push(`${lg}: with no board the room said nothing; lines: ${JSON.stringify(lines)}`);

  /* case 3: a run, CONSTRUCTED, fed straight to the renderer.
     The obvious version of this mutated dnState().picks and rendered the page, and it
     reported 0 in all four sports on a build where the run works. MEASURED why: dnState()
     builds a NEW object on every call (dnState()!==dnState()), so draftNightHTML re-reads
     its own copy and no mutation of a throwaway can reach it. So hand the renderer the
     picks directly, which exercises the same code the page runs. */
  const picks=D.picks||[];
  if(typeof A.dnRoomLines!=='function'){ bad.push(`${lg}: no dnRoomLines on this build`) }
  else if(picks.length>=3){
    /* baseball has only 4 picks before yours, so a flat >=5 could not construct the case
       there and the group failed on a build where the run works. Take what the sport has
       (dnRun reads a tail of five) and force its last three to one position. */
    const n=Math.min(5,picks.length);
    const fake=picks.slice(0,n).map((d,i)=>Object.assign({},d,{p:i>=n-3?picks[0].p:d.p}));
    let rh=''; try{ rh=A.dnRoomLines(D,A.dnTeam?A.dnTeam():null,fake,[]) }catch(e){ bad.push(`${lg}: dnRoomLines threw ${e.message}`) }
    const rl=(rh.match(/<div class="dnsay">([\s\S]*?)<\/div>/g)||[]).map(x=>x.replace(/<[^>]*>/g,'').trim());
    const run=rl.find(x=>/It is a run/.test(x));
    if(run)G.run++; else bad.push(`${lg}: three of five picks shared a position and no run was called; lines: ${JSON.stringify(rl)}`);
  } else bad.push(`${lg}: only ${picks.length} picks before yours, fewer than the three a run needs`);
  /* ROUND 151: the picks ARRIVE. Before, a CSS fade put every name in the DOM at once.
     Three claims: they come one at a time, the board waits its turn, and Skip lands on
     the identical end state (which is what makes the ceremony safe to skip). */
  { const t2=A.dnTeam?A.dnTeam():null;
    const mine=(D.picks||[]).filter(d=>d.team===t2);
    const lastMine=mine.length?mine[mine.length-1].overall:0;
    const since=(D.picks||[]).filter(d=>d.overall>lastMine&&d.team!==t2);
    const rows=h=>(h.match(/class="dnline/g)||[]).length;
    const clock=h=>/You're on the clock/.test(h);
    if(since.length<2){ bad.push(`${lg}: only ${since.length} picks before yours, cannot measure an arrival`) }
    else{
      A.S.dnRev={key:since[since.length-1].overall,k:0};
      const first=A.draftNightHTML();
      if(rows(first)===0&&!clock(first))G.waits++;
      else bad.push(`${lg}: at k=0 the screen drew ${rows(first)} rows, on-the-clock ${clock(first)}`);
      /* Every revealed pick is DRAWN: the older ones sit inside a collapsed <details>, but
         they keep the dnline class, so the count is the revealed count and not a capped
         six. The first version expected min(6,i+1) and so passed in pro football, where
         six picks make the two the same, and failed in basketball's twelve. The fold
         hides rows from the eye, not from the markup. */
      const seq=[];
      for(let i=1;i<=since.length;i++){ A.S.dnRev.k=i; seq.push(rows(A.draftNightHTML())) }
      const climbs=seq.every((v,i)=>v===i+1);
      if(climbs)G.arrives++; else bad.push(`${lg}: rows went ${seq.join(',')} for ${since.length} picks`);
      A.S.dnRev.k=9999; const sk=A.draftNightHTML();
      if(rows(sk)===since.length&&clock(sk))G.skip++;
      else bad.push(`${lg}: after Skip, ${rows(sk)} rows for ${since.length} picks and on-the-clock ${clock(sk)}`);
    } }
  say(`  ${lg}: engine ${A.ENGINE_V}, ${taken.length} picks before yours, room and arrival checked`);
}
say(`  groups: raid ${G.raid}, count ${G.count}, plural ${G.plural}, fallback ${G.fallback}, run ${G.run}, arrives ${G.arrives}, waits ${G.waits}, skip ${G.skip}`);
const empty=Object.keys(G).filter(k=>!G[k]);
if(!reached){ say('MISMATCH: no sport reached a draft'); process.exit(1) }
if(empty.length){ say(`MISMATCH: ${empty.join(', ')} never ran, so ${empty.length>1?'those groups assert':'that group asserts'} nothing`); process.exit(1) }
if(bad.length){ say('MISMATCH'); bad.slice(0,8).forEach(x=>say('  FAIL '+x)); process.exit(1) }
say('MATCH');
