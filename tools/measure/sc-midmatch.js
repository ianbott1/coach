/* Round 152: soccer has no tactical AXES (no 14_tactics.js, no SC_TAC); its tactical surface is the squad page,
   where `tacm` is the shape and tacon/tacin are the XI and bench. So the item-3 question for soccer is whether a
   SHAPE changed at a break reaches the rest of the match. A: no change. B: shape changed at the first in-game
   break through the page's own button.
     node tools/measure/sc-midmatch.js [dist] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{
  const b=await chromium.launch();
  const run=async(flip)=>{
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(400);
    await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
    for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
    let set=null, before=null;
    const snap=()=>p.evaluate(()=>{ let men='',box='';
      try{ men=(typeof hlStatRows==="function")?hlStatRows(true).replace(/<[^>]*>/g,'|'):'' }catch(e){ men='THREW' }
      try{ const g=Object.assign({},live.g,{drives:((live&&live.drives)||[]).slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
        box=(sportBox(g)||'').replace(/<[^>]*>/g,'|') }catch(e){ box='THREW' }
      return {men,box,n:((live&&live.drives)||[]).length,h:liveH(),a:liveA()} });
    for(let i=0;i<900;i++){ await p.waitForTimeout(80);
      const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
      if(st.gone||st.done)break;
      if(!st.ask)continue;
      if(flip&&!set&&st.n>0){
        before=await snap();
        set=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return 'no button'; t.click();
          /* soccer's tactical act in a match is a SUBSTITUTION: data-tacon is a man on the pitch, data-tacin one
             on the bench. tacm is "who makes your changes" and is not tactics at all. */
          const on=[...document.querySelectorAll('[data-tacon]')], inn=[...document.querySelectorAll('[data-tacin]')];
          if(!on.length||!inn.length){ const bk=document.querySelector('[data-tacback]'); if(bk)bk.click(); return 'no XI controls' }
          const o=on[on.length-1], i2=inn[0]; const v=o.dataset.tacon+' <- '+i2.dataset.tacin;
          o.click(); i2.click();
          const bk=document.querySelector('[data-tacback]'); if(bk)bk.click(); else { tacticsOpen=false; backToLive() }
          return 'tacm='+v+' after '+(live.drives||[]).length });
      }
      await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
    const end=await snap(); await p.close(); return {end,set,before};
  };
  const A=await run(false), B=await run(true);
  console.log('  soccer   shape set at the break: '+(B.set||'FAILED'));
  if(B.before){ const rw=(B.before.men!==null); console.log('  at the moment of the change, drives '+B.before.n+', score '+B.before.h+'-'+B.before.a); }
  const mMoved=A.end.men!==B.end.men, bMoved=A.end.box!==B.end.box;
  console.log('  by the final whistle: the men\'s lines '+(mMoved?'MOVED':'did not move')+', the team box '+(bMoved?'MOVED':'did not move')
    +'   (A '+A.end.h+'-'+A.end.a+' in '+A.end.n+', B '+B.end.h+'-'+B.end.a+' in '+B.end.n+')');
  await b.close();
  console.log((mMoved||bMoved)?'MATCH':'MISMATCH');
})();
