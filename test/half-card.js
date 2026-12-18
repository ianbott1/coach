/* The half-reveal card must NAME the break it is showing, and show the score at that break.
   FAILS ON THE RELEASED BUILD by design: there the card heads every sport HALFTIME, hockey included, which has no
   half, and the score is the recorded point nearest 0.38 of the final total rather than the break's own. Muse's
   17 December review caught pro basketball reading 48-53 as halftime when the second quarter ended 66-76.

   It reads THE CARD'S OWN MARKUP and checks it against a break score computed INDEPENDENTLY here from the
   ledger, never with the page's own helper: an expectation computed with the code's own formula is not a
   measurement. The card only exists while reveal==="half", which the app sets when watchMode is "never", and it
   flips to "final" on a 1500ms timer, so each card is read the moment the advance draws it.
     node test/half-card.js          DIST=. for the published root       last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||'dist';
const GAMES=[['mlb','baseball-coach-pro','Seattle',5,'AFTER FIVE'],['nba','basketball-coach-pro','Boston',2,'HALFTIME'],
             ['nhl','hockey-coach-pro','Boston',2,'SECOND INTERMISSION'],['epl','soccer-coach','Arsenal',1,'HALF TIME'],
             ['ncaab','basketball-coach','Duke',1,'HALFTIME'],['nfl','football-coach-pro','Denver',2,'HALFTIME'],
             ['cfb','football-coach','Alabama',2,'HALFTIME']];
(async()=>{ const b=await chromium.launch(); let bad=0, measured=0;
 for(const [lg,file,club,breakPer,want] of GAMES){
  const p=await b.newPage();
  await p.goto('file://'+path.resolve(__dirname,'..',DIST,file+'.html')); await p.waitForTimeout(400);
  await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
    newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchMode='never'; render() },club);
  let checked=0, wrongLabel=0, wrongScore=0, first='';
  for(let step=0;step<30&&checked<4;step++){
    const r=await p.evaluate(bp=>{
      doAdvance();
      if(reveal!=='half')return null;
      const g=typeof heroGame==='function'?heroGame():null;
      if(!g||!g.drives||!g.drives.length||g.hp==null||g.ap==null)return null;
      /* the break score, worked out HERE: the running score at the end of the break period */
      const P=(typeof GP_PER!=='undefined'&&GP_PER)?GP_PER[LEAGUE.id]:null;
      const per=(P&&typeof SEGS!=='undefined')?SEGS/P[0]:null;
      let h=0,a=0,pt=null;
      for(const d of g.drives){ if(!d)continue;
        if(d.sh!=null&&d.sa!=null){ h=d.sh; a=d.sa } else if(d.h!=null&&d.a!=null){ h=d.h; a=d.a } else continue;
        const q=(d.q!==undefined)?d.q:(per?Math.floor((d.seg||0)/per)+1:null);
        if(q!=null&&q<=bp)pt=[h,a] }
      if(h!==g.hp||a!==g.ap)return null;                      /* ledger does not reach the final: not our case */
      if(!pt||(pt[0]===g.hp&&pt[1]===g.ap))return null;       /* no usable break point: the card falls back */
      const el=document.querySelector('.hero.half'); if(!el)return null;
      const lab=el.querySelector('.hlabel'), sc=el.querySelector('.hscore');
      if(!lab||!sc)return null;
      const my=SEA.userTeam;
      return{ label:lab.textContent.replace(/·[\s\S]*$/,'').trim(),
              shown:sc.textContent.replace(/[^0-9]+/g,' ').trim(),
              mine:g.home===my?pt[0]:pt[1], theirs:g.home===my?pt[1]:pt[0] } },breakPer);
    if(!r)continue;
    checked++;
    if(r.label!==want){ wrongLabel++; if(!first)first=`labelled "${r.label}" where the break is ${want}` }
    const wantScore=`${r.mine} ${r.theirs}`;
    if(r.shown!==wantScore){ wrongScore++; if(!first)first=`showed ${r.shown.replace(' ','-')} where the ledger's ${want} score is ${r.mine}-${r.theirs}` }
  }
  await p.close();
  if(!checked){ console.log(`    ${lg.padEnd(6)} no half card reached in 30 steps, NOTHING MEASURED`); bad++; continue }
  measured++;
  const fail=wrongLabel||wrongScore;
  if(fail)bad++;
  console.log(`    ${fail?'WRONG ':'ok    '} ${lg.padEnd(6)} ${checked} cards read, ${wrongLabel} mislabelled, ${wrongScore} wrong score${first?'   ('+first+')':''}`);
 }
 await b.close();
 console.log(bad?`MISMATCH ${bad} of ${GAMES.length} games name or score their break wrongly`
                :`MATCH every game names its own break and shows the score at it (${measured} games)`);
 process.exit(bad?1:0) })();
