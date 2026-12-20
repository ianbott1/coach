/* Verify the per-position ladder DIRECTLY. The flat-squad gate cannot see it, and d.pn would only show it through
   the highlight path. fbPlayMan(pool,pos,u) IS the ladder, so call it across u in [0,1) and tally which depth rank
   comes back. Expect QB 85/15, RB 79/21, WR 65/26/9, WR2 56/44, and everything else the aggregate 70.7/27.0/2.3. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html'));
 await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{
   newDynasty('Kansas City',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   try{ U.engV=61 }catch(e){} try{ window.ENGINE_V=61 }catch(e){}
   const out={engine:(typeof ENGINE_V!=='undefined'?ENGINE_V:'?'), rows:[]};
   if(typeof fbPlayPool!=='function')return {err:'fbPlayPool not on the page'};
   if(typeof fbPlayMan!=='function')return {err:'fbPlayMan not on the page'};
   const pool=fbPlayPool(S.myTeam);
   if(!pool||!pool.by)return {err:'fbPlayPool gave no pool'};
   const N=200000;
   ['QB','RB','WR','WR2','OT','CB'].forEach(pos=>{
     const L=pool.by[pos]; if(!L||!L.length)return;
     /* rank by rating within the pool list, best first, which is the order fbPlayPool builds */
     const idxOf=new Map(); L.forEach((m,i)=>idxOf.set(m,i));
     const tally=new Array(Math.min(6,L.length)).fill(0); let n=0;
     for(let k=0;k<N;k++){ const m=fbPlayMan(pool,pos,(k+0.5)/N);
       if(!m)continue; const i=idxOf.get(m); if(i==null||i>=tally.length)continue; tally[i]++; n++ }
     if(n)out.rows.push([pos, L.length, tally.map(c=>(c/n*100).toFixed(1)+'%').join(' ')]);
   });
   return out; });
 if(r.err){ console.log('    '+r.err) } else {
   console.log('    engine: '+r.engine);
   console.log('    position | men | share by depth rank (1st, 2nd, 3rd, ...)        | expected');
   const EXP={QB:'85/15',RB:'79/21',WR:'65/26/9',WR2:'56/44',OT:'aggregate 70.7/27.0/2.3',CB:'aggregate 70.7/27.0/2.3'};
   r.rows.forEach(([p,n,sh])=>console.log('        '+p.padEnd(5)+'  |'+String(n).padStart(4)
     +' | '+sh.padEnd(42)+'| '+(EXP[p]||'')));
 }
 await b.close(); })();
