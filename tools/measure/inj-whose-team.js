/* round 172: test/inj-player-page.js found NO injured man on the player's own baseball club in a whole season, while
   9 men were hurt across the other 29 clubs. One season and one club is a single sample, so this counts absences on
   the user's club against everyone else's, per step, over a full season.
     node tools/measure/inj-whose-team.js [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'baseball-coach-pro.html', team=process.argv[3]||'Seattle';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1100,height:900}});
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='none'; render();
   const my=S.myTeam;
   let stepsRun=0, mineEver=0, mineStepsWithOne=0, othersPeak=0, othersStepsWithOne=0, samples=0;
   const everMine=new Set(), everOthers=new Set();
   while(stepsRun++<600){
     try{
       const a=SEA.talent.active(my); a.forEach(e=>everMine.add(e.idx+'@'+SEA.step));
       if(a.length){ mineStepsWithOne++; mineEver=Math.max(mineEver,a.length) }
       let others=0;
       (NAMES||[]).forEach(x=>{ if(x===my)return; const l=SEA.talent.active(x);
         others+=l.length; l.forEach(e=>everOthers.add(x+'#'+e.idx+'@'+SEA.step)) });
       if(others)othersStepsWithOne++;
       othersPeak=Math.max(othersPeak,others);
       samples++;
     }catch(e){}
     if(SEA.phase==='done')break;
     doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
   }
   return { teams:(NAMES||[]).length, samples:samples, endStep:SEA.step, phase:SEA.phase,
            myClubAbsenceEvents:everMine.size, myPeakAtOnce:mineEver, stepsWhereMineHurt:mineStepsWithOne,
            otherClubsAbsenceEvents:everOthers.size, othersPeakAtOnce:othersPeak, stepsWhereOthersHurt:othersStepsWithOne,
            perClubOthers:+((everOthers.size/Math.max(1,((NAMES||[]).length-1))).toFixed(2)) }; }, team);
 console.log(`  ${page}  ${r.teams} clubs, ${r.samples} steps sampled, ended step ${r.endStep} (${r.phase})`);
 console.log(`    YOUR club, absence-steps      ${r.myClubAbsenceEvents}   (peak ${r.myPeakAtOnce} at once, hurt on ${r.stepsWhereMineHurt} steps)`);
 console.log(`    every OTHER club, same count  ${r.otherClubsAbsenceEvents}   (peak ${r.othersPeakAtOnce} at once, someone hurt on ${r.stepsWhereOthersHurt} steps)`);
 console.log(`    per other club                ${r.perClubOthers}   <-- what YOUR club should look like if nothing favours you`);
 await b.close(); })();
