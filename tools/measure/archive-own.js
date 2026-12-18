/* round 172: the real archive unit. gamePageGame (99_app.js:1904) resolves a game page out of SEA.weeks[w].games and
   postGames(), NOT SEA.sched, so what an archive must keep is the user's own PLAYED games from there.
     node tools/measure/archive-own.js [page] [team]        last line: the per-season cost */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'football-coach.html', team=process.argv[3]||'Alabama';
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
   const my=S.myTeam, mine=[], all=[];
   const weeks=SEA.weeks||[];
   weeks.forEach((W,wi)=>{ if(!W||!W.games)return; W.games.forEach(x=>{ if(x&&x.hp!==undefined){ all.push(x);
     if(x.home===my||x.away===my)mine.push(Object.assign({_w:wi},x)) } }) });
   let post=[]; try{ post=postGames().filter(x=>x&&x.hp!==undefined&&(x.home===my||x.away===my)) }catch(e){}
   const withDrives=mine.filter(x=>x.drives&&x.drives.length).length;
   /* every own game already carries its drives, which is what the scrubber reads
      ([data-gpwatch]: G.g.drives?G.g:replayGame(...)), so the archive needs no replay. That is also the whole cost,
      so size the cheap tier: the same games with drives dropped, which opens the page but loses the scrubber. */
   const strip=x=>{ const y=Object.assign({},x); delete y.drives; return y };
   const mineNoDrives=mine.map(strip), postNoDrives=post.map(strip);
   const keys=mine.length?Object.keys(mine[0]).sort():[];
   return { year:SEA.year, weeks:weeks.length, allPlayed:all.length, mine:mine.length, post:post.length,
            withDrives:withDrives, oneGame:mine.length?size(mine[0]):-1,
            mineBytes:size(mine), postBytes:size(post), allBytes:size(all),
            mineNoDrivesBytes:size(mineNoDrives)+size(postNoDrives),
            keys:keys.join(','), wholeS:size(S) }; }, team);
 if(r.err){ console.log('  FAIL '+r.err); await b.close(); return }
 const kb=n=>(n/1024).toFixed(1)+' KB';
 console.log(`  ${process.argv[2]}  season ${r.year}, ${r.weeks} weeks`);
 console.log(`    played games in the league   ${r.allPlayed}  (${kb(r.allBytes)})`);
 console.log(`    the user's own played games  ${r.mine} regular + ${r.post} post, ${r.withDrives} carrying drives`);
 console.log(`    one game object              ${kb(r.oneGame)}`);
 console.log(`    OWN-GAMES ARCHIVE a season   ${kb(r.mineBytes+r.postBytes)}`);
 console.log(`    SCORES-ONLY a season         ${kb(r.mineNoDrivesBytes)}  (page opens, no scrubber)`);
 console.log(`    whole save now               ${kb(r.wholeS)}`);
 console.log(`    so 20 seasons cost ${(20*(r.mineBytes+r.postBytes)/1048576).toFixed(2)} MB with the scrubber, or ${(20*r.mineNoDrivesBytes/1048576).toFixed(2)} MB without`);
 console.log(`    a game's fields: ${r.keys}`);
 await b.close();
})();
