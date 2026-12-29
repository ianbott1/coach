/* Ian's path by real clicks: his schedule, a date, the page, Back. phone 390 and desktop 1280 */
const {chromium}=require('playwright'),path=require('path');
(async()=>{ const out=process.argv[2], b=await chromium.launch();
for(const [g,t,n] of [['football-coach-pro','Kansas City',5],['soccer-coach','Arsenal',9],['baseball-coach-pro','Seattle',12],['basketball-coach','Duke',8]]){
 for(const w of [390,1280]){ const p=await b.newPage({viewport:{width:w,height:w<500?844:900},deviceScaleFactor:1}); p.on('pageerror',e=>console.log(g,'ERR',e.message.slice(0,200)));
  await p.goto('file://'+path.resolve(process.env.DIST,g+'.html'));
  const r=await p.evaluate(([t,n])=>{ newDynasty(t,5,'T'); S.title=false; S.guide=false; S.watchMode='never'; for(let i=0;i<n;i++){ doAdvance(); if(typeof live!=='undefined'&&live)skipLive() } render(); return [SEA.step,view] },[t,n]);
  const o=await p.evaluate(()=>{ for(const v of ['schedule','sched','team','season']){ view=v; render(); if(document.querySelector('button[data-preview]'))return v } return null });
  const k=await p.$$('button[data-preview]'); console.log(g,w,JSON.stringify(r),o,'buttons',k.length); if(!k.length)continue;
  const B=p.locator('button[data-preview]').first(); await B.scrollIntoViewIfNeeded(); await p.screenshot({path:`${out}/${g}-${w}-sched.png`}); const y=await p.evaluate(()=>scrollY); await B.click();
  const m=await p.evaluate(()=>({t:(document.querySelector('.gpvtitle')||{}).textContent,over:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight}));
  await p.screenshot({path:`${out}/${g}-${w}.png`,fullPage:true}); await p.click('[data-gameback]'); console.log('  ',JSON.stringify(m),'back at',await p.evaluate(()=>[scrollY,!!document.querySelector('.gpvtitle')]),'was',y); await p.close() } } await b.close() })()
