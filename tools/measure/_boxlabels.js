const {chromium}=require('playwright'), path=require('path');
const G=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{ const b=await chromium.launch();
 for(const [f,t] of G){ const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve('dist',f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },t);
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  let out='no box';
  for(let i=0;i<900;i++){ await p.waitForTimeout(60);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
    if(st.gone||st.done)break;
    if(st.n>0){ out=await p.evaluate(()=>{ const bx=document.querySelector('.lsbox');
      if(!bx)return 'NO .lsbox yet';
      const rows=[...bx.querySelectorAll('tr')].slice(0,4).map(r=>[...r.children].map(c=>c.textContent.trim()).join(' | '));
      return 'parent <'+(bx.parentElement?bx.parentElement.tagName.toLowerCase():'?')+'>  '+rows.join('  ;  ') });
      if(out.indexOf('NO .lsbox yet')<0)break }
    if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(12)+out.slice(0,150));
  await p.close() }
 await b.close(); })();
