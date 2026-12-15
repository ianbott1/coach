/* Round 154 (Ian, 14 December evening: "do the fields look different now when it is raining, snowing etc?").
   They did not. Round 153's weather was three lines of text and an effect on play, while the pitch, field and
   ballpark were drawn the same in a blizzard as in clear sun.

   This measures PRODUCED against SHOWN, the shape that caught soccer's missing offsides: how many live matches had
   precipitation by the engine's own generator, and how many of those actually painted it. The first version of
   this test is why the test exists at all: it read svg.field, found 26 wet matches drawing nothing, and the fault
   was mine, not the engine's. fieldSVG has no callers in either sport and the real surface is a 2D canvas.

   Groups, each counted and each REQUIRED to be non-empty:
     shown      a wet match paints particles on the surface
     pixels     painting actually changes the canvas (a count of pixels that moved, not a claim that a call ran)
     clear      a clear sky paints nothing, so the layer is gated and not always on
     tint       a match with weather lays a tint over the surface
     stable     the same match and the same frame give the SAME particle positions twice
     moves      consecutive frames give DIFFERENT positions, so it falls rather than sitting still
     indoor     basketball and hockey paint none of it at all
     sev        severity 2 is heavier than severity 1 for the same kind

     node test/wx-visible.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const OUT=[['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Boston']];
const IN_=[['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston']];
const G={}, fails=[];
const ok=(g,cond,msg)=>{ G[g]=(G[g]||0)+1; if(!cond)fails.push(g+': '+msg) };

/* Everything below is read from the page itself: the live weather, what the painters do to a real canvas, and how
   many pixels that paint actually changed. */
const probe=p=>p.evaluate(()=>{
  const w=(typeof wxLiveNow==="function")?wxLiveNow():null;
  const mk=()=>{ const c=document.createElement('canvas'); c.width=320; c.height=170; return c.getContext('2d') };
  const count=x=>{ const d=x.getImageData(0,0,320,170).data; let n=0; for(let i=3;i<d.length;i+=4)if(d[i]>0)n++; return n };
  const a=mk(), before=count(a);
  const tint=(typeof wxPaintTint==="function")?wxPaintTint(a,320,170):false;
  const n1=(typeof wxPaintFall==="function")?wxPaintFall(a,320,170,1.0):0;
  const after=count(a);
  const at=t=>(typeof wxFallAt==="function"&&w)?wxFallAt(w,320,170,t).map(q=>q.x.toFixed(2)+','+q.y.toFixed(2)).join('|'):'';
  let hev=null;
  if(w&&typeof wxFallAt==="function"){ const h=Object.assign({},w,{sev:2}), l=Object.assign({},w,{sev:1});
    hev=[wxFallAt(l,320,170,1).length, wxFallAt(h,320,170,1).length] }
  return { kind:w&&w.kind, sev:w&&w.sev, tint:tint, n:n1, before:before, after:after,
           t1:at(1.0), t1b:at(1.0), t2:at(1.6), sev12:hev } });

(async()=>{
  const b=await chromium.launch();
  let seen=0, wet=0, drew=0, lines=[];
  for(const [f,team] of OUT){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
    let gw=0, gc=0;
    for(let step=0; step<30 && (gw<3||gc<2); step++){
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
        await p.evaluate(()=>doAdvance()); await p.waitForTimeout(240) }
      if(!await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
      const r=await probe(p); seen++;
      if(r.kind==="rain"||r.kind==="snow"){ wet++; if(r.n>0)drew++;
        if(gw<3){ gw++;
          ok('shown', r.n>0, `${f}: ${r.kind}/${r.sev} produced and ${r.n} particles painted`);
          ok('pixels', r.after>r.before, `${f}: ${r.kind} painted but the canvas did not change (${r.before} to ${r.after})`);
          ok('tint', r.tint===true, `${f}: ${r.kind} laid no tint over the surface`);
          ok('stable', r.t1===r.t1b&&r.t1.length>0, `${f}: the same frame drew different positions twice`);
          ok('moves', r.t1!==r.t2, `${f}: consecutive frames are identical, so nothing falls`);
          ok('sev', r.sev12&&r.sev12[1]>r.sev12[0], `${f}: severity 2 is not heavier than 1 (${JSON.stringify(r.sev12)})`);
          lines.push(`    ${f} ${r.kind}/${r.sev}: ${r.n} particles, pixels ${r.before} to ${r.after}, sev1/2 ${JSON.stringify(r.sev12)}`) } }
      else if(r.kind==="clear"&&gc<2){ gc++;
        ok('clear', r.n===0&&r.after===r.before, `${f}: a clear sky painted ${r.n} particles`);
        lines.push(`    ${f} clear: ${r.n} particles, pixels ${r.before} to ${r.after}`) }
      await p.evaluate(()=>{ if(typeof skipLive==="function")skipLive(); else live=null; render() });
      await p.waitForTimeout(140) }
    await p.context().close() }
  /* Round 154: the rewatch, which the football session measured as broken on my code: wxLiveNow read `live` alone,
     so a replay drew a clear field while the text line above still named snow. Both now resolve through one
     function, so this group asserts they AGREE, which is the property that matters. */
  for(const [f,team] of OUT){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
    for(let k=0;k<6;k++){ await p.evaluate(()=>{ if(typeof live!=="undefined"&&live){ if(typeof skipLive==="function")skipLive(); live=null } doAdvance() }); await p.waitForTimeout(260) }
    const r=await p.evaluate(()=>{
      /* a finished game of this season, replayed the way the Rewatch button does it */
      /* Pick a WET fixture on purpose. The first version took the first replayable game, landed on a clear one and
         skipped its own painting check, which is the vacuous-group trap: the case must be built, not waited for. */
      let G=null, st=null, fallback=null, fst=null;
      for(let w=0; w<(SEA.weeks||[]).length && !G; w++){ const wk=SEA.weeks[w];
        ((wk&&wk.games)||[]).forEach(g=>{ if(G||!g)return;
          const at=(g.neutral&&g.site)?g.site:g.home;
          let wx=null; try{ wx=wxFor(at,g.away,SEA.year,w) }catch(e){}
          const wet=wx&&(wx.kind==='rain'||wx.kind==='snow');
          if(!wet&&fallback)return;
          const rg=g.drives?g:(typeof replayGame==="function"?replayGame(g,w):null);
          if(!(rg&&rg.drives&&rg.drives.length))return;
          if(wet){ G=rg; st=w } else if(!fallback){ fallback=rg; fst=w } }) }
      if(!G&&fallback){ G=fallback; st=fst }
      if(!G)return {none:true};
      if(typeof live!=="undefined")live=null;
      if(typeof startWatch==="function")startWatch(G);
      if(typeof watch!=="undefined"&&watch)watch.step=st;
      const w=(typeof wxLiveNow==="function")?wxLiveNow():null;
      const words=(typeof wxLiveHTML==="function")?wxLiveHTML():'';
      const c=document.createElement('canvas'); c.width=320; c.height=170; const x=c.getContext('2d');
      const tint=(typeof wxPaintTint==="function")?wxPaintTint(x,320,170):false;
      const n=(typeof wxPaintFall==="function")?wxPaintFall(x,320,170,1.0):0;
      return { kind:w&&w.kind, words:/wxline/.test(words), n:n, tint:tint, step:st, wet:!!(w&&(w.kind==='rain'||w.kind==='snow')) } });
    if(r&&!r.none){
      ok('rewatch', !!r.kind===r.words, `${f}: the text line and the resolver disagree (kind ${r.kind}, line ${r.words})`);
      ok('wetrewatch', r.wet, `${f}: no wet fixture was replayable, so the painting case never ran`);
      if(r.wet)ok('rewatch', r.n>0&&r.tint, `${f}: a rewatch in ${r.kind} painted ${r.n} particles, tint ${r.tint}`);
      lines.push(`    ${f} rewatch (step ${r.step}): kind ${r.kind}, text line ${r.words}, ${r.n} particles, tint ${r.tint}`) }
    else lines.push(`    ${f} rewatch: no replayable game found`);
    await p.context().close() }
  for(const [f,team] of IN_){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
    for(let i=0;i<10;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
      await p.evaluate(()=>doAdvance()); await p.waitForTimeout(240) }
    const r=await probe(p);
    ok('indoor', r.n===0&&!r.tint&&r.after===r.before, `${f}: an indoor game painted ${r.n} particles, tint ${r.tint}`);
    lines.push(`    ${f} indoor: kind ${r.kind}, ${r.n} particles, tint ${r.tint}`);
    await p.context().close() }
  await b.close();
  console.log(lines.join('\n'));
  console.log(`  live matches read ${seen}, with precipitation ${wet}, of those painting it ${drew}`);
  console.log('  groups ' + JSON.stringify(G));
  const empty=['shown','pixels','clear','tint','stable','moves','indoor','sev','rewatch','wetrewatch'].filter(k=>!G[k]);
  if(empty.length)fails.push('EMPTY GROUPS: '+empty.join(', '));
  if(fails.length){ fails.slice(0,12).forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length) }
  else console.log('MATCH');
})();
