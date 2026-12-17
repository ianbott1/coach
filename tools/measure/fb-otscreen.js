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
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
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
    /* The two rarest series, built by hand and handed to the same clip builder the screen uses: a pro safety
       happens about once in 200 overtime games so a played season will not contain one, and it has to be known
       that the Full game view draws it rather than leaving the field empty. The career is real, so the rosters
       and numbers the clip needs are the ones a player would see. */
    const made={};
    { const L={g:{home:NAMES[0],away:NAMES[1]},drives:[]};
      const mk=o=>Object.assign({home:true,q:5,start:75,pts:0,kind:'PUNT',n:21,aggr:'aggressive',note:'overtime',
        ot:true,converted:null,togo:null},o);
      [['two good',mk({kind:'TWO',pts:2,start:97,stall:97,two:true})],
       ['two no good',mk({kind:'TWO',pts:0,start:97,stall:97,two:false})],
       ['safety',mk({kind:'SAF',pts:0,saf:2,stall:4})]].forEach(([what,d])=>{
        L.drives=[d]; let cs=[], threw=null;
        try{ cs=HL_SPORT.clips(L,d,'full')||[] }catch(e){ threw=String(e.message) }
        const play=cs.filter(c=>c.kind!=='punt');
        made[what]={n:play.filter(c=>c.kind!=='drive').length,all:play.length,threw:threw,los:play.map(c=>c.los),kinds:play.map(c=>c.kind),
                    chart:(()=>{ try{ return driveScript(L.g,[d])[0].text }catch(e){ return 'ERR '+e.message } })()};
      });
      const e0=ENGINE_V; ENGINE_V=53; const d53=mk({kind:'TWO',pts:2,start:97,stall:97,two:true});
      /* mode "full" always prepends the drive itself (round 99 mkDrive), so what is counted here is the clips
         BESIDE that one: the two-point play. Counting every clip made engine 53 look as if it drew one. */
      try{ const cs53=HL_SPORT.clips({g:L.g,drives:[d53]},d53,'full')||[];
        made.engine53={n:cs53.filter(c=>c.kind!=='punt'&&c.kind!=='drive').length,all:cs53.length,kinds:cs53.map(c=>c.kind)} }
      catch(e){ made.engine53={n:-1,threw:String(e.message)} }
      ENGINE_V=e0; }
    /* read the box score and the drive chart of the longest one, and of a two-point or safety one if there is one */
    const pick=found.filter(x=>/TWO|SAF/.test(x.k))[0]||found.sort((x,y)=>y.n-x.n)[0]||null;
    /* round 154: and whether the Full game view DRAWS them. A clip per series, and the caption it ends on. */
    const drawn={}; let series=0, noclip=[];
    found.forEach(x=>{ (x.g.drives||[]).filter(z=>z.ot||z.q>=5).forEach(z=>{ series++;
      let cs=[]; try{ cs=HL_SPORT.clips({g:x.g,drives:x.g.drives},z,'full')||[] }catch(e){}
      const play=cs.filter(c=>c.kind!=='punt');
      drawn[z.kind]=drawn[z.kind]||[0,0]; drawn[z.kind][0]++; if(play.length)drawn[z.kind][1]++;
      if(!play.length&&noclip.length<6)noclip.push(z.kind+'/'+z.pts) }) });
    let box=null, chart=null, words=null;
    if(pick){ try{ box=sportBox(pick.g).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim() }catch(e){ box='ERR '+e.message }
      try{ const R=driveScript(pick.g,pick.g.drives); chart=R.filter((z,i)=>pick.g.drives[i].ot||pick.g.drives[i].q>=5).map(z=>z.outcome+': '+z.text).join(' | ') }catch(e){ chart='ERR '+e.message }
      try{ words=(sportMoments(pick.g,pick.g.winner,pick.g.winner===pick.g.home)||[]).map(m=>m.h+' / '+String(m.l).replace(/<[^>]*>/g,'')).join(' ; ') }catch(e){ words='ERR '+e.message } }
    return {games,otg,kinds,drawn,series,noclip,made,sample:found.slice(0,6).map(x=>x.n+': '+x.k),pick:pick?pick.h+' v '+pick.a+' ('+pick.k+')':null,box,chart,words};
  }, club);
  if(r.err){ ok(false,`${nm}: ${r.err}`); await p.close(); continue }
  console.log(`${nm}: ${r.otg} overtime games of ${r.games} replayed; OT drives by kind ${JSON.stringify(r.kinds)}`);
  r.sample.forEach(s=>console.log(`    ${s}`));
  console.log(`  clips drawn, by kind (series: with a play clip): `+Object.keys(r.drawn).map(k=>`${k} ${r.drawn[k][1]}/${r.drawn[k][0]}`).join(', ')+(r.noclip.length?`; none for ${r.noclip.join(' ')}`:''));
  console.log(`  built by hand, clips BESIDE the drive itself: `+Object.keys(r.made).map(k=>`${k} ${r.made[k].n} of ${r.made[k].all}`).join(', '));
  Object.keys(r.made).forEach(k=>{ if(r.made[k].chart)console.log(`    ${k} -> "${r.made[k].chart}"`) });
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
  ['two good','two no good','safety'].forEach(k=>{ const m=r.made[k]||{};
    ok(!m.threw, `${nm}: a hand-built ${k} threw in the clip builder: ${m.threw}`);
    ok(m.n>0, `${nm}: a hand-built ${k} draws nothing in the Full game view`);
    ok(!/ERR|undefined/.test(String(m.chart)), `${nm}: a hand-built ${k} reads "${m.chart}" on the chart`) });
  ok((r.made.engine53||{}).n===0, `${nm}: forced to engine 53 a two-point series still drew ${(r.made.engine53||{}).n} clips of its own (${JSON.stringify((r.made.engine53||{}).kinds)})`);
  ok(r.noclip.length===0, `${nm}: ${r.noclip.length} overtime series of ${r.series} draw nothing in the Full game view (${r.noclip.join(' ')})`);
  ok(!errs.length, `${nm}: page errors: ${errs[0]}`);
  await p.close(); }
 await b.close();
 console.log(`${bad?'MISMATCH':'MATCH'} ${checks} checks: the overtime's own drives read correctly on the chart, the box score and the card`);
 process.exit(bad?1:0); })().catch(e=>{console.error('ERR',e.message);process.exit(1)});
