/* round 172: what a kept season would cost, per sport. The save already runs 1.2 to 2.15 MB and localStorage is
   commonly 5 MB, so the archive's size decides its design.
     node tools/measure/archive-cost.js [page] [team]      last line: the per-season cost */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'baseball-coach-pro.html', team=process.argv[3]||'Seattle';
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   let g=0; while(SEA.phase!=='done'&&g++<500){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   if(SEA.phase!=='done')return {err:'season not done'};
   const size=o=>{ try{ return JSON.stringify(o).length }catch(e){ return -1 } };
   const sched=SEA.sched||[];
   // how much of the schedule is a PLAYED result with a score
   let played=0, withDrives=0;
   /* SEA.sched is a FLAT array of games, each with .week (80_season.js:477 gamesFor filters g.week===step).
      An earlier version of this tool assumed steps were arrays and threw. */
   const flat=sched.slice();
   flat.forEach(g2=>{ if(g2&&g2.hp!==undefined)played++; if(g2&&g2.drives&&g2.drives.length)withDrives++ });
   return { year:SEA.year, games:flat.length, played:played, withDrives:withDrives,
            sched:size(sched), plans:size(S.plans), playedMap:size(S.played),
            rp:(SEA._rp?SEA._rp.size:0), rpBytes:size(SEA._rp?[...SEA._rp]:[]),
            wholeS:size(S), seasonSeed:S.seasonSeed,
            /* the real archive candidate: a season is RECOMPUTED from its seed against the universe as it stood at
               that season's start. S.uStart is exactly that snapshot, and the summer commit overwrites it. */
            uStart:size(S.uStart), uNow:size(typeof U!=="undefined"?U:null),
            histOne:size((S.history||[])[0]||null),
            /* a replay of ONE game needs the two teams as they stood, not the whole universe. If a roster is cheap,
               an archive of the user's own games is affordable where a universe snapshot a season is not. */
            teams:(()=>{ try{ return Object.keys(SEA.roster||{}).length }catch(e){ return 0 } })(),
            oneRoster:(()=>{ try{ const k=Object.keys(SEA.roster)[0]; return size(SEA.roster[k]) }catch(e){ return -1 } })(),
            myGames:(()=>{ try{ return (SEA.sched||[]).filter(g=>g.home===S.myTeam||g.away===S.myTeam).length }catch(e){ return -1 } })() }; }, team);
 if(r.err){ console.log('  FAIL '+r.err); await b.close(); return }
 const kb=n=>(n/1024).toFixed(1)+' KB';
 console.log(`  ${process.argv[2]}  season ${r.year}`);
 console.log(`    games in the schedule        ${r.games} (${r.played} with a score, ${r.withDrives} carrying drives)`);
 console.log(`    SEA.sched                   ${kb(r.sched)}`);
 console.log(`    S.plans                     ${kb(r.plans)}`);
 console.log(`    S.played                    ${kb(r.playedMap)}`);
 console.log(`    SEA._rp (${r.rp} keys)      ${kb(r.rpBytes)}`);
 console.log(`    whole save S                ${kb(r.wholeS)}`);
 console.log(`    a season kept = sched+plans+played+rp = ${kb(r.sched+r.plans+r.playedMap+r.rpBytes)}`);
 console.log(`    S.uStart (the season-start universe)  ${kb(r.uStart)}`);
 console.log(`    U now                                 ${kb(r.uNow)}`);
 console.log(`    one history entry                     ${kb(r.histOne)}`);
 console.log(`    SEED-ARCHIVE per season = uStart+plans = ${kb(r.uStart+r.plans)}`);
 console.log(`    teams ${r.teams}, one roster ${kb(r.oneRoster)}, the user's own games ${r.myGames}`);
 console.log(`    MY-GAMES ARCHIVE per season = (own + opponents) rosters + plans = ${kb(r.oneRoster*(r.myGames+1)+r.plans)}`);
 await b.close();
})();
