/* Round 152: soccer's equivalent of the other sports' mid-match axis test. Soccer has no axes at all, so its
   tactical act inside a match is a SUBSTITUTION from the squad page. A: nothing changed. B: a legal swap made at
   the first in-game break, chosen through the engine's own actOk, exactly as the page's gate does. Then compare
   the rest of the match on BOTH instruments, the team box and the men's lines, which is the lesson football
   taught: football's axes never move its team box and do move its men.
     node tools/measure/sc-midmatch.js [dist]
   An earlier version of this file clicked unit 5 then unit 0 and called the result a shape change. It was
   neither: the handler needs both men in ONE unit, unit 0 is the keeper, whom the engine never changes, and
   data-tacm is "who makes your changes". It is kept honest here. */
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
      try{ const D=(typeof liveShown==="function")?liveShown():((live&&live.drives)||[]);
        const g=Object.assign({},live.g,{drives:D.slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
        box=(sportBox(g)||'').replace(/<[^>]*>/g,'|') }catch(e){ box='THREW' }
      return {men,box,n:((live&&live.drives)||[]).length,h:liveH(),a:liveA()} });
    for(let i=0;i<900;i++){ await p.waitForTimeout(80);
      const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
      if(st.gone||st.done)break;
      if(!st.ask)continue;
      if(flip&&!set&&st.n>0){
        before=await snap();
        set=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return 'no tactics button'; t.click();
          const side=live.userIsHome?'home':'away';
          const inn=[...document.querySelectorAll('[data-tacin]')].filter(x=>!x.disabled);
          if(!inn.length){ const bk=document.querySelector('[data-tacback]'); if(bk)bk.click(); return 'nothing legal on the bench' }
          const [u,j]=inn[0].dataset.tacin.split(':').map(Number);
          const out=(live.eng.S[side].on[u]||[]).find(o=>!!live.eng.actOk(side,'s'+u+':'+j+':'+o));
          if(out==null){ const bk=document.querySelector('[data-tacback]'); if(bk)bk.click(); return 'no legal partner' }
          const on=[...document.querySelectorAll('[data-tacon]')].find(x=>x.dataset.tacon===u+':'+out);
          if(on)on.click();
          const i2=[...document.querySelectorAll('[data-tacin]')].find(x=>x.dataset.tacin===u+':'+j);
          if(i2&&!i2.disabled)i2.click();
          const rec=JSON.stringify(live.pm||[]);
          const bk=document.querySelector('[data-tacback]'); if(bk)bk.click(); else { tacticsOpen=false; backToLive() }
          return 's'+u+':'+j+':'+out+' after '+(live.drives||[]).length+' drives, recorded '+rec });
      }
      await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
    const end=await snap(); await p.close(); return {end,set,before};
  };
  const A=await run(false), B=await run(true);
  console.log('  the swap: '+(B.set||'NOT MADE'));
  if(B.before)console.log('  made at drives '+B.before.n+', score '+B.before.h+'-'+B.before.a);
  const mMoved=A.end.men!==B.end.men, bMoved=A.end.box!==B.end.box;
  const finished=A.end.n===B.end.n||Math.abs(A.end.n-B.end.n)<=1;
  console.log('  by the final whistle: the men\'s lines '+(mMoved?'MOVED':'did not move')+', the team box '+(bMoved?'MOVED':'did not move'));
  console.log('  A '+A.end.h+'-'+A.end.a+' in '+A.end.n+' drives, B '+B.end.h+'-'+B.end.a+' in '+B.end.n
    +(finished?'':'   BOTH RUNS MUST REACH THE END: these do not, so the comparison means nothing'));
  await b.close();
  console.log((finished&&(mMoved||bMoved)&&B.set&&B.set.indexOf('recorded [[')>=0)?'MATCH':'MISMATCH');
})();
