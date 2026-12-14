const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('dist','soccer-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<500;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 const acts=()=>p.evaluate(()=>{ try{ const side=live.userIsHome?'home':'away';
   const A=(live.eng&&typeof live.eng.actsFor==='function')?live.eng.actsFor(side):null;
   return { pm:JSON.stringify(live.pm||[]).slice(0,200),
            planMid:(S.planMid&&live.ckey&&S.planMid[live.ckey])?JSON.stringify(S.planMid[live.ckey]).slice(0,120):null,
            done:(live.eng&&live.eng.acts)?JSON.stringify(live.eng.acts).slice(0,120):null,
            available:A?A.length:null, ids:A?A.map(x=>x.id).slice(0,10):null,
            actsOn:(typeof liveActsOn==="function")?liveActsOn():'no such function',
            live:!!scTacticsLive() } }catch(e){ return {threw:String(e.message)} } });
 await p.evaluate(()=>{ document.getElementById('wtactics').click() });
 console.log('  on the tactics page, mid-game path live: '+JSON.stringify(await acts()));
 /* the bench man must be in the SAME UNIT as the man picked (the handler returns at once when u differs) */
 const one=await p.evaluate(()=>{ const on=[...document.querySelectorAll('[data-tacon]')], inn=[...document.querySelectorAll('[data-tacin]')];
   const units=new Set(inn.map(x=>x.dataset.tacin.split(':')[0]));
   const o=on.find(x=>units.has(x.dataset.tacon.split(':')[0]));
   if(!o)return {no:'no pitch man shares a unit with the bench', benchUnits:[...units], pitchUnits:[...new Set(on.map(x=>x.dataset.tacon.split(':')[0]))]};
   o.click();
   return {picked:o.dataset.tacon, pick:(typeof scPick!=="undefined")?JSON.stringify(scPick):null} });
 console.log('  picked a man on the pitch: '+JSON.stringify(one));
 const two=await p.evaluate(()=>{ const inn=[...document.querySelectorAll('[data-tacin]')];
   const u=scPick?String(scPick.u):null;
   const i2=inn.find(x=>x.dataset.tacin.split(':')[0]===u); if(!i2)return {no:'no bench man in unit '+u};
   i2.click();
   return {pressed:i2.dataset.tacin, armed:(typeof PLAN_ARM!=="undefined"&&PLAN_ARM)?JSON.stringify(PLAN_ARM).slice(0,90):null} });
 console.log('  pressed a man on the bench: '+JSON.stringify(two));
 await p.waitForTimeout(400);
 const three={skipped:'the swap is one press once a man is picked'};
 console.log('  pressed again after 400ms: '+JSON.stringify(three)+'   acts now: '+JSON.stringify(await acts()));
 await b.close(); })();
