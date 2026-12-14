/* Round 153: the direct check that weather reaches play in soccer and baseball. Same dice, same clubs, one
   condition against another. If clear and heavy rain come out identical the multiplier is not connected. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist', PAGE=process.argv[3], TEAM=process.argv[4];
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve(DIST,PAGE)); await p.waitForTimeout(400);
 const r=await p.evaluate(([t])=>{ newDynasty(t,7,'T'); S.title=false;
   const run=(wx,n)=>{ let tot=0, hr=0;
     for(let i=0;i<n;i++){ const rng=new RNG(2000+i);
       const g=playGame(rng,1500,1500,"balanced","balanced",wx?{wx:wx}:null);
       tot+=g.h+g.a;
       try{ (g.pbp||g.plays||[]).forEach(x=>{ if(/homer|home run/i.test(JSON.stringify(x)))hr++ }) }catch(e){} }
     return {avg:+(tot/n).toFixed(3), hr:hr} };
   const N=500;
   return { eng:ENGINE_V,
     clear:run({kind:"clear",sev:0,temp:70,wind:5},N),
     rain1:run({kind:"rain",sev:1,temp:55,wind:10},N),
     rain2:run({kind:"rain",sev:2,temp:50,wind:14},N),
     cold2:run({kind:"cold",sev:2,temp:8,wind:10},N),
     heat2:run({kind:"heat",sev:2,temp:101,wind:4},N),
     dome:run({kind:"dome",sev:0,temp:70,wind:0,dome:true},N) } }, [TEAM]);
 console.log('  '+PAGE.replace('-coach','').replace('.html','')+'  engine '+r.eng+', 500 games each on the same dice');
 Object.keys(r).filter(k=>k!=='eng').forEach(k=>console.log('    '+k.padEnd(7)+'score a game '+String(r[k].avg).padStart(7)));
 await b.close(); })();
