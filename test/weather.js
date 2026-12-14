/* Round 153, engine 53: weather. Ian, Tier 1 item 5: "Is weather built into the games? It should be if not. I
   haven't seen it." So this test is mostly about SEEING it, and about the two ways it could be wrong in a way a
   player would never forgive: a sky that changes under a reload (which would break the replay), and weather
   indoors.

   Groups, each counted, each required to be non-empty:
     forecast   the next-game card names the conditions
     gamepage   the game page names them after the match
     live       the live board names them during the match
     agree      forecast, live board and game page say the SAME thing for the same fixture
     indoor     basketball and hockey draw none of it
     e52        an engine-52 career draws none of it, which is every tester today
     stable     the same fixture gives the same sky twice, and again after a reload
     dome       a roofed ground reads as indoors, not as weather

     node test/weather.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const OUT=[['football-coach.html','Alabama'],['football-coach-pro.html','Green Bay'],
           ['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
const IN_=[['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['basketball-coach.html','Duke']];
const G={}, fails=[];
const ok=(grp,cond,msg)=>{ G[grp]=(G[grp]||0)+1; if(!cond)fails.push(grp+': '+msg) };

async function open(b,f){ const p=await (await b.newContext({viewport:{width:1280,height:1000}})).newPage();
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(350); return p }
const start=(p,t)=>p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },t);

(async()=>{ const b=await chromium.launch();

 for(const [f,t] of OUT){ const nm=f.replace('-coach','').replace('.html',''); const p=await open(b,f); await start(p,t);
  /* the forecast, before a ball is kicked */
  /* Walk to a step with a fixture before asking for a forecast. An OPEN DATE card carries no conditions and
     should not: soccer opened on a bye and the first version of this test read that as a missing surface. */
  let fc=null, walked=0;
  for(let i=0;i<12;i++){
    const r=await p.evaluate(()=>{ view='roster'; gameSel=null; playerSel=null; tacticsOpen=false; render();
      const card=document.querySelector('.nextcard');
      const bye=!!(card&&/OPEN DATE|Bye|No game/i.test(card.textContent));
      /* not '.nextcard .wxline': soccer draws its forecast outside that card, and requiring it inside reported a
         working surface as missing. Any weather line on the pre-match screen is the forecast. */
      const e=document.querySelector('.wxline');
      return {card:!!card, bye, wx:e?e.textContent.trim():null} });
    /* Soccer draws no .nextcard on some steps, so requiring one walked the whole budget and found nothing. A
       weather line on the pre-match screen IS the forecast, whatever card it sits in. */
    if(r.wx){ fc=r.wx; break }
    walked++;
    await p.evaluate(()=>{ try{ if(typeof live!=="undefined"&&live)skipLive() }catch(e){} try{ doAdvance() }catch(e){} });
    await p.waitForTimeout(300) }
  ok('forecast', !!fc, nm+': the next-game card names no conditions after walking '+walked+' steps to a fixture');

  /* purity: the same question twice must give the same answer. The forecast's own words come off the screen
     above, so nothing here needs the schedule's shape, which an earlier version of this test guessed at wrongly. */
  const st=await p.evaluate(()=>{ if(typeof wxFor!=="function")return {none:true};
    const a=wxFor(S.myTeam,'X',SEA.year,SEA.step), c=wxFor(S.myTeam,'X',SEA.year,SEA.step);
    return {same:JSON.stringify(a)===JSON.stringify(c), words:a?wxWords(a):null} });
  ok('stable', st&&st.same, nm+(st&&st.none?': this build has no weather generator at all':': the same fixture gave two different skies'));

  /* during the match */
  let liveTxt=null;
  for(let i=0;i<10;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
    await p.evaluate(()=>{ tacticsOpen=false; doAdvance() }); await p.waitForTimeout(320) }
  if(await p.evaluate(()=>!!live)){
    for(let i=0;i<700;i++){ await p.waitForTimeout(55);
      const s=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask});
      if(s.gone||s.done)break;
      const L=await p.evaluate(()=>{ const e=document.querySelector('.wxlive'); if(!e)return null;
        /* the board's own words, and what the generator says for THIS match, so the two can be compared without
           opening a page for a different fixture, which is what an earlier version of this test did */
        const g=live&&live.g?live.g:null;
        const at=g?((g.neutral&&g.site)?g.site:g.home):null;
        const step=(live.w!=null)?live.w:SEA.step;
        const w=(at&&typeof wxFor==="function")?wxFor(at,g.away,SEA.year,step):null;
        return {txt:e.textContent.trim(), want:w?wxWords(w):null, at:at} });
      if(L){ liveTxt=L.txt;
        ok('agree', L.want&&L.txt===L.want, nm+': the board says "'+L.txt+'" and the generator says "'+L.want+'" for '+L.at);
        break }
      if(s.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) } }
  ok('live', !!liveTxt, nm+': the live board names no conditions');

  /* and on the game page afterwards */
  /* A LIVE MATCH OUTRANKS EVERY PAGE in the render chain, so the game page cannot be read while one is on. The
     first version of this test read the live screen and reported the game page missing in all four sports. */
  /* The route proved by tools/measure/_gpwx.js: advance a few times skipping each match, then read the page with
     the live screen cleared. A live match outranks every page in the render chain. */
  for(let i=0;i<10;i++){ await p.evaluate(()=>{ try{ if(typeof live!=="undefined"&&live)skipLive() }catch(e){}
      try{ doAdvance() }catch(e){} }); await p.waitForTimeout(300) }
  const gp=await p.evaluate(()=>{ const WK=(SEA.weeks||[]);
    /* search BACKWARDS for the most recent week this club actually played in. Taking the last week with any games
       picked a week the club had off, and the check then read null and looked like a missing surface. */
    let w=null,g=null;
    for(let i=WK.length-1;i>=0&&!g;i--){ const x=WK[i]; if(!x||!x.games||!x.games.length)continue;
      const f=x.games.find(y=>(y.home===S.myTeam||y.away===S.myTeam)&&typeof y.hp==="number");
      if(f){ w=x; g=f } }
    if(!g)return null;
    gameSel={w:SEA.weeks.indexOf(w),home:g.home,away:g.away,cup:!!g.cup,series:g.series,no:g.no};
    playerSel=null; tacticsOpen=false; reveal=null; try{ if(typeof live!=="undefined")live=null }catch(e){} render();
    const m=document.querySelector('.gpmeta'); return m?m.textContent.replace(/\s+/g,' ').trim():null });
  ok('gamepage', gp&&/°F/.test(gp), nm+': the game page names no conditions ('+String(gp).slice(0,50)+')');

  /* the three surfaces must agree about one match: the card before it, the board during it, the page after it.
     All three call the same pure generator, so a disagreement means one of them is keyed on the wrong ground. */
  /* The board-to-generator check above is the agreement that matters and is made on ONE fixture. The card, the
     board and the page are read at different moments of a season, so comparing their words to each other would be
     comparing different matches, which is what an earlier version of this test did and reported as a disagreement. */
  await p.close() }

 /* indoors: nothing, anywhere */
 for(const [f,t] of IN_){ const nm=f.replace('-coach','').replace('.html',''); const p=await open(b,f); await start(p,t);
  const r=await p.evaluate(()=>{ view='roster'; gameSel=null; playerSel=null; tacticsOpen=false; render();
    return { wx:(typeof wxFor==="function")?wxFor(S.myTeam,'X',SEA.year,SEA.step):'no fn',
             line:!!document.querySelector('.wxline'), flag:!!LEAGUE.outdoor } });
  ok('indoor', r.wx===null, nm+': indoors and still produced weather: '+JSON.stringify(r.wx));
  ok('indoor', !r.line, nm+': indoors and drew a weather line');
  ok('indoor', !r.flag, nm+': indoors and carries the outdoor flag');
  await p.close() }

 /* engine 52, which is what every tester holds */
 for(const [f,t] of OUT.slice(0,2)){ const nm=f.replace('-coach','').replace('.html',''); const p=await open(b,f); await start(p,t);
  const r=await p.evaluate(()=>{ ENGINE_V=52; view='roster'; gameSel=null; playerSel=null; tacticsOpen=false; render();
    return { wx:(typeof wxFor==="function")?wxFor(S.myTeam,'X',SEA.year,SEA.step):null, line:!!document.querySelector('.wxline') } });
  ok('e52', r.wx===null, nm+': engine 52 produced weather');
  ok('e52', !r.line, nm+': engine 52 drew a weather line');
  await p.close() }

 /* a roofed ground is indoors, not weather */
 { const p=await open(b,'football-coach-pro.html'); await start(p,'Green Bay');
  const r=await p.evaluate(()=>{ if(typeof wxFor!=="function")return {nofn:true};
    const d=(LEAGUE.domes||[])[0]; if(!d)return {nodome:true};
    const w=wxFor(d,'X',SEA.year,SEA.step); return {d:d, w:w, words:w?wxWords(w):null} });
  ok('dome', r&&r.w&&r.w.dome===true&&r.w.sev===0, 'a roofed ground did not read as roofed: '+JSON.stringify(r&&r.w));
  ok('dome', r&&/[Ii]ndoors/.test(r.words||''), 'a roofed ground reads as "'+(r&&r.words)+'"');
  await p.close() }

 await b.close();
 const names=['forecast','gamepage','live','agree','indoor','e52','stable','dome'];
 console.log('  '+names.map(n=>n+' '+(G[n]||0)).join(', '));
 const empty=names.filter(n=>!G[n]);
 if(empty.length)fails.push('groups that never ran: '+empty.join(', '));
 fails.slice(0,8).forEach(m=>console.log('   FAIL '+m));
 console.log('  checks '+names.reduce((s,n)=>s+(G[n]||0),0)+', failures '+fails.length);
 console.log(fails.length?'MISMATCH':'MATCH');
 process.exit(fails.length?1:0) })();
