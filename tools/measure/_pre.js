const {chromium}=require('playwright'), path=require('path');
const P=process.argv[2]||'football-coach-pro.html', T=process.argv[3]||'Green Bay';
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist',P)); await p.waitForTimeout(400);
 await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },T);
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<500;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 console.log('  '+P.replace('-coach','').replace('.html','')+': '+JSON.stringify(await p.evaluate(()=>{
   const E=live.eng||{};
   const o={ shown:(live.drives||[]).length, engDrives:Array.isArray(E.drives)?E.drives.length:null,
             engTotal:E.total!==undefined?E.total:null, engI:E.i!==undefined?E.i:null,
             engScore:(E.h!==undefined?E.h:'?')+'-'+(E.a!==undefined?E.a:'?') };
   return o; /*
   ['g','eng','full','res','sim','plan','all'].forEach(k=>{ const v=live[k];
     if(v&&typeof v==='object'){ o[k+'Keys']=Object.keys(v).slice(0,14);
       if(Array.isArray(v.drives))o[k+'Drives']=v.drives.length } });
   */ })));
 await b.close(); })();
