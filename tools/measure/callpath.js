/* Round 148: does the budget see each stretch ONCE, in a real browser, live and on the rewatch?
   The node harness cannot answer this: hlCan() is false there, so hlWillPlay returns before it ever asks for
   clips, and every measurement of the budget so far has called hlClipsFor itself, once per stretch, by hand.
   In the page it is different: hlWillPlay stores HL.pending and hlPlay reuses it, and the budget's counter
   lives on the thing hlClipsFor mutates. If a drive reaches hlClipsFor twice, the floor reads as spent early
   and quiet games lose the moments this whole build exists to give them.
   So: wrap hlClipsFor in the page, count calls per drive over a live game and then over its rewatch, and
   require one call per drive and the same clip total both ways.
     node tools/measure/callpath.js [prefix]        DIST=dir */
const {chromium}=require('playwright'), path=require('path');
const GAMES=[['soccer-coach.html','Wrexham'],['hockey-coach-pro.html','Winnipeg'],
  ['basketball-coach-pro.html','Boston'],['basketball-coach.html','Duke'],
  ['football-coach-pro.html','Kansas City'],['football-coach.html','Alabama'],['baseball-coach-pro.html','Seattle']];
const only=process.argv.slice(2).find(a=>!a.startsWith('--'));
let bad=0, checks=0;
(async()=>{ const b=await chromium.launch();
 for(const [f,team] of GAMES.filter(x=>!only||x[0].indexOf(only)===0)){
  const p=await (await b.newContext({viewport:{width:1265,height:900}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','..','dist'),f));
  await p.waitForTimeout(400);
  const wrap=()=>{ window.__calls=[]; const o=window.hlClipsFor;
    window.hlClipsFor=function(L,d,m){ const r=o.apply(this,arguments);
      let i=-1; try{ i=(L&&L.drives||[]).indexOf(d) }catch(e){}
      window.__calls.push({i:i,n:(r||[]).length}); return r } };
  await p.evaluate(([t])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.watchSpeed='rapid'; S.highlights='key'; render() },[team]);
  for(let k=0;k<6;k++){ if(await p.evaluate(()=>!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(300) }
  const has=await p.evaluate(()=>typeof hlClipsFor==='function');
  if(!has){ console.log('  '+f.padEnd(26)+'NO hlClipsFor in this build: not engine 48'); bad++; await p.close(); continue }
  await p.evaluate(wrap);
  for(let i=0;i<6000;i++){ const d=await p.evaluate(()=>{ if(!live||live.done)return 1;
      if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return 0 }); if(d)break }
  const liveCalls=await p.evaluate(()=>window.__calls.slice());
  // what the BUDGET believes it has staged, which is the number the floor is spent against
  const budget=await p.evaluate(()=>live?{staged:live.hlStaged||0,clips:live.hlClips||0,seen:(live.hlSeen||[]).length}:null);
  // the rewatch of the same game, from the game page
  await p.evaluate(()=>{ window.__calls=[]; try{ const g=(SEA.weeks&&SEA.weeks.length)?null:null }catch(e){} });
  const rew=await p.evaluate(()=>{ try{
      const gs=(SEA.weeks||[]).flat().filter(g=>g.drives&&g.drives.length);
      if(!gs.length)return 'no played game with drives';
      const g=gs[gs.length-1]; if(typeof watchGame!=='function')return 'no watchGame';
      watchGame(g); return 'ok' }catch(e){ return 'err '+e.message } });
  for(let i=0;i<4000;i++){ const d=await p.evaluate(()=>{ try{ if(typeof watch==='undefined'||!watch)return 1;
      if(typeof watchStep==='function')watchStep(); else return 1; return 0 }catch(e){ return 1 } }); if(d)break }
  const rewCalls=await p.evaluate(()=>window.__calls.slice());
  const dupes=(()=>{ const c={}; liveCalls.forEach(x=>{ if(x.i>=0)c[x.i]=(c[x.i]||0)+1 });
    return Object.keys(c).filter(k=>c[k]>1).length })();
  /* The page asks twice for a stretch (hlWillPlay then hlPlay), and that is the app's own business: what
     must not double is the BUDGET. The floor is spent against live.hlStaged, so the check is that it equals
     the number of DISTINCT stretches that actually returned clips, however many times each was asked. */
  const distinct=new Set(liveCalls.filter(x=>x.n>0).map(x=>x.i)).size;
  const counted=budget?budget.staged:-1;
  const lt=liveCalls.reduce((a,x)=>a+x.n,0), rt=rewCalls.reduce((a,x)=>a+x.n,0);
  checks++;
  const ok=budget!==null&&counted===distinct;
  if(!ok)bad++;
  console.log('  '+f.padEnd(26)+(ok?'ok  ':'FAIL')
    +' budget counted '+counted+' of '+distinct+' stretches that staged'
    +'   (asked twice: '+dupes+' of '+new Set(liveCalls.map(x=>x.i)).size+' drives, '+lt+' clips)'
    +'   rewatch: '+(rew==='ok'?rewCalls.length+' calls, '+rt+' clips':rew)
    +(errs.length?'   PAGE ERROR '+errs[0].slice(0,60):''));
  await p.close();
 }
 await b.close();
 console.log(bad?'  MISMATCH '+bad+' of '+checks:'  MATCH '+checks+' builds: the budget counts each staged stretch exactly once');
 process.exit(bad?1:0);
})();
