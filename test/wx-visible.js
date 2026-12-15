/* Round 154 (Ian, 14 December evening: "do the fields look different now when it is raining, snowing etc?").
   They did not. Round 153's weather was three lines of text and an effect on play, while the pitch, field and
   ballpark were drawn the same in a blizzard as in clear sun.

   This measures PRODUCED against SHOWN, which is the shape that caught soccer's missing offsides: how many live
   matches had precipitation by the engine's own generator, and how many of those actually drew it on the surface.
   A sky the engine makes and the screen never shows is the fault this test exists for.

   Groups, each counted and each REQUIRED to be non-empty:
     shown      a match with precipitation draws particles on the surface
     clear      a clear match draws no particles (so the layer is gated, not always on)
     tint       a match with weather lays a tint over the playing surface
     stable     the same fixture drawn twice gives particles in the SAME places (the replay contract: _rp is not
                saved, a load replays the season, so a sky built from Math.random or a clock would move)
     indoor     basketball and hockey draw none of it at all
     clip       the layer is clipped to the playing area, so the tint never reaches the page around it

     node test/wx-visible.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const OUT=[['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Boston']];
const IN_=[['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston']];
const G={}, fails=[];
const ok=(g,cond,msg)=>{ G[g]=(G[g]||0)+1; if(!cond)fails.push(g+': '+msg) };

const read=p=>p.evaluate(()=>{
  const w=(typeof wxLiveNow==="function")?wxLiveNow():null;
  const svg=document.querySelector('svg.field');
  const ps=svg?Array.from(svg.querySelectorAll('.wxp')):[];
  const layer=svg?svg.querySelector('.wxfx'):null;
  const tint=layer?layer.querySelector('rect'):null;
  const clipped=layer&&layer.parentElement?(layer.parentElement.getAttribute('clip-path')||''):'';
  return { kind:w&&w.kind, sev:w&&w.sev, n:ps.length, tint:!!tint,
           clip:clipped, coords:ps.slice(0,6).map(e=>e.getAttribute('cx')||e.getAttribute('x1')).join(',') } });

(async()=>{
  const b=await chromium.launch();
  let seen=0, wet=0, drew=0, lines=[];
  for(const [f,team] of OUT){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
    let got={wet:0,clear:0};
    for(let step=0; step<26 && (got.wet<3||got.clear<2); step++){
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
        await p.evaluate(()=>doAdvance()); await p.waitForTimeout(260) }
      if(!await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
      const r=await read(p); seen++;
      if(r.kind==="rain"||r.kind==="snow"){
        wet++; if(r.n>0)drew++;
        if(got.wet<3){ got.wet++;
          ok('shown', r.n>0, `${f}: ${r.kind}/${r.sev} produced and ${r.n} particles drawn`);
          ok('tint', r.tint, `${f}: ${r.kind} drew no tint over the surface`);
          ok('clip', /url\(#/.test(r.clip), `${f}: the layer is not clipped (clip-path "${r.clip}")`);
          const again=await p.evaluate(()=>{ render(); return null })||await read(p);
          ok('stable', again.coords===r.coords, `${f}: the same fixture moved its particles between two draws`);
          lines.push(`    ${f} ${r.kind}/${r.sev}: ${r.n} particles, tint ${r.tint}, clip ${r.clip}`) } }
      else if(r.kind==="clear"&&got.clear<2){ got.clear++;
        ok('clear', r.n===0, `${f}: a clear sky drew ${r.n} particles`);
        lines.push(`    ${f} clear: ${r.n} particles`) }
      await p.evaluate(()=>{ if(typeof skipLive==="function")skipLive(); else live=null; render() });
      await p.waitForTimeout(150) }
    await p.context().close() }
  for(const [f,team] of IN_){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
    for(let i=0;i<10;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break;
      await p.evaluate(()=>doAdvance()); await p.waitForTimeout(260) }
    const r=await read(p);
    ok('indoor', r.n===0&&!r.tint, `${f}: an indoor game drew ${r.n} particles`);
    lines.push(`    ${f} indoor: ${r.n} particles, tint ${r.tint}`);
    await p.context().close() }
  await b.close();
  console.log(lines.join('\n'));
  console.log(`  live matches read ${seen}, with precipitation ${wet}, of those drawing it ${drew}`);
  console.log('  groups ' + JSON.stringify(G));
  const empty=['shown','clear','tint','stable','indoor','clip'].filter(k=>!G[k]);
  if(empty.length)fails.push('EMPTY GROUPS: '+empty.join(', '));
  if(fails.length){ fails.slice(0,10).forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length) }
  else console.log('MATCH');
})();
