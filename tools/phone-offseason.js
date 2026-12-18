/* The offseason market screens at 390px, which phone-shots.js does not cover: it draws the title, the team
   page, a live match and a box score, and never an offseason list. Round 143 put a nation tag on those rows,
   so they need reading at phone width for a wrapped row or a pushed button.
     DIST=dist/site node tools/phone-offseason.js     shots in dist/phone-off */
const path=require('path'),fs=require('fs');
const {chromium,devices}=require(path.join(__dirname,'..','node_modules','playwright'));
const DIST=path.resolve(process.env.DIST||'dist/site');
const OUT=path.join(__dirname,'..','dist','phone-off');
const GAMES=[['football-coach.html','Clemson'],['football-coach-pro.html','Detroit'],
  ['basketball-coach.html','Duke'],['basketball-coach-pro.html','Boston'],
  ['hockey-coach-pro.html','Boston'],['soccer-coach.html','Arsenal'],['baseball-coach-pro.html','Boston']];
(async()=>{
  fs.mkdirSync(OUT,{recursive:true});
  const b=await chromium.launch(); let shots=0,missing=0;
  for(const [file,team] of GAMES){
    const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
    p.on('pageerror',()=>{});
    await p.goto('file://'+path.resolve(DIST,file));
    await p.waitForFunction(()=>typeof window.newDynasty==='function'||document.querySelector('#app'),{timeout:30000}).catch(()=>{});
    const ok=await p.evaluate(async(tm)=>{
      try{
        newDynasty(tm,5,'T'); S.watchMode="never"; S.guide=false;
        let g=0; while(g++<400&&SEA.phase!=='done')simAdvance();
        if(SEA.phase!=='done')return 'season never finished';
        openOffseason(); render();
        /* the screen opens on whatever stage the league prefers, which may have no player rows at all:
           the first version shot soccer's Training focus and showed none of the rows this exists to read.
           Jump to the first row that actually carries a nation tag, and fail when the screen has none. */
        const tag=document.querySelector('.nattag');
        if(!tag)return 'no tagged row on the offseason screen';
        tag.scrollIntoView({block:'center'});
        return null;
      }catch(e){ return String(e.message||e) }
    },team).catch(e=>String(e));
    if(ok){ console.log(`  MISSING ${file}: ${ok}`); missing++ }
    else { const f=path.join(OUT,file.replace('.html','')+'-offseason.png');
      await p.screenshot({path:f,fullPage:false}); shots++; console.log(`  ok   ${file} -> ${path.basename(f)}`) }
    await ctx.close();
  }
  await b.close();
  console.log(missing?`MISSING ${missing}; SHOTS ${shots} in ${OUT}`:`SHOTS ${shots} in ${OUT}`);
})();
