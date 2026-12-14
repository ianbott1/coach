/* Round 152: the break case read on BOTH instruments, because a sport's axes may move the men's lines without
   moving the team box (football) or move both (baseball). A no axis; B the axis set at the first in-game break.
     node tools/measure/tac-break-men.js [dist] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=(process.argv[3]?[[process.argv[3],process.argv[4]||'Boston',process.argv[5]||null]]
  :[['basketball-coach-pro.html','Boston','pace'],['hockey-coach-pro.html','Boston','sys'],['soccer-coach.html','Arsenal',null]]);
(async()=>{
  const b=await chromium.launch(); let bad=0, n=0;
  for(const [f,team,axis] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    const run=async(flip)=>{
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
      await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      let set=null;
      for(let i=0;i<800;i++){ await p.waitForTimeout(80);
        const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
        if(st.gone||st.done)break;
        if(!st.ask)continue;
        if(flip&&!set&&st.n>0){ set=await p.evaluate(ax=>{ const t=document.getElementById('wtactics'); if(!t)return 'no button'; t.click();
            const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>!ax||x.dataset.tacax===ax);
            if(!bs.length){ tacticsOpen=false; backToLive(); return 'no axis buttons' }
            const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[x.dataset.tacax]!==x.dataset.tacopt)||bs[0];
            pick.click(); tacticsOpen=false; backToLive();
            return JSON.stringify(S.tac||{})+' after '+(live.drives||[]).length },axis) }
        await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
      const out=await p.evaluate(()=>{ let men='',box='';
        try{ men=(typeof hlStatRows==="function")?hlStatRows(true).replace(/<[^>]*>/g,'|'):'' }catch(e){ men='THREW' }
        try{ const g=Object.assign({},live.g,{drives:((live&&live.drives)||[]).slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
          box=(sportBox(g)||'').replace(/<[^>]*>/g,'|') }catch(e){ box='THREW' }
        return {men,box} });
      await p.close(); return {out,set};
    };
    const A=await run(false), B=await run(true);
    const mMoved=A.out.men!==B.out.men, bMoved=A.out.box!==B.out.box;
    n++;
    console.log('  '+name.padEnd(13)+'set at the break: '+(B.set||'FAILED')
      +"   moved: the men's lines "+(mMoved?'YES':'no')+', the team box '+(bMoved?'YES':'no'));
    if(!(mMoved||bMoved))bad++;
  }
  await b.close();
  console.log('  sports where a change at a break reached nothing: '+bad+' of '+n);
  console.log(bad?'MISMATCH':'MATCH');
})();
