/* Round 151: the tactical team page at 390px, which the four standard phone shots do not reach (they capture the
   TEAM tab's overview; this page opens from its own button and outranks `view` in the render chain). */
const {chromium,devices}=require('playwright'), path=require('path'), fs=require('fs');
const DIR=process.env.DIST||'dist/site', OUT=path.resolve('dist/phone');
const CASES=[['football-coach-pro.html','Kansas City'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{
  const b=await chromium.launch(); let n=0;
  for(const [f,team] of CASES){
    const tag=f.replace('.html','');
    const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
    await p.goto('file://'+path.resolve(DIR,f)); await p.waitForTimeout(600);
    await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; render() },team);
    await p.waitForTimeout(400);
    const opened=await p.evaluate(()=>{ try{ tacticsOpen=true; render(); return !!document.querySelector('.tppitch')||document.querySelector('main').innerHTML.length>0 }catch(e){ return 'THREW '+e.message } });
    await p.waitForTimeout(500);
    const file=path.join(OUT,tag+'-5-tactics.png'); await p.screenshot({path:file,fullPage:true});
    const info=await p.evaluate(()=>{ const m=document.querySelector('main');
      return { men:document.querySelectorAll('[data-tpon]').length, bench:document.querySelectorAll('[data-tpbk]').length,
               modes:document.querySelectorAll('[data-tpmode]').length, axes:document.querySelectorAll('[data-tacset]').length,
               wide:m?m.scrollWidth-m.clientWidth:0 } });
    console.log('  '+tag.replace('-coach','').padEnd(14)+' opened '+opened+'  men '+info.men+', bench '+info.bench
      +', mode buttons '+info.modes+', axis controls '+info.axes+', overflow '+info.wide+'px  -> '+path.basename(file));
    n++; await ctx.close();
  }
  await b.close(); console.log('  TACTICS SHOTS '+n+' in '+OUT);
})();
