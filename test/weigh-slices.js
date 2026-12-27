/* A call is weighed (is it worth stopping the game for?) while the picture runs on, not with the page held (core 99, weighSlice; 27 December 2026).
   The same games are played twice, each in a page of its own, on engine 60 (ENG): once with every weighing done at a stroke, once left to run in slices.
     SAME    the calls that stop the game, and the ones the assistant takes, are the same ones in the same order
     SHORT   no single piece of work while a call is weighed holds the page for more than 60 ms (a slice is 8 and the longest single replay)
     KEPT    a pause or a tap in the middle of it loses nothing: every third weighing is cut short by a tick from outside
   On the build before, nothing is ever weighed in slices, and that is a failure.
     DIST=. node test/weigh-slices.js [page ...]        last line MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), ENG=+(process.env.ENG||60);
const ALL={'soccer-coach':'Arsenal','baseball-coach-pro':'Seattle','basketball-coach-pro':'Boston','basketball-coach':'Duke','football-coach-pro':'Kansas City','football-coach':'Alabama','hockey-coach-pro':'Boston'};
const want=process.argv.slice(2).filter(x=>ALL[x]), PG=want.length?want:Object.keys(ALL), GAMES=+(process.env.GAMES||3);
(async()=>{ const b=await chromium.launch(); let bad=0;
  const run=async(pg,k)=>{ const p=await b.newPage({viewport:{width:1280,height:800}}), er=[]; p.on('pageerror',e=>er.push(e.message)); await p.addInitScript(n=>{ window.process={env:{ENGINE_NOW:n}} },ENG);
    await p.goto('file://'+path.join(D,pg+'.html')+'?3d=0'); await p.waitForTimeout(200);
    const r=await p.evaluate(async([tm,ng,sl])=>{ const o={eng:ENGINE_NOW,A:[],B:[],slow:0,slices:0,weighed:0,cut:0,whole:0};
      const play=async(sliced,out)=>{ newDynasty(tm,7,'T'); S.title=false; S.guide=false; S.watchMode='all'; S.watchSpeed='rapid'; render();
        for(let k=0;k<ng;k++){ for(let i=0;i<9&&!live;i++)doAdvance(); if(!live)break; let n=0;
          while(live&&!live.done&&n++<4000){ if(live.ask){ out.push(live.ask.dp.k+'@'+live.drives.length); answerLive(live.ask.dp.opts[0][0]); continue }
            const t=performance.now(); if(!live.weigh)liveTick(); /* an answer runs the match on by itself, so a weighing may have begun already */ if(!live)break;
            if(live.weigh){ if(!sliced){ liveTick(); o.whole=Math.max(o.whole,performance.now()-t); continue }
              o.weighed++; const W=live.weigh; if(o.weighed%3===0){ o.cut++; await new Promise(q=>setTimeout(q,20)); if(live&&live.weigh===W)liveTick(); continue }
              const f=weighSlice; weighSlice=function(){ const a=performance.now(); try{ return f.apply(this,arguments) }finally{ o.slices++; o.slow=Math.max(o.slow,performance.now()-a) } };
              let g=0; while(live&&live.weigh===W&&g++<2000)await new Promise(q=>setTimeout(q,5)); weighSlice=f } }
          out.push('auto '+JSON.stringify(Object.values(S.callAuto||{}))); live=null; render() } };
      if(typeof weighSlice!=='function')return {none:1}; await play(!!sl,sl?o.B:o.A); return o },[ALL[pg],GAMES,k]); r.er=er; await p.close(); return r };
  const one=async pg=>{ const R=[await run(pg,0),await run(pg,1)], r=R[0].none?R[0]:Object.assign({},R[1],{A:R[0].A,whole:R[0].whole}), er=R[0].er.concat(R[1].er);
    const same=!r.none&&JSON.stringify(r.A)===JSON.stringify(r.B), ok=!r.none&&r.eng===ENG&&same&&r.weighed>0&&r.slices>0&&r.slow<=60&&!er.length; if(!ok)bad++;
    console.log(`  ${ok?'ok  ':'FAIL'} ${pg}: `+(r.none?'a call is weighed with the page held':`engine ${r.eng}, ${r.A.filter(x=>x.indexOf('auto'))&&r.A.filter(x=>x.indexOf('auto')!==0).length} calls asked, the same ones ${same}; ${r.weighed} weighed in ${r.slices} slices, ${r.cut} cut short; longest slice ${Math.round(r.slow)} ms, at a stroke ${Math.round(r.whole)} ms; errors ${er.length} ${er[0]||''}`)); };
  for(let i=0;i<PG.length;i+=3)await Promise.all(PG.slice(i,i+3).map(one)); await b.close(); console.log(bad?'MISMATCH '+bad:'MATCH the same calls, weighed while the picture runs'); process.exit(bad?1:0) })();
