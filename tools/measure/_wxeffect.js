/* Round 153: does the weather actually reach the play, and by how much? Same dice, same clubs, one game played in
   each condition. If clear and heavy snow come out identical, the plumbing is not connected. */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve(DIST,'football-coach.html')); await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{
   newDynasty('Alabama',7,'T'); S.title=false;
   const run=(wx,n)=>{ let pts=0, fg=0, to=0;
     for(let i=0;i<n;i++){ const rng=new RNG(1000+i);   /* the real constructor, read from core 20_engine.js:492, not guessed */
       const g=playGame(rng,1500,1500,"balanced","balanced",wx?{wx:wx}:null);
       pts+=g.h+g.a; (g.drives||[]).forEach(d=>{ if(d.kind==="FG")fg++; if(d.kind==="TO"||d.kind==="INT"||d.kind==="FUM")to++ }) }
     return {pts:+(pts/n).toFixed(2), fg:+(fg/n).toFixed(2), to:+(to/n).toFixed(2)} };
   const N=400;
   return { eng:ENGINE_V,
     clear:run({kind:"clear",sev:0,temp:70,wind:5},N),
     none:run(null,N),
     rain2:run({kind:"rain",sev:2,temp:50,wind:12},N),
     snow2:run({kind:"snow",sev:2,temp:25,wind:14},N),
     wind2:run({kind:"wind",sev:2,temp:55,wind:28},N),
     dome:run({kind:"dome",sev:0,temp:70,wind:0,dome:true},N) } });
 console.log('  engine '+r.eng+', 400 games each, same dice');
 Object.keys(r).filter(k=>k!=='eng').forEach(k=>console.log('    '+k.padEnd(7)
   +'points '+String(r[k].pts).padStart(6)+'   field goals '+String(r[k].fg).padStart(5)+'   turnovers '+String(r[k].to).padStart(5)));
 await b.close(); })();
