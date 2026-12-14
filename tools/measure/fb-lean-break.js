/* Round 152: football's lean moves the MEN's lines, not the team box, so the break case must be read there too.
   A no axis; B lean set at the first in-game break; C lean set before kickoff. Same seed and answers.
     node tools/measure/fb-lean-break.js [dist] [seeds...] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const SEEDS=(process.argv.slice(3).length?process.argv.slice(3):['7','11','23']).map(Number);
(async()=>{
  const b=await chromium.launch(); let bad=0;
  for(const seed of SEEDS){
    const run=async(mode)=>{
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,'football-coach-pro.html')); await p.waitForTimeout(400);
      await p.evaluate(s=>{ newDynasty('Green Bay',s,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },seed);
      let set=null;
      if(mode==='pre'){ set=await p.evaluate(()=>{ tacticsOpen=true; render();
        const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax==='lean'&&x.dataset.tacopt==='run');
        if(!bs.length)return null; bs[0].click(); tacticsOpen=false; render(); return JSON.stringify(S.tac||{}) }) }
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      for(let i=0;i<800;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
        if(st.gone||st.done)break;
        if(!st.ask)continue;
        if(mode==='break'&&!set&&st.n>0){ set=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return null; t.click();
            const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax==='lean'&&x.dataset.tacopt==='run');
            if(!bs.length){ tacticsOpen=false; backToLive(); return null }
            bs[0].click(); tacticsOpen=false; backToLive(); return JSON.stringify(S.tac||{})+' after '+(live.drives||[]).length }) }
        await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      const men=await p.evaluate(()=>{ try{ return (typeof hlStatRows==="function")?hlStatRows(true).replace(/<[^>]*>/g,'|'):'' }catch(e){ return 'THREW' } });
      await p.close(); return {men,set};
    };
    const A=await run('none'), B=await run('break'), C=await run('pre');
    const bMoved=A.men!==B.men, cMoved=A.men!==C.men;
    console.log('  seed '+String(seed).padEnd(4)+' at the break: '+(B.set||'FAILED')+'   before kickoff: '+(C.set||'FAILED')
      +"   the men's lines moved: at the break "+(bMoved?'YES':'no')+', before kickoff '+(cMoved?'YES':'no'));
    if(!bMoved)bad++;
  }
  await b.close();
  console.log('  seeds where a change at a break did not reach the men: '+bad+' of '+SEEDS.length);
  console.log(bad?'MISMATCH':'MATCH');
})();
