/* round 172. The simulation IS rating-driven, through talent.base. But base is a CACHE: seeded from
   rosterElo(roster)+TB_NOISE at core/20_engine.js:565 and refreshed on a trade at core/98_trades.js:158. eff
   (core/20_engine.js:328) reads the cache and never the roster.
   So the question that could be a real bug: does the cache keep up when men DEVELOP, AGE, are SIGNED or DRAFTED?
   If it does not, a coach who signs a star sees nothing change, which is close to what the testers describe.
   This records base against rosterElo(roster) for every club, season by season.
     node tools/measure/base-drift.js [seasons] [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const YEARS=Number(process.argv[2]||4), PAGE=process.argv[3]||'basketball-coach-pro.html', TEAM=process.argv[4]||'Boston';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,PAGE)); await pg.waitForTimeout(300);
 const r=await pg.evaluate(([YEARS,TEAM])=>{
   newDynasty(TEAM,5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const snap=()=>{ const rows=NAMES.map(t=>{ const R=(U.roster&&U.roster[t])||[];
       return {rel:(R.length&&typeof rosterElo==='function')?rosterElo(R):null,
               base:(SEA.talent&&SEA.talent.base)?SEA.talent.base[t]:null} }).filter(x=>x.rel!=null&&x.base!=null);
     if(!rows.length)return null;
     const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
     const x=rows.map(r=>r.rel), y=rows.map(r=>r.base), mx=mean(x), my=mean(y);
     const cov=mean(rows.map((r,i)=>(x[i]-mx)*(y[i]-my)));
     const sx=Math.sqrt(mean(x.map(v=>(v-mx)**2))), sy=Math.sqrt(mean(y.map(v=>(v-my)**2)));
     return {corr:cov/(sx*sy||1), sx:sx, sy:sy, gap:mean(rows.map(r=>Math.abs(r.base-r.rel))), n:rows.length} };
   const out=[]; const first=snap(); if(first)out.push(Object.assign({y:SEA.year,when:'start'},first));
   for(let i=0;i<YEARS;i++){
     let g=0; while(g++<1400&&SEA.phase!=='done'){ doAdvance();
       let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     try{ openOffseason(); if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason(); render() }catch(e){ out.push({err:'offseason: '+e.message}); break }
     let gd=0; while(typeof signingOn==='function'&&signingOn()&&gd++<60){ doAdvance(); render() }
     const sn=snap(); if(sn)out.push(Object.assign({y:SEA.year,when:'after offseason '+(i+1)},sn));
   }
   return {rows:out}; }, [YEARS,TEAM]);
 console.log(`    ${PAGE}, ${TEAM}: does talent.base keep up with the roster?`);
 r.rows.forEach(x=>{ if(x.err){ console.log('    '+x.err); return }
   console.log(`    ${String(x.y)} ${String(x.when).padEnd(20)} corr ${x.corr.toFixed(3)}   rosterElo sd ${x.sx.toFixed(1)}  base sd ${x.sy.toFixed(1)}   mean gap ${x.gap.toFixed(1)} elo  (${x.n} clubs)`); });
 const ok=r.rows.filter(x=>!x.err);
 if(ok.length>1){ const d=ok[ok.length-1].gap-ok[0].gap;
   console.log(`    the gap moved ${d>=0?'+':''}${d.toFixed(1)} elo over ${ok.length-1} offseason${ok.length===2?'':'s'}`);
   console.log(`    ${d>25?'DRIFTING APART: the cache is not keeping up with the men':'the cache is tracking the roster well enough'}`); }
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
