/* WHAT AN OVERTIME LOOKS LIKE ON THE SCREENS (round 154).
   The new overtime puts two drive shapes in front of a player that never existed before: a college two-point try
   from the third overtime (kind TWO) and a pro safety whose two points belong to the side WITHOUT the ball
   (kind SAF). Every reader of d.kind and d.pts had to learn them. This finds real overtime games in a played
   season, replays them, and reads the words off the box score and the drive chart rather than trusting the code.
     node tools/measure/fb-otscreen.js [dist]                                                                    */
const {chromium}=require('playwright'), path=require('path');
const DIST=path.resolve(process.argv[2]||'dist');
let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c){ bad++; console.log('  FAIL '+m) } };
(async()=>{ const b=await chromium.launch();
 for(const [nm,f,club] of [['college football','football-coach.html','Alabama'],['pro football','football-coach-pro.html','Chicago']]){
  const p=await (await b.newContext({viewport:{width:1100,height:800}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.join(DIST,f)); await p.waitForTimeout(400);
  const r=await p.evaluate(club=>{
    newDynasty(club,7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; S.highlights='off'; render();
    let g=0; while(g++<600){ if(live){ let n=0; while(live&&!live.done&&n++<4000){ if(live.ask){answerLive(live.ask.dp.opts[0][0]);continue} liveTick() } if(live)skipLive() }
      if(SEA.champion||SEA.phase==='done')break; try{ doAdvance() }catch(e){ return {err:String(e.message)} } }
    /* every game of the season, replayed from its own stored dice, so the overtimes can be looked at */
    const found=[], kinds={}; let games=0, otg=0;
    (SEA.weeks||[]).forEach((w,wi)=>(w.games||[]).forEach(x=>{ games++;
      let gg=x.drives?x:null; if(!gg){ try{ gg=replayGame(x,wi) }catch(e){ return } }
      if(!gg||!gg.drives)return;
      const ot=gg.drives.filter(z=>z.ot||z.q>=5); if(!ot.length)return; otg++;
      ot.forEach(z=>kinds[z.kind]=(kinds[z.kind]||0)+1);
      if(found.length<40)found.push({w:wi,h:gg.home,a:gg.away,n:ot.length,k:ot.map(z=>z.kind+'/'+z.pts+(z.saf?'(saf'+z.saf+')':'')).join(' '),g:gg});
    }));
    /* read the box score and the drive chart of the longest one, and of a two-point or safety one if there is one */
    const pick=found.filter(x=>/TWO|SAF/.test(x.k))[0]||found.sort((x,y)=>y.n-x.n)[0]||null;
    let box=null, chart=null, words=null;
    if(pick){ try{ box=sportBox(pick.g).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim() }catch(e){ box='ERR '+e.message }
      try{ const R=driveScript(pick.g,pick.g.drives); chart=R.filter((z,i)=>pick.g.drives[i].ot||pick.g.drives[i].q>=5).map(z=>z.outcome+': '+z.text).join(' | ') }catch(e){ chart='ERR '+e.message }
      try{ words=(sportMoments(pick.g,pick.g.winner,pick.g.winner===pick.g.home)||[]).map(m=>m.h+' / '+String(m.l).replace(/<[^>]*>/g,'')).join(' ; ') }catch(e){ words='ERR '+e.message } }
    return {games,otg,kinds,sample:found.slice(0,6).map(x=>x.n+': '+x.k),pick:pick?pick.h+' v '+pick.a+' ('+pick.k+')':null,box,chart,words};
  }, club);
  if(r.err){ ok(false,`${nm}: ${r.err}`); await p.close(); continue }
  console.log(`${nm}: ${r.otg} overtime games of ${r.games} replayed; OT drives by kind ${JSON.stringify(r.kinds)}`);
  r.sample.forEach(s=>console.log(`    ${s}`));
  console.log(`  read: ${r.pick}`);
  console.log(`    chart: ${String(r.chart).slice(0,320)}`);
  console.log(`    box:   ${String(r.box).slice(0,320)}`);
  console.log(`    card:  ${String(r.words).slice(0,200)}`);
  ok(r.otg>0, `${nm}: not one overtime game in a whole replayed season`);
  ok(!/ERR/.test(String(r.box)), `${nm}: the box score threw: ${String(r.box).slice(0,120)}`);
  ok(!/ERR/.test(String(r.chart)), `${nm}: the drive chart threw: ${String(r.chart).slice(0,120)}`);
  ok(!/ERR/.test(String(r.words)), `${nm}: the moments card threw: ${String(r.words).slice(0,120)}`);
  ok(!/undefined|NaN|\[object/.test(String(r.box)+String(r.chart)), `${nm}: a screen printed undefined or NaN`);
  ok(!/punt/i.test(String(r.chart).split('|').filter(x=>/TWO|SAF/.test(x)).join('')), `${nm}: a two-point try or safety read as a punt`);
  if(r.kinds.TWO)ok(/two-point/i.test(String(r.chart)+String(r.box)), `${nm}: a two-point try was played and no screen named it`);
  if(r.kinds.SAF)ok(/safety/i.test(String(r.chart)+String(r.box)), `${nm}: a safety was played and no screen named it`);
  ok(!errs.length, `${nm}: page errors: ${errs[0]}`);
  await p.close(); }
 await b.close();
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks: the overtime's own drives read correctly on the chart, the box score and the card`);
 process.exit(bad?1:0); })().catch(e=>{console.error('ERR',e.message);process.exit(1)});
