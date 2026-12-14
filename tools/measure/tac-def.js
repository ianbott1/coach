/* round 151: does a standing order persist and carry into the next kickoff, in all seven? */
const path=require('path'); const {chromium}=require('playwright');
const CASES=[['football-coach-pro.html','Green Bay'],['football-coach.html','Alabama'],['soccer-coach.html','Arsenal'],
             ['basketball-coach-pro.html','Boston'],['basketball-coach.html','Duke'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston']];
(async()=>{
  const D=process.env.DIST||'dist', b=await chromium.launch();
  for(const [f,team] of CASES){
    const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e.message)));
    await p.goto('file://'+path.resolve(D,f));
    const r=await p.evaluate(t=>{ try{
      newDynasty(t,5,'T'); view='team'; tacticsOpen=true; render();
      const btns=[...document.querySelectorAll('[data-tacdef]')].map(x=>x.dataset.tacdef);
      const pick=btns.find(x=>x);                      // the first real plan
      if(!pick)return {btns:btns, err:'no plan buttons'};
      document.querySelector('[data-tacdef="'+pick+'"]').click();
      const setTo=S.planDef;
      tacticsOpen=false; render();
      doAdvance();                                     // a kickoff with nothing called for this game
      const key=(typeof planKey==='function')?planKey(SEA.step,SEA.half):null;
      const used=(typeof planFor==='function')?planFor(SEA.step,SEA.half):null;
      return {btns:btns, pick:pick, setTo:setTo, stillSet:S.planDef, planForNextGame:used, seaPlan:typeof SEA!=='undefined'?SEA.plan:null, modPlan:(typeof plan!=='undefined'?plan:null)};
    }catch(e){ return {err:String(e.message)} } }, team);
    console.log('  '+f.replace('.html',''));
    if(r.err)console.log('    ERROR '+r.err+(r.btns?'  buttons '+JSON.stringify(r.btns):''));
    else console.log('    plans offered: '+JSON.stringify(r.btns)+'\n    set "'+r.pick+'" -> S.planDef '+JSON.stringify(r.setTo)+', the next game plays "'+r.planForNextGame+'"  (SEA.plan '+JSON.stringify(r.seaPlan)+', module plan '+JSON.stringify(r.modPlan)+', order still set '+JSON.stringify(r.stillSet)+')');
    console.log('    page errors: '+(errs.length?errs.slice(0,1).join(''):'none'));
    await p.close();
  }
  await b.close();
})();
