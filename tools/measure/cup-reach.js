/* round 147. Muse's acceptance test 4, asked AT SEASON START, which is where she was: "From the hub at season
   start. Pass: the FA Cup shows a draw, a fixture and a bracket; a cup match is playable; and the season
   objective names a round that appears on the schedule."

   This exists because my own lcup-screen.js passed 14 of 14 while she could find no cup at all. That probe
   walks 400 advances before it renders, so it only ever read a FINISHED season: the one state a new player is
   never in. This one reads the hub and the cup screens at step 0, after one advance and after four, for a
   third-tier club and a top-flight one, because the two reviewers differed in BOTH club tier and when they
   looked and the reports cannot separate those.

   Groups are counted and an empty group FAILS, per CLAUDE.md: a group that might not reach its case must not
   pass silently.
     DIST=. node tools/measure/cup-reach.js      (the released build: must FAIL)
     node tools/measure/cup-reach.js             (this build: must pass)
   last line: CUPREACH <pass> of <n> over <cells> cells */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const CLUBS=(process.env.CLUBS||'Barnsley,Aston Villa').split(',');
const STEPS=[0,1,4];
const G={};                       // group -> {n, pass, notes[]}
const ck=(g,w,c,got)=>{ const x=G[g]=G[g]||{n:0,pass:0,notes:[]}; x.n++;
  if(c)x.pass++; else x.notes.push(w+'  got: '+String(got).replace(/\s+/g,' ').slice(0,150)) };
let cells=0;
for(const club of CLUBS){
  for(const upto of STEPS){
    const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive',
      'myTeamView','cupsAheadHTML','lcupView','cupView','eplRankingView','LCUP_ROUNDS','CUP_ROUNDS',
      'DIVS','CONF','lcupEntrants','cupEntrants']});
    let ok=true; try{ A.newDynasty(club,5,'Reach') }catch(e){ ok=false; ck('setup','a career in '+club+' starts',false,e.message) }
    if(!ok)continue;
    for(let i=0;i<upto;i++){ if(A.SEA.phase!=='week')break; A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
    const tier=(()=>{ try{ return A.DIVS[A.CONF[club]].tier }catch(e){ return '?' } })();
    const cell=club+' (tier '+tier+') at step '+A.SEA.step;
    cells++;
    // what the hub actually says
    let panel='',hub='';
    try{ panel=A.cupsAheadHTML?A.cupsAheadHTML():'(no such function on this build)' }catch(e){ panel='THREW '+e.message }
    try{ hub=A.myTeamView() }catch(e){ hub='THREW '+e.message }
    ck('hub renders',cell+': the hub renders',hub.indexOf('THREW')<0,hub);
    // G1/G2: each domestic cup named on the hub WITH a week number
    const says=(re)=>re.test(panel)||re.test(hub);
    ck('carabao on the hub',cell+': the hub names the Carabao Cup',says(/Carabao Cup/),panel);
    ck('carabao week on the hub',cell+': and the week its next round falls on',
      /Carabao Cup[\s\S]{0,220}?week \d+/.test(panel)||/Carabao Cup[\s\S]{0,220}?week \d+/.test(hub),panel);
    ck('fa cup on the hub',cell+': the hub names the FA Cup',says(/FA Cup/),panel);
    ck('fa cup week on the hub',cell+': and the week its next round falls on',
      /FA Cup[\s\S]{0,220}?week \d+/.test(panel)||/FA Cup[\s\S]{0,220}?week \d+/.test(hub),panel);
    // G3: a cup row opens the cup
    ck('the row opens the cup',cell+': a hub cup row is a link to that competition',
      /data-go="cup:(LCUP|CUP|EURO)"/.test(panel)||/data-go="cup:/.test(hub),panel);
    // G4: the cup screen itself carries a bracket or a road at this step
    let lv='',cv='';
    try{ lv=A.lcupView() }catch(e){ lv='THREW '+e.message }
    try{ cv=A.cupView() }catch(e){ cv='THREW '+e.message }
    ck('cup screens render',cell+': both cup screens render',lv.indexOf('THREW')<0&&cv.indexOf('THREW')<0,lv+' | '+cv);
    ck('carabao shows a shape',cell+': the Carabao screen shows a bracket or a road',
      /class="bracket"/.test(lv)||/Your road/.test(lv),'len '+lv.length);
    // G5: nothing on any of these screens prints an undefined rank
    const all=panel+hub+lv+cv+(()=>{ try{ return A.eplRankingView() }catch(e){ return '' } })();
    ck('no undefined on screen',cell+': no "undefined" reaches the screen',!/undefined/.test(all),
      (all.match(/.{40}undefined.{40}/)||[''])[0]);
  }
}
let n=0,pass=0,bad=[];
Object.keys(G).sort().forEach(k=>{ const x=G[k]; n+=x.n; pass+=x.pass;
  console.log('  '+(x.pass===x.n?'ok  ':'FAIL')+' '+k+': '+x.pass+' of '+x.n);
  x.notes.slice(0,4).forEach(s=>console.log('        '+s));
  if(x.n===0)bad.push(k+' EMPTY'); if(x.pass!==x.n)bad.push(k) });
if(!cells)bad.push('no cells ran at all');
console.log('CUPREACH '+pass+' of '+n+' over '+cells+' cells'+(bad.length?('  FAILING: '+bad.join(', ')):'  ALL PASS'));
process.exit(bad.length?1:0);
