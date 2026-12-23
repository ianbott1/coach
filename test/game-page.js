/* Every played game opens its own page (round 137, Grokbot: "That game isn't in this season's record", in the top
   three fixes of five of its seven games). SEA.weeks is the regular season's own record and no postseason writes to
   it, so the college football bowls, the twelve-team bracket, the NFL rounds, the play-in, every NBA, NHL and
   baseball series and the soccer play-offs were all unreachable from the postgame screen.
   Two layers, because they fail for different reasons:
     lookup   every postseason game the season actually played, keyed exactly as gpButton keys it and read back
              exactly as the click handler reads it, must resolve to that same game and not merely to some game: a
              best-of-seven plays the same two teams in the same building up to four times.
     clicked  every key the postgame screen really renders for the user's own team must resolve, which is the button
              the tester pressed.
   A sport that judged no postseason game fails: that was how "0 dead" first read as a pass in three sports.
     node test/game-page.js [page prefix]      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const ROWS=[['football-coach.html','Alabama',5],['football-coach-pro.html','Denver',5],['basketball-coach.html','Duke',5],
  ['basketball-coach-pro.html','Orlando',5],['hockey-coach-pro.html','Vegas',5],['soccer-coach.html','Arsenal',5],
  ['baseball-coach-pro.html','Seattle',5]];
const dec=s=>String(s).replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/g,' ').replace(/\s+/g,' ').trim();
let bad=0; const ran={lookup:0,clicked:0,body:0,season2:0,screens:0};
const hurt={lookup:0,clicked:0,body:0,season2:0,screens:0};
const ok=(k,c,m)=>{ran[k]++; if(!c){bad++; hurt[k]++; if(bad<=12)console.log('  FAIL '+m)}};
const only=process.argv[2]; const perSport=[];

for(const [f,t,st] of ROWS){ if(only&&!f.startsWith(only))continue;
  const A=load({file:path.join(DIST,f),settable:['gameSel','flash','live','view'],
    expose:['S','SEA','NAMES','newDynasty','doAdvance','live','liveTick','answerLive','flash','gameSel',
            'gpKey','gamePageGame','gamePageView','postGames','heroResult','LEAGUE','openOffseason','commitOffseason',
            'myTeamView','scoresView','standingsView','dynastyView']});
  A.newDynasty(t,st,'T');
  /* the key the button writes, and the gameSel the click handler builds from it: both sides of the wire, so a change
     to one that the other does not follow shows up here */
  const keyOf=(g,step)=>typeof A.gpKey==='function'?dec(A.gpKey(g,step)):`${step}|${g.home}|${g.away}|${g.cup?1:0}`+(g.series!=null&&g.gameNo!=null?`|${g.series}|${g.gameNo}`:'');
  const sel=key=>{ const [w,h,a,c,ser,no]=key.split('|');
    return {w:+w,home:h,away:a,cup:c==='1',series:ser==null?null:ser,no:no==null?null:+no} };
  const clicked=[]; const yr0=A.SEA.year;
  /* screens: the clicked group asks the keys the postgame screen wrote. This group asks the keys the SCREENS write,
     which is not the same question: myTeamView carries the postgame block, so most of its keys are the same ones,
     but newsBlock writes its own from weeks[weeks.length-1] with that index as the step, scoresView and
     dynastyView write their own, and nothing had asked any of them. Measured on the published build, every key that
     did not open came through myTeamView and was already in `clicked`, and newsBlock's 166 keys across the seven
     games all opened: so this group is a guard over screens that were never checked, not a second find.
     Each key is set as gameSel and read back exactly as the click handler does. A view that throws fails, and a
     sport or a season 2 that judged no key at all fails: counting scans instead of keys is how bowl-gate first
     reported MATCH while three of its claims never ran. */
  let seen=0, seenAt=0;
  const scan=where=>{ seenAt=0;
    for(const fn of ['myTeamView','scoresView','standingsView','dynastyView']){
      if(typeof A[fn]!=='function')continue; let h=null;
      try{ h=String(A[fn]()||'') }catch(e){ ok('screens',false,`${f}: ${fn} ${where} threw (${e.message})`); continue }
      for(const m of h.matchAll(/data-gamepage="([^"]+)"/g)){ const key=dec(m[1]); seen++; seenAt++;
        const keep=A.gameSel; A.gameSel=sel(key); let R=null; try{ R=A.gamePageGame() }catch(e){ R=null } A.gameSel=keep;
        ok('screens',!!R,`${f}: ${fn} ${where} renders a Game page button (${key}) that opens nothing`) } }
    return seenAt };
  let scanned=0;
  for(let k=0;k<400&&A.SEA.phase!=='done';k++){
    A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() }
    if(A.flash&&A.flash.step!=null){ const h=String(A.heroResult()||'');
      for(const key of [...h.matchAll(/data-gamepage="([^"]+)"/g)].map(x=>dec(x[1])))clicked.push(key) }
    if(A.SEA.phase!=='week'&&A.SEA.phase!=='done'&&scanned<6){ scanned++; scan('in the '+A.SEA.phase+' phase') } }
  ok('screens',scanned>0,`${f}: no postseason step was scanned, so no screen was asked`);
  ok('screens',seen>0,`${f}: ${scanned} postseason steps were scanned and not one screen wrote a game-page key, so nothing here was judged`);
  // lookup: every postseason game this season played
  /* the published build has no postGames, so the test gathers the same containers itself and both builds are asked
     the same question */
  const gather=()=>{ if(typeof A.postGames==='function')return A.postGames();
    const out=[], add=a=>{ if(Array.isArray(a))for(const g of a)if(g&&g.home&&g.hp!==undefined)out.push(g) };
    const bag=v=>{ if(!v||typeof v!=='object')return; if(Array.isArray(v))add(v); else for(const k of Object.keys(v))add(v[k]) };
    bag(A.SEA.rounds); bag(A.SEA.bowls); bag(A.SEA.titles); bag(A.SEA.ctGames); return out };
  const post=gather(); const far=A.SEA.weeks.length+1;
  let judged=0;
  for(const g of post){ const K=keyOf(g,far);
    A.gameSel=sel(K); const R=A.gamePageGame(); judged++;
    if(!R){ ok('lookup',false,`${f}: ${g.away} at ${g.home}${g.title?' ['+g.title+']':''} does not open`); continue }
    ok('lookup',R.g===g,`${f}: ${g.away} at ${g.home}${g.title?' ['+g.title+']':''} opened a different game of the same pairing (${R.g.title||'no title'})`);
    /* and a step whose weeks entry exists but holds another game must not block the fallback */
    A.gameSel=sel(keyOf(g,0)); const R0=A.gamePageGame();
    ok('lookup',R0&&R0.g===g,`${f}: ${g.away} at ${g.home} is lost when the key's step has a week of its own`) }
  ok('lookup',judged>0,`${f} judged no postseason game at all, so nothing here was measured`);
  // body: the page itself, for the user's own postseason games
  const mine=post.filter(g=>g.home===A.S.myTeam||g.away===A.S.myTeam);
  for(const g of mine.slice(0,6)){ A.gameSel=sel(keyOf(g,far));
    let v=''; try{ v=A.gamePageView() }catch(e){ v='THREW '+e.message }
    const s=strip(v);
    ok('body',!/isn't in this season's record/.test(s)&&!/^THREW/.test(v),`${f}: the page for ${g.away} at ${g.home} reads "${s.slice(0,70)}"`);
    ok('body',s.indexOf('FINAL')>=0&&s.indexOf(String(g.hp))>=0&&s.indexOf(String(g.ap))>=0,
      `${f}: the page for ${g.away} ${g.ap}-${g.hp} at ${g.home} is missing the result: "${s.slice(0,90)}"`);
    if(g.drives&&g.drives.length)ok('body',/gpline|gpwin/.test(v),`${f}: ${g.away} at ${g.home} kept its drives but the page drew neither a line score nor a chart`) }
  // clicked: the keys the postgame screen really rendered
  let deadC=0, postC=0;
  for(const key of clicked){ const S=sel(key); A.gameSel=S; const R=A.gamePageGame();
    const inWeek=!!(A.SEA.weeks[S.w]&&A.SEA.weeks[S.w].games&&A.SEA.weeks[S.w].games.some(x=>x.home===S.home&&x.away===S.away&&!!x.cup===!!S.cup));
    if(!inWeek)postC++;
    if(!R){ deadC++; ok('clicked',false,`${f}: the postgame button for step ${S.w} ${S.away} at ${S.home} opens nothing`) } }
  ok('clicked',deadC===0,`${f}: ${deadC} of ${clicked.length} postgame buttons open nothing`);
  /* and a game page left open must not survive the summer: render draws it before it looks at the view, so last
     season's game sat under the new season's hub reading "That game isn't in this season's record" */
  if(post.length)try{ A.gameSel=sel(keyOf((mine[0]||post[0]),far));
    A.openOffseason(); const O=A.S.off;
    if(O&&O.act&&O.act.userOpen)O.move=A.S.myTeam;
    if(O&&O.picks&&O.picks.resign&&A.LEAGUE.ui.offseasonBlock()!==null)Object.keys(O.picks.resign).forEach(k=>O.picks.resign[k]=false);
    A.commitOffseason();
    ok('season2',A.gameSel==null,`${f}: a game page left open is still open in the next season, where its game is not in the record`);
  }catch(e){ ok('season2',false,`${f}: the summer could not be committed to judge the stale page (${e.message})`) }
  A.gameSel=null;
  /* and the season after the summer: play two steps so the news block has games of its own, then ask every screen
     again. A key written with last season's step would survive here and open nothing. */
  let s2=0, k2=0;
  if(A.SEA.phase==='week'&&A.SEA.year>yr0){ for(let k=0;k<2&&A.SEA.phase==='week';k++){
      A.doAdvance(); let m=0; while(A.live&&!A.live.done&&m++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[A.live.ask.dp.opts.length-1][0]):A.liveTick() } s2++ }
    k2=scan('in season 2') }
  ok('screens',s2>0,`${f}: season 2 never started, so no screen was asked after the summer`);
  ok('screens',k2>0,`${f}: season 2 played ${s2} steps and no screen wrote a game-page key, so the season after the summer was not judged`);
  perSport.push(`${f.replace('.html','').padEnd(22)} ${post.length} postseason games, ${clicked.length} buttons rendered (${postC} past the weeks record)`);
}
perSport.forEach(x=>console.log('  '+x));
/* each group's own failures, because a group that fails one check of 239 and a group that fails all of them read the
   same in a single total */
const counts=Object.keys(ran).map(k=>`${k} ${hurt[k]?hurt[k]+' of ':''}${ran[k]}`).join(', ');
for(const k of Object.keys(ran))if(!ran[k]){console.log(`MISMATCH the ${k} check never ran (${counts})`);process.exit(1)}
const n=Object.values(ran).reduce((a,b)=>a+b,0);
console.log(bad?`MISMATCH ${bad} of ${n} checks (${counts})`:`MATCH ${n} checks (${counts}): every played game opens its own page`);
process.exit(bad?1:0);
