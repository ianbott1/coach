/* Does the engine produce tackles at all, or does only the live line omit them? Print the shape of a defender's
   season stats after several games. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve(process.argv[2]||'dist','football-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Alabama',7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; render() });
 for(let i=0;i<14;i++){ await p.evaluate(()=>{ try{ if(typeof live!=="undefined"&&live)skipLive(); }catch(e){} try{ doAdvance() }catch(e){} }); await p.waitForTimeout(260) }
 const r=await p.evaluate(()=>{ const R=(SEA.roster&&SEA.roster[S.myTeam])||[];
   const D=R.filter(x=>['LB','CB','S','DL','DE','DT','EDGE'].indexOf(x.p)>=0);   /* p is the position; r is the rating */
   const cur=x=>(x.hist||[]).filter(h=>h.t===S.myTeam).slice(-1)[0];
   const withS=D.filter(x=>cur(x)&&cur(x).s);
   const keys=new Set(); withS.forEach(x=>Object.keys(cur(x).s).forEach(k=>keys.add(k)));
   return { defenders:D.length, positions:[...new Set(D.map(x=>x.p))], withASeason:withS.length,
            statKeys:[...keys], withTkl:withS.filter(x=>cur(x).s.tkl>0).length,
            sample:withS.slice(0,3).map(x=>({p:x.p, s:cur(x).s})) } });
 console.log('  defenders '+r.defenders+' '+JSON.stringify(r.positions)+'   with a season record: '+r.withASeason);
 console.log('  every stat key a defender carries: '+JSON.stringify(r.statKeys));
 console.log('  with tkl > 0: '+r.withTkl);
 console.log('  sample: '+JSON.stringify(r.sample).slice(0,260));
 await b.close(); })();
