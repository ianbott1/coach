/* Why is a 40 cut to a sixth while an 80 gains 9%? The stated model, (r-mean)*0.05 in log-odds, cannot do that if
   the mean is near 50. So measure the mechanism: for real pools, print the shot-share-weighted mean that
   hkShotPool returns, the plain unweighted mean of the same men, the spread, and the corr that :258 computes. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','hockey-coach-pro.html'));
 await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{
   newDynasty('Toronto',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   try{ U.engV=60 }catch(e){} try{ window.ENGINE_V=60 }catch(e){}
   const out={engine:(typeof ENGINE_V!=='undefined'?ENGINE_V:'?'), pools:[]};
   const my=S.myTeam;
   /* lopsided, the same shape the tally uses: one man 80, one 40, the rest 50 */
   const R=SEA.roster[my]||[]; R.forEach(p=>{ if(p)p.r=50 });
   const idx=[]; R.forEach((p,i)=>{ if(p)idx.push(i) });
   if(idx.length>2){ R[idx[0]].r=80; R[idx[1]].r=40 }
   try{ if(typeof rosterElo==='function'&&SEA.talent&&SEA.talent.base)
     SEA.talent.base[my]=rosterElo(R) }catch(e){}
   if(typeof hkShotPool!=='function')return {err:'hkShotPool not on the page'};
   const pool=hkShotPool(my);
   if(!pool)return {err:'hkShotPool returned null'};
   const rs=pool.L.map(o=>(o.p&&typeof o.p.r==='number')?o.p.r:null).filter(x=>x!=null);
   const ws=pool.L.map(o=>o.w||0);
   const plain=rs.reduce((a,x)=>a+x,0)/Math.max(1,rs.length);
   out.men=pool.L.length;
   out.weightedMean=Math.round(pool.mean*100)/100;
   out.plainMean=Math.round(plain*100)/100;
   out.ratings=rs.slice(0,8).join(',');
   out.weights=ws.slice(0,8).map(w=>Math.round(w*1000)/1000).join(',');
   /* what the engine hands each band against one fixed base */
   const base=0.0997;
   const probe=(rr)=>{ const b=base, L0=Math.log(b/(1-b)), sg=x=>1/(1+Math.exp(-x));
     let Tw=0, ex=0;
     for(const o of pool.L){ const w=o.w||0; if(!(w>0))continue; Tw+=w;
       const r2=(o.p&&typeof o.p.r==='number')?o.p.r:pool.mean;
       ex+=w*sg(L0+(r2-pool.mean)*0.05) }
     const corr=(Tw>0&&ex>0)?b/(ex/Tw):1;
     const z=L0+(rr-pool.mean)*0.05;
     return {p:Math.round(1/(1+Math.exp(-z))*corr*10000)/10000, corr:Math.round(corr*1000)/1000} };
   out.at40=JSON.stringify(probe(40)); out.at50=JSON.stringify(probe(50)); out.at80=JSON.stringify(probe(80));
   return out; });
 Object.keys(r).forEach(k=>console.log('    '+k+': '+r[k]));
 await b.close(); })();
