/* Round 151: tap two men on the team page and check the side really changed and the change was recorded, so a
   reload replays it. Reads the roster by slot before and after, never by name (two men can share one). */
const path=require('path'); const {chromium}=require('playwright');
const CASES=[['football-coach-pro.html','Green Bay'],['football-coach.html','Alabama'],
             ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston']];
(async()=>{
  const D=process.env.DIST||'dist', b=await chromium.launch(); let bad=0, checks=0;
  for(const [f,team] of CASES){
    const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e.message)));
    await p.goto('file://'+path.resolve(D,f));
    const r=await p.evaluate(t=>{ try{
      newDynasty(t,5,'T'); tacticsOpen=true; render();
      const modes=document.querySelectorAll('[data-tpmode]').length;
      /* switch to Make changes */
      const mk=[...document.querySelectorAll('[data-tpmode]')].find(x=>x.dataset.tpmode==='swap');
      if(!mk)return {modes:modes, err:'no Make changes button'};
      mk.click();
      const bench=[...document.querySelectorAll('[data-tpon]')];
      if(bench.length<2)return {modes:modes, err:'fewer than two men to tap'};
      const R=()=>(SEA.roster&&SEA.roster[S.myTeam])||[];
      const a=+bench[0].dataset.tpon, z=+bench[bench.length-1].dataset.tpon;
      const n0=(R()[a]||{}).n, n1=(R()[z]||{}).n, e0=S.myElo||0;
      const before=(typeof rosterElo==='function')?rosterElo(R()):null;
      bench[0].click();                                   /* pick him up */
      const held=document.getElementById('app').textContent.indexOf('Tap the man he swaps with')>=0;
      /* the page re-renders, so find the second man again by his slot */
      const second=[...document.querySelectorAll('[data-tpon]')].find(x=>+x.dataset.tpon===z);
      if(!second)return {modes:modes, err:'the second man is gone after the first tap'};
      second.click();
      const A=(R()[a]||{}).n, Z=(R()[z]||{}).n;
      const rec=JSON.stringify(S.promos||{});
      const after=(typeof rosterElo==='function')?rosterElo(R()):null;
      return {modes:modes, men:bench.length, held:held, a:a, z:z,
        swapped:(A===n1&&Z===n0), names:n0+' / '+n1+' -> '+A+' / '+Z,
        recorded:/"j":/.test(rec), strength:(before!=null&&after!=null)?Math.round((after-before)*10)/10:null};
    }catch(e){ return {err:String(e.message), stack:String(e.stack||'').split('\n').slice(0,3).join(' | ')} } }, team);
    const ok=!r.err&&r.swapped&&r.recorded&&r.held&&!errs.length; checks++;
    if(!ok)bad++;
    console.log('  '+f.replace('-coach','').replace('.html','').padEnd(14)+(ok?'PASS':'FAIL')
      +'  men tappable '+(r.men||0)+'  picked up '+(r.held?'yes':'NO')+'  swapped '+(r.swapped?'yes':'NO')
      +'  recorded '+(r.recorded?'yes':'NO')+'  strength change '+(r.strength==null?'-':r.strength)
      +(r.names?'  '+r.names:'')+(r.err?'  ERR '+r.err:'')+(errs.length?'  PAGE ERRORS: '+errs.slice(0,1):''));
    await p.close();
  }
  await b.close();
  console.log('  games checked: '+checks+', failing '+bad);
  console.log(bad?'MISMATCH':'MATCH');
})();
