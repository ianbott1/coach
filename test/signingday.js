/* Round 151 build 2: signing day in the two college games.

   HOW THIS FAILS: on the PUBLISHED build there is no signingOn at all, so every group
   reports 0 and the run exits non-zero. Run with DIST=<dir of published pages>.

   It also asserts the two faults that reading the rendered strings caught, because a
   count would have passed both: the plural ("19 mans signed") and the room saying
   something about every man, which read as a template rather than a night. */
const path=require('path');
const {load}=require('./harness.js');
const DIST=process.env.DIST||'dist';
const CASES=[['football-coach.html','Alabama','cfb'],['basketball-coach.html','Duke','ncaab'],
             ['soccer-coach.html','Arsenal','epl']];
let G={fires:0,named:0,paced:0,rationed:0,plural:0,identical:0,market:0}, bad=[];
const say=(...a)=>console.log(...a);
for(const [file,team,lg] of CASES.filter(c=>!process.argv[2]||process.argv.slice(2).includes(c[2]))){   /* node test/signingday.js nfl ... : one league at a time, side by side */
  let A;
  try{ A=load({file:path.resolve(DIST,file),
    expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','LEAGUE','commitOffseason','signingOn','signingHTML','signingAdvance','signingCapture']}) }
  catch(e){ bad.push(`${lg}: load failed ${e.message}`); continue }
  if(typeof A.signingOn!=='function'){ bad.push(`${lg}: no signingOn on this build`); continue }
  A.newDynasty(team,5,'T');
  let n=0;
  while(n<500&&!A.S.off){ try{ A.doAdvance() }catch(e){ break } n++;
    let g=0; while(A.live&&!A.live.done&&g<9000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
  if(!A.S.off){ bad.push(`${lg}: no summer in ${n} advances`); continue }
  const rosterBefore=((A.SEA.roster||{})[A.S.myTeam]||[]).map(p=>p.n).slice();
  A.commitOffseason();
  const Gs=A.S.sign;
  if(!Gs||!Gs.men||!Gs.men.length){ bad.push(`${lg}: signing day did not fire after a commit`); continue }
  G.fires++;
  /* the men are real. Arrivals are on the roster now; departures must NOT be, which is
     the half a class-only reveal would miss. Soccer's window moves men both ways. */
  const now=((A.SEA.roster||{})[Gs.team]||[]).map(p=>p.n);
  const ins=Gs.men.filter(m=>!m.out), outs=Gs.men.filter(m=>m.out);
  const missing=ins.filter(m=>now.indexOf(m.n)<0);
  const stayed=outs.filter(m=>now.indexOf(m.n)>=0);
  if(!missing.length&&!stayed.length)G.named++;
  else bad.push(`${lg}: ${missing.length} arrivals absent, ${stayed.length} departures still on the roster`);
  if(lg==='epl'){
    const html0=A.signingHTML();
    if(!/Deadline day/i.test(html0))bad.push(`${lg}: the market screen is not called Deadline day`);
    else if(!outs.length)bad.push(`${lg}: a window with no departures; the OUT half is unmeasured`);
    else G.market++;
  } else { if(outs.length)bad.push(`${lg}: a class should not carry departures`); else G.market++ }
  /* paced: one name per press, and the screen names exactly as many as have been revealed */
  let okPace=true;
  for(let k=1;k<=Gs.men.length;k++){
    A.signingAdvance(false);
    if(Gs.at!==k){ okPace=false; bad.push(`${lg}: press ${k} left at=${Gs.at}`); break }
    const H=A.signingHTML(), rows=(H.match(/class="sgrow(?! sggrp)/g)||[]).length+(H.match(/class="sgr"/g)||[]).length;   /* the last press gathers the quiet ones in a line a position */
    if(rows!==k){ okPace=false; bad.push(`${lg}: ${k} revealed but ${rows} rows drawn`); break }
  }
  if(okPace)G.paced++;
  /* rationed: a room that speaks for every man is a template. At most half, and never
     the same sentence twice. */
  const html=A.signingHTML();
  const says=(html.match(/<div class="sgsay">([\s\S]*?)<\/div>/g)||[]).map(x=>x.replace(/<[^>]*>/g,'').trim());
  const uniq=new Set(says);
  /* The ration has a deliberate FLOOR of two beats: a deadline day of one in and one out
     that says nothing about either is an empty screen, and a quiet window is honestly
     quiet. So the ceiling is max(2, half), and the guards that actually stop a template
     are the cap of six and the distinctness check. The first threshold was a flat half,
     which failed soccer's two-man window on a build that was right. */
  const ceiling=Math.max(2,Math.ceil(Gs.men.length/2));
  if(says.length&&says.length<=ceiling&&says.length<=6&&uniq.size===says.length)G.rationed++;
  else bad.push(`${lg}: ${says.length} lines for ${Gs.men.length} men (ceiling ${ceiling}), ${uniq.size} distinct: ${JSON.stringify(says.slice(0,4))}`);
  /* the plural, which shipped wrong twice in one evening */
  if(/\b\d+ mans\b/.test(html))bad.push(`${lg}: plural is wrong in "${(html.match(/[^>]*\bmans\b[^<]*/)||[])[0]}"`);
  else G.plural++;
  /* showing the lot at once must give the identical class: the reveal is display */
  const all=Gs.men.map(m=>m.n).join('|');
  Gs.at=0; A.signingAdvance(true);
  if(Gs.men.map(m=>m.n).join('|')===all&&Gs.at===Gs.men.length)G.identical++;
  else bad.push(`${lg}: revealing all changed the class`);
  say(`  ${lg}: class of ${Gs.men.length}, room spoke ${says.length} times`);
}
say(`  groups: fires ${G.fires}, named ${G.named}, paced ${G.paced}, rationed ${G.rationed}, plural ${G.plural}, identical ${G.identical}, market ${G.market}`);
const empty=Object.keys(G).filter(k=>!G[k]);
if(empty.length){ say(`MISMATCH: ${empty.join(', ')} never ran, so nothing is asserted there`); process.exit(1) }
if(bad.length){ say('MISMATCH'); bad.slice(0,8).forEach(x=>say('  FAIL '+x)); process.exit(1) }
say('MATCH');
