/* A player's photo is the whole face (Ian, 30 December 2026: "these players look 3D but really weird").
   In all seven games, on a graphics chip:
   1. the first photo after a long busy stretch waits for the skin pictures (it was drawn without skin or eyebrows and kept);
   2. a photo taken after a match that ran slowly is the same picture as one taken before it (it was drawn with the few flat
      faces meant for men far away: no eyeballs), and the match's own setting is put back.
     node test/photo-whole.js [dist] */
const path=require('path'),{chromium,devices}=require('playwright'); const DIST=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist'));
const G={nfl:['football-coach-pro.html','Kansas City'],cfb:['football-coach.html','Alabama'],nba:['basketball-coach-pro.html','Boston'],ncaab:['basketball-coach.html','Duke'],nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Wrexham'],mlb:['baseball-coach-pro.html','Seattle']};
(async()=>{ const b=await chromium.launch({args:process.platform==='darwin'?['--use-angle=metal']:[]}); let bad=0, n=0; const w=process.argv.slice(3);
  for(const lg of w.length?w:Object.keys(G)){ const c=await b.newContext({...devices['iPhone 13']}), p=await c.newPage(); p.on('pageerror',e=>{ bad++; console.log(lg,'PAGE ERROR',e.message) });
    await p.goto('file://'+path.join(DIST,G[lg][0])+'?3d=soft'); await p.waitForFunction(()=>typeof newDynasty==='function',{timeout:60000});
    const r=await p.evaluate(async t=>{ const L=[], o=m3Photo; m3Photo=function(){ L.push(M3HR.ok); return o.apply(null,arguments) };
      const t0=Date.now(); newDynasty(t,5,'T'); render(); while(Date.now()-t0<7000)render();   /* busy, and never a free moment */
      for(let i=0;i<100&&L.length<2;i++){ render(); await new Promise(r=>setTimeout(r,100)) }
      const f=q=>{ M3.q=q; const u=o('Beau Vogt','#C41230',27); return [u,M3.q] }; f(0); const a=f(0), z=f(3), again=f(0); return {photos:L.length,bare:L.filter(k=>k<4).length,steady:a[0]===again[0],slowSame:a[0]===z[0],kept:z[1]===3} },G[lg][1]);
    const ok=r.photos>0&&!r.bare&&r.steady&&r.slowSame&&r.kept; n++; if(!ok)bad++; console.log(lg,JSON.stringify(r),ok?'ok':'BAD'); await c.close() }
  await b.close(); console.log(bad||!n?'MISMATCH':'MATCH',n,'games'); process.exit(bad||!n?1:0) })();
