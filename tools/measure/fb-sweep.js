/* Does engine 61's overshoot scale with the TARGET or with N, the number of series a drive needs?
   fbPlayDrive sets N=ceil((100-start)/10) and c=oTd^(1/N), and fbPlaySeries splits each series into four downs
   with d=1-(1-cc)^(1/4). Both compose multiplicatively, so a low target compounds more. Sweep A holds the start
   yard still and walks the target; sweep B holds the target still and walks the start yard, which walks N alone.
   Setup is the one proven in fb-td.js: opponent from SEA.roster's keys, ctx built INSIDE atEngine. */
const {chromium}=require('playwright'), path=require('path');
const N=+(process.argv[2]||20000);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html'));
 await pg.waitForTimeout(300);
 const r=await pg.evaluate((N)=>{
   newDynasty('Kansas City',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const opp=Object.keys(SEA.roster||{}).find(t=>t!==S.myTeam);
   [S.myTeam,opp].forEach(t=>{ (SEA.roster[t]||[]).forEach(p=>{ if(p)p.r=60 }) });
   let ctx=null;
   try{ atEngine(61,()=>{ ctx=gameCtx(S.myTeam,opp,SEA.year,SEA.step,SEA); fbSpecSet(ctx,true) }) }
   catch(e){ return {err:'setup threw: '+String(e&&e.message).slice(0,110)} }
   if(!atEngine(61,()=>fbPlayOn()))return {err:'fbPlayOn false after setup'};
   const cell=(start,oTd,aggr)=>{ const rng=new RNG(12345); let td=0, ok=0; aggr=aggr||'balanced';
     for(let i=0;i<N;i++){ const res=atEngine(61,()=>fbPlayDrive(rng,start,aggr,null,oTd,0.2,0.1));
       if(!res)continue; ok++; if(res.kind==='TD')td++ }
     const got=ok?td/ok:0;
     return {start:start, aggr:aggr, n:Math.max(1,Math.ceil(Math.max(1,100-start)/10)), oTd:oTd, got:got, ok:ok,
             se:ok?Math.sqrt(got*(1-got)/ok):0} };
   const A=[0.05,0.10,0.15,0.20,0.25,0.30,0.35,0.40,0.45].map(o=>cell(40,o));
   const B=[10,20,30,40,50,60,70,80,90].map(s=>cell(s,0.20));
   const C=['balanced','safe','aggressive','urgent'].map(a=>cell(40,0.1227,a));
   return {A:A,B:B,C:C}; }, N);
 if(r.err){ console.log('    '+r.err) } else {
   const show=(title,rows)=>{ console.log('    '+title);
     console.log('      start |  N | aggr       |  target | realized |  gap pts |   SE  | gap/SE');
     rows.forEach(c=>console.log('        '+String(c.start).padStart(3)+'  |'+String(c.n).padStart(3)+' | '+String(c.aggr).padEnd(10)
       +' | '+c.oTd.toFixed(3).padStart(7)+' | '+c.got.toFixed(4).padStart(8)+' | '
       +((c.got-c.oTd)*100).toFixed(2).padStart(8)+' | '+(c.se*100).toFixed(2).padStart(5)+' | '
       +(c.se?((c.got-c.oTd)/c.se).toFixed(1):'').padStart(6))) };
   show('SWEEP A: start 40 fixed (N=6), target walked', r.A);
   console.log('');
   show('SWEEP B: target 0.200 fixed, start walked so N alone changes', r.B);
   console.log('');
   show("SWEEP C: the gate's own 40 safe target 0.1227, aggression walked", r.C);
 }
 await b.close(); })();
