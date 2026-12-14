const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<900;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 const r=await p.evaluate(()=>{ const g=s=>{ const e=document.querySelector(s); if(!e)return s+': none';
     const b=e.getBoundingClientRect(); return s+': '+Math.round(b.left)+'-'+Math.round(b.right) };
   const pan=document.querySelector('details.livestats');
   const dc=[...document.querySelectorAll('#app *')].find(e=>/DRIVE CHART/i.test((e.textContent||'').slice(0,40)));
   let chain='';
   if(dc){ let e=dc, out=[]; for(let i=0;i<4&&e;i++){ const b=e.getBoundingClientRect();
     out.push((e.className||e.tagName)+' '+Math.round(b.left)+'-'+Math.round(b.right)); e=e.parentElement }
     chain='chart chain: '+out.join(' < ') }
   return [g('#app'), g('details.livestats'), chain,
     'panel parent: '+(pan&&pan.parentElement?pan.parentElement.id||pan.parentElement.className||pan.parentElement.tagName:'?'),
     '#app maxWidth '+getComputedStyle(document.getElementById('app')).maxWidth].join('   ') });
 console.log('  '+r); await b.close(); })();
