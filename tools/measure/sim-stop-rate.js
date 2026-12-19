/* round 172, Grokbot's item 4: "calm 'A big game is next', which fired almost every week from week 12" (pro
   football), and the same on baseball. A warning that fires every week is not a warning.
   The trigger, 99_app.js:4624: stops when weekWeight(step)>=3 or the game is a cup or title game. weekWeight
   (4487) returns 3 for a named rival, a rival COACH, or any opponent inside LEAGUE.bigTop in the rankings, so in a
   32-club league a good side's divisional run late on is mostly top-ten opponents.
   This counts, per step of a real season: would the big-game stop fire, and why.
     node tools/measure/sim-stop-rate.js [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'football-coach-pro.html', team=process.argv[3]||'Kansas City';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='none'; render();
   const my=S.myTeam, rows=[];
   let g=0;
   while(g++<400&&SEA.phase==='week'){
     const w=SEA.step;
     const mine=(SEA.gamesFor?SEA.gamesFor(my,w):SEA.sched.filter(x=>x.week===w&&(x.home===my||x.away===my)));
     if(mine.length){
       const gm=mine[0], opp=gm.home===my?gm.away:gm.home;
       let ww=null; try{ ww=weekWeight(w) }catch(e){ ww='threw' }
       const rk=(()=>{ try{ return SEA.poll.rankMap()[opp] }catch(e){ return null } })();
       const riv=(()=>{ try{ return !!LEAGUE.rivals.name(my,opp) }catch(e){ return null } })();
       const cupOrTitle=mine.some(x=>x.cup||x.title);
       rows.push({w:w, opp:opp, ww:ww, rank:rk, rival:riv, cup:cupOrTitle,
                  fires:(ww>=3||cupOrTitle)});
     }
     doAdvance();
     let n=0; while(live&&!live.done&&n++<6000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
   }
   return {rows:rows, weeks:LEAGUE.weeks, bigTop:(LEAGUE.bigTop||(typeof RANK_TOP!=='undefined'?RANK_TOP:null)),
           clubs:(NAMES||[]).length, year:SEA.year}; }, team);
 const fired=r.rows.filter(x=>x.fires);
 console.log(`  ${page}  ${r.year}, ${r.clubs} clubs, bigTop ${r.bigTop}, ${r.rows.length} of your games`);
 console.log(`    the big-game stop would fire on ${fired.length} of ${r.rows.length} (${Math.round(100*fired.length/Math.max(1,r.rows.length))}%)`);
 const why=k=>fired.filter(k).length;
 console.log(`      because a named rival        ${why(x=>x.rival)}`);
 console.log(`      because a top-${r.bigTop} opponent   ${why(x=>!x.rival&&x.rank!=null&&x.rank<=r.bigTop)}`);
 console.log(`      because a cup or title game ${why(x=>x.cup)}`);
 console.log(`      other (rival coach etc)      ${why(x=>!x.rival&&x.cup!==true&&!(x.rank!=null&&x.rank<=r.bigTop))}`);
 const late=r.rows.filter(x=>x.w>=12), lateF=late.filter(x=>x.fires);
 console.log(`    from week 12 on: ${lateF.length} of ${late.length} games fire  <-- his "almost every week"`);
 console.log(`    the run: ${r.rows.map(x=>x.fires?'X':'.').join('')}`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
