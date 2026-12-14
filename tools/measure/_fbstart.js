const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{ const b=await chromium.launch();
 for(const [f,t] of [['football-coach.html','Alabama'],['football-coach-pro.html','Green Bay']]){
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; render() },t);
  const r=await p.evaluate(()=>{ view='roster'; gameSel=null; playerSel=null; tacticsOpen=false; render();
    const A=document.getElementById('app');
    const heads=[...A.querySelectorAll('.grouphead')].map(h=>h.textContent.trim()).slice(0,14);
    /* men per position group, as the screen lists them */
    const rows=[...A.querySelectorAll('[data-pl]')].length;
    const txt=A.textContent.replace(/\s+/g,' ');
    const starters=(txt.match(/Starters?/g)||[]).length;
    return {heads, clickableMen:rows, mentionsStarters:starters,
            rosterSize:(SEA.roster&&SEA.roster[S.myTeam])?SEA.roster[S.myTeam].length:null} });
  console.log('  '+f.replace('-coach','').replace('.html','')+'  roster '+r.rosterSize+', clickable men on the roster screen '+r.clickableMen);
  console.log('     groups: '+JSON.stringify(r.heads));
  await p.close() }
 await b.close(); })();
