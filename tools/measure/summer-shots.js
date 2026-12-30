/* The summer's hard choices and the short page after them, as a phone shows them (390px), and what the page measures.
     DIST=dist node tools/measure/summer-shots.js <out folder> [lg ...] */
const path=require('path'),fs=require('fs'),{chromium,devices}=require('playwright'); const DIST=path.resolve(process.env.DIST||'dist'), OUT=path.resolve(process.argv[2]||'/tmp/shots');
const G={nfl:['football-coach-pro.html','Kansas City'],cfb:['football-coach.html','Alabama'],nba:['basketball-coach-pro.html','Boston'],ncaab:['basketball-coach.html','Duke'],nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Wrexham'],mlb:['baseball-coach-pro.html','Seattle']};
(async()=>{ fs.mkdirSync(OUT,{recursive:true}); const b=await chromium.launch(), w=process.argv.slice(3);
  for(const lg of w.length?w:Object.keys(G)){ const ctx=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:+(process.env.SCALE||1)}), p=await ctx.newPage(); p.on('pageerror',e=>console.log(lg,'PAGE ERROR',e.message));
    await p.goto('file://'+path.join(DIST,G[lg][0])+'?3d=soft'); await p.waitForFunction(()=>typeof newDynasty==='function',{timeout:60000});
    await p.evaluate(t=>{ newDynasty(t,5,'T'); S.watchMode='never'; S.guide=false; let g=0; while(!S.off&&g++<900)simAdvance(); signingClose(); render() },G[lg][1]);
    for(let i=1;i<6&&await p.evaluate(()=>mtOn());i++){ await p.waitForFunction(()=>[...document.querySelectorAll('.mtg svg.pface')].every(x=>x.hasAttribute('data-p3')),{timeout:20000}).catch(()=>console.log(lg,i,'NO 3D PHOTO')); await p.waitForTimeout(500); await p.screenshot({path:path.join(OUT,`${lg}-${i}.png`),fullPage:true});
      console.log(lg,i,JSON.stringify(await p.evaluate(()=>({h:document.documentElement.scrollHeight,sideways:document.documentElement.scrollWidth-innerWidth,low:Math.round(Math.min(...[...document.querySelectorAll('.mtg button')].map(x=>x.getBoundingClientRect().height)))}))));
      await p.evaluate(i=>{ const O=mtChoices(mtKeys(S.off.meet)[S.off.meet.at],S.off.meet.cast[mtKeys(S.off.meet)[S.off.meet.at]]); mtAnswer(O[i%2].id); render() },i) }
    await p.waitForTimeout(900); await p.screenshot({path:path.join(OUT,`${lg}-page.png`),fullPage:true}); const short=await p.evaluate(()=>[document.documentElement.scrollHeight,document.querySelectorAll('#view button').length,document.documentElement.scrollWidth-innerWidth]);
    await p.evaluate(()=>{ S.off.full=1; render() }); console.log(lg,'short page',JSON.stringify(short),'full page',JSON.stringify(await p.evaluate(()=>[document.documentElement.scrollHeight,document.querySelectorAll('#view button').length]))); await ctx.close() }
  await b.close() })();
