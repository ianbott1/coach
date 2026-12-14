/* round 151: how many men the team page draws, against the eleven the roster screen counts, and whether a sport's
   own tactics surface opens with NO game on. */
const path=require('path'); const {chromium}=require('playwright');
const CASES=[['football-coach-pro.html','Green Bay'],['football-coach.html','Alabama'],['soccer-coach.html','Arsenal'],
             ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston']];
(async()=>{
  const D=process.env.DIST||'dist', b=await chromium.launch();
  for(const [f,team] of CASES){
    const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e.message)));
    await p.goto('file://'+path.resolve(D,f));
    const r=await p.evaluate(t=>{ try{
      newDynasty(t,5,'T'); view='team'; render();
      const head=(document.getElementById('app').innerHTML.match(/Starters[^<]*/)||[''])[0];
      tacticsOpen=true; render();
      const men=document.querySelectorAll('[data-tpon]').length, spec=document.querySelectorAll('.tpspec').length;
      const own=typeof sportTacticsView==='function';
      const drew=(document.getElementById('app').textContent||'').length;
      const backs=document.querySelectorAll('[data-tpback],[data-tacback]').length;
      return {head:head, men:men, spec:spec, own:own, chars:drew, backs:backs, live:typeof live!=='undefined'&&!!live};
    }catch(e){ return {err:String(e.message), stack:String(e.stack||'').split('\n').slice(0,4).join(' | ')} } }, team);
    console.log('  '+f.replace('.html',''));
    if(r.err)console.log('    ERROR '+r.err+'\n      '+r.stack);
    else{ console.log('    roster header: "'+(r.head||'(none)')+'"');
      console.log('    tactics surface with NO game on: drew '+r.chars+' chars, '+r.men+' tappable men'+(r.spec?' + '+r.spec+' unrated':'')+', back buttons '+r.backs+(r.own?'  (its own view)':'')); }
    console.log('    page errors: '+(errs.length?errs.slice(0,1).join(''):'none'));
    await p.close();
  }
  await b.close();
})();
