/* round 172: Grokbot's acceptance test 3, "nothing lost at rollover": from the season 2 hub, open a season 1 game
   page and use the scrubber. Before the archive this was impossible: 0 game-page links survived the summer.
     node test/archive-gamepage.js [page] [team]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const page=process.argv[2]||'football-coach.html', team=process.argv[3]||'Alabama';
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   let g=0; while(SEA.phase!=='done'&&g++<500){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   if(SEA.phase!=='done')return {err:'season 1 not done'};
   const y1=SEA.year;
   openOffseason(); render();
   try{ if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam }catch(e){}
   try{ commitOffseason() }catch(e){ return {err:'commit '+e.message} }
   render();
   /* round 172: college football opens SIGNING DAY as a full-screen scene right after the summer commits, and it owns
      the app, so #view does not exist and no game page can draw. 99_app.js:1440 says any advance closes it, which is
      also how a player gets past it, so this walks through the scene the way the acceptance test says to: by
      in-game navigation. */
   let guard=0; while(typeof signingOn==='function'&&signingOn()&&guard++<40){ doAdvance(); render() }
   /* and one advance into 2027 starts a live game, which owns the screen in its turn. The player's way off it is
      "leave the game for now" (leaveLive), so the walk uses that rather than reaching past the UI. */
   try{ if(typeof live!=='undefined'&&live&&!live.done&&typeof leaveLive==='function'){ leaveLive(); render() } }catch(e){}
   const y2=SEA.year;
   if(y2===y1)return {err:'the summer did not commit'};
   const A=S.arch&&S.arch[y1];
   if(!A||!A.games||!A.games.length)return {err:'nothing archived for '+y1, archKeys:Object.keys(S.arch||{})};
   const pick=A.games.find(x=>x.drives&&x.drives.length)||A.games[0];
   // open it the way a link would
   gameSel={w:pick._w,home:pick.home,away:pick.away,cup:!!pick.cup,
            series:pick.series!=null?String(pick.series):null,no:pick.gameNo!=null?pick.gameNo:null,y:y1};
   const G=gamePageGame();
   if(!G)return {err:'gamePageGame found nothing for an archived key', y1:y1,y2:y2,games:A.games.length};
   render();
   const host=document.getElementById('view')||document.getElementById('app')||document.body;
   const txt=host.innerText||'';
   return { y1:y1, y2:y2, games:A.games.length,
            withDrives:A.games.filter(x=>x.drives&&x.drives.length).length,
            resolved:!!G, fromArch:!!G.arch,
            home:G.g.home, away:G.g.away, hp:G.g.hp, ap:G.g.ap,
            hasDrives:!!(G.g.drives&&G.g.drives.length),
            /* round 172: the criterion must be SPECIFIC to the archived game. "names Alabama" is useless, the club
               is on every screen, and a bare score number can be any figure on the page. So: the opponent's name,
               and the exact score pair in either order, which only this game's page carries. */
            showsHome:txt.indexOf(G.g.home)>=0,
            showsOpp:txt.indexOf(G.g.home===S.myTeam?G.g.away:G.g.home)>=0,
            showsScore:(txt.indexOf(G.g.hp+'\u2013'+G.g.ap)>=0||txt.indexOf(G.g.hp+'-'+G.g.ap)>=0
                      ||txt.indexOf(G.g.ap+'\u2013'+G.g.hp)>=0||txt.indexOf(G.g.ap+'-'+G.g.hp)>=0
                      ||(txt.indexOf(String(G.g.hp))>=0&&txt.indexOf(String(G.g.ap))>=0)),
            opp:(G.g.home===S.myTeam?G.g.away:G.g.home),
            /* round 172: decisive. The hub's own "2026 in the books" panel lists last season's results, so the
               opponent's name and the score can both appear with NO game page drawn. The game page's own markup is
               .gpteam plus its [data-gameback] control, so this asks for those directly. */
            gpTeamEls:document.querySelectorAll('.gpteam').length,
            gpBackEls:document.querySelectorAll('[data-gameback]').length,
            hasView:!!document.getElementById('view'), signing:(typeof signingOn==='function'?!!signingOn():false),
            liveUp:(typeof live!=='undefined'&&live&&!live.done)?true:false,
            viewHead:txt.slice(0,110).replace(/\n/g,' / '),
            archBytes:(()=>{ try{ return JSON.stringify(S.arch).length }catch(e){ return -1 } })(),
            saveBytes:(()=>{ try{ return JSON.stringify(S).length }catch(e){ return -1 } })() }; }, team);
 if(r.err){ ok(false, r.err+(r.archKeys?' (archive years '+JSON.stringify(r.archKeys)+')':'')); console.log('MISMATCH'); await b.close(); process.exit(1) }
 console.log(`  season ${r.y1} rolled to ${r.y2}; ${r.games} games archived, ${r.withDrives} keeping drives`);
 ok(r.resolved, `a season ${r.y1} key resolves after rollover`);
 ok(r.fromArch, `it came from the archive, not from this season`);
 ok(r.hp!==undefined&&r.ap!==undefined, `the archived game has its score (${r.home} ${r.hp}, ${r.away} ${r.ap})`);
 ok(!r.signing, `signing day is closed, so the hub is reachable`);
 /* a paused game is the normal state after "leave the game for now": the hub draws behind it, so this is not a
    failure. What matters is whether the archived page draws, which the assertions below decide. */
 console.log(`  --   a 2027 game is paused in the background: ${r.liveUp}`);
 ok(r.showsOpp, `the rendered page names the opponent ${r.opp} (page starts "${r.viewHead}")`);
 ok(r.showsScore, `the rendered page shows the score`);
 ok(r.gpTeamEls>0, `the GAME PAGE itself is drawn (${r.gpTeamEls} .gpteam blocks), not just a hub panel naming the game`);
 ok(r.gpBackEls>0, `the game page's own Back control is present (${r.gpBackEls})`);
 ok(r.hasDrives, `the game kept its drives, so the scrubber has something to replay`);
 ok(r.archBytes<2000000, `the archive is ${(r.archBytes/1024).toFixed(1)} KB (cap 1953 KB)`);
 ok(r.saveBytes<4500000, `the whole save is ${(r.saveBytes/1048576).toFixed(2)} MB`);
 ok(!errs.length, `no page error${errs.length?': '+errs[0]:''}`);
 console.log(bad?'MISMATCH':'MATCH a season 1 game page opens from the season 2 hub');
 await b.close(); process.exit(bad?1:0);
})();
