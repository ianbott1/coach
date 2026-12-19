/* round 172: Grokbot's item 5, "one injury truth, identical on hub, roster and player page", with "all four pro games
   show nothing on the player page". 93_people.js owns playerView and contains exactly one "inj", a comment about
   playoffs, so the player page looks blank on ALL SEVEN and not only the pro four. This asks the page itself.
     node tools/measure/inj-surfaces.js [page] [team]      last line: the three answers for one man */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'football-coach-pro.html', team=process.argv[3]||'Kansas City';
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   // advance until someone of mine is actually hurt
   let found=null, steps=0;
   while(steps++<400){
     const act=(SEA.talent&&SEA.talent.active)?SEA.talent.active(S.myTeam):[];
     if(act.length){ found=act[0]; break }
     if(SEA.phase==='done')break;
     doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
   }
   if(!found)return {err:'no injury appeared in '+steps+' steps'};
   const R=SEA.roster[S.myTeam], man=R[found.idx];
   if(!man)return {err:'injury at slot '+found.idx+' has no man on the roster'};
   // 1. what the badge helper says, the one source of truth
   let badge=null; try{ badge='OUT '+outFor(found.w,S.myTeam) }catch(e){ badge='threw '+e.message }
   // 2. what the ROSTER screen on the page actually prints for him
   view='team'; try{ if(typeof teamTab!=='undefined')teamTab='depth' }catch(e){}
   playerSel=null; gameSel=null; render();
   const hostTxt=()=>((document.getElementById('view')||document.getElementById('app')||document.body).innerText||'');
   const rosterTxt=hostTxt();
   const rosterShows=/OUT\s/i.test(rosterTxt);
   // 3. what HIS OWN PAGE says
   playerSel={team:S.myTeam,name:man.n}; render();
   const pageTxt=hostTxt();
   const pageShows=/\bOUT\b|out for the season|injur/i.test(pageTxt);
   return { year:SEA.year, step:SEA.step, name:man.n, idx:found.idx, w:found.w, badge:badge,
            rosterShowsAnyOut:rosterShows,
            rosterHasHisBadge:(()=>{ const i=rosterTxt.indexOf(man.n); if(i<0)return 'his name is not on the roster screen';
              return /OUT\s/i.test(rosterTxt.slice(i,i+160)) })(),
            playerPageShows:pageShows,
            playerPageHead:pageTxt.slice(0,160).replace(/\n/g,' / ') }; }, team);
 if(r.err){ console.log('  FAIL '+r.err); await b.close(); return }
 console.log(`  ${process.argv[2]}  ${r.year}, step ${r.step}`);
 console.log(`    the injured man          ${r.name} (roster slot ${r.idx}, ${r.w} to run)`);
 console.log(`    outFor(), the one truth  ${r.badge}`);
 console.log(`    roster screen shows OUT  ${r.rosterShowsAnyOut}`);
 console.log(`    and beside HIS name      ${r.rosterHasHisBadge}`);
 console.log(`    HIS OWN PAGE shows it    ${r.playerPageShows}`);
 console.log(`    his page starts          "${r.playerPageHead}"`);
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close();
})();
