/* What a tester with no graphics chip gets (24 December 2026, Muse: "canvas vanishing or black, clicks timing out"): the full match in 3D drawn
   by the processor, in real time. Prints the cost of a picture, pictures a second, the longest freeze, how long a click takes to be answered,
   and how often the picture was not 3D or was black.
     DIST=<dir> node tools/measure/soft3d.js <page> <team> [seconds 30] [seed 5] */
const {chromium}=require('playwright'), path=require('path'); const [,,pg,team,secs='30',seed='5']=process.argv, DIST=path.resolve(process.env.DIST||'dist');
(async()=>{ const b=await chromium.launch({timeout:90000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}), p=await b.newPage({viewport:{width:+(process.env.VW||1280),height:800}}), errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ try{ localStorage.setItem('coach_view','soft') }catch(e){} }); await p.goto('file://'+path.join(DIST,pg+'.html'),{timeout:90000});
  await p.evaluate(([t,sd])=>{ newDynasty(t,sd,'T'); S.watchMode='always'; S.watchSpeed='normal'; S.highlights='full'; S.guide=false;
    const W=window.__m={fr:0,cost:[],gap:[],last:0,no3:0,black:0,n:0,js:0,parts:{}}; const f0=m3Frame; window.m3Frame=function(){ const a=performance.now(), r=f0.apply(this,arguments), d=performance.now()-a; W.fr++; W.cost.push(d); if(!r)W.no3++; return r };
    ['m3Man','m3Draw','m3Flush','m3Render','m3Shadow','m3Cast','m3Hud'].forEach(k=>{ const f=window[k]; if(typeof f==='function')window[k]=function(){ const a=performance.now(), r=f.apply(this,arguments); W.parts[k]=(W.parts[k]||0)+performance.now()-a; return r } });
    const L=()=>{ const n=performance.now(); if(W.last)W.gap.push(n-W.last); W.last=n; requestAnimationFrame(L) }; requestAnimationFrame(L) },[team,+seed]);
  await p.evaluate(()=>{ const g=heroGame&&0; const b=document.getElementById('adv2')||document.getElementById('adv'); if(b)b.click() }); await p.waitForTimeout(1500);
  const st=await p.evaluate(()=>({live:!!(typeof live!=='undefined'&&live),ok:M3.ok,err:M3.err,soft:M3.soft,q:M3.q})); console.log('  start',JSON.stringify(st));
  await p.waitForTimeout(4000); await p.evaluate(()=>{ __m.cost=[]; __m.gap=[]; __m.fr=0; __m.no3=0; __m.parts={}; __m.t0=performance.now() });
  const lat=[], t0=Date.now(); let blk=0, sm=0, asks=0;
  while(Date.now()-t0<+secs*1000){ const a=Date.now(); const r=await p.evaluate(()=>{ if(live&&live.ask){ answerLive(live.ask.dp.opts[0][0]); return 'ask' } const c=HL.cv; if(!c)return 'none'; const x=c.getContext('2d'); let s=0; try{ const d=x.getImageData(c.width*0.3|0,c.height*0.55|0,40,20).data; for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2] }catch(e){ return 'x' } return s<4000?'black':'ok' }); sm++; if(r==='black')blk++; if(r==='ask')asks++;
    /* a real click: on the pause button and back again */
    const k=Date.now(); const w0=await p.evaluate(()=>live?!!live.paused:null); try{ await p.click('#wpause',{timeout:8000}); await p.waitForFunction(w=>live&&!!live.paused!==w,w0,{timeout:8000}); lat.push(Date.now()-k); await p.click('#wpause',{timeout:8000}) }catch(e){ lat.push(8000) } await p.waitForTimeout(1500) }
  const o=await p.evaluate(()=>({n:__m.fr,no3:__m.no3,cost:__m.cost,gap:__m.gap,t:performance.now()-__m.t0,q:M3.q,ok:M3.ok,err:M3.err,ms:M3.ms,parts:__m.parts,cv:M3.cv&&[M3.cv.width,M3.cv.height]})), s=v=>v.slice().sort((a,b)=>a-b), pc=(v,q)=>v.length?Math.round(s(v)[Math.min(v.length-1,Math.floor(v.length*q))]):null;
  console.log(pg,`pictures a second ${(o.n/o.t*1000).toFixed(1)}, js a picture ${pc(o.cost,0.5)} ms (95% ${pc(o.cost,0.95)}), gap ${pc(o.gap,0.5)}/${pc(o.gap,0.95)}/max ${pc(o.gap,1)} ms, click ${pc(lat,0.5)}/max ${pc(lat,1)} ms of ${lat.length}, black ${blk} of ${sm}, not 3D ${o.no3} of ${o.n}, canvas ${o.cv}, q ${o.q}, ok ${o.ok} ${o.err||''}, asks ${asks}, errors ${errs.length} ${errs[0]||''}`); console.log('  ',JSON.stringify(Object.fromEntries(Object.entries(o.parts).map(([k,v])=>[k,+(v/o.n).toFixed(1)]))));
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT}); await b.close() })();
