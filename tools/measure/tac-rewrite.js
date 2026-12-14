/* Round 152: does changing an axis at a break rewrite the play ALREADY SHOWN? Snapshot the men's lines and the
   team box at the break, flip one axis through the page, come back, and snapshot again BEFORE any further play.
   They must be identical: a change can shape what is still to come, never what has been watched.
     node tools/measure/tac-rewrite.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay'],['baseball-coach-pro.html','Boston'],
             ['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston']];
(async()=>{
  const b=await chromium.launch(); let bad=0;
  for(const [f,team] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
    for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
    const snap=()=>p.evaluate(()=>{ let men='',box='';
      try{ men=(typeof hlStatRows==="function")?hlStatRows(true).replace(/<[^>]*>/g,'|'):'' }catch(e){ men='THREW' }
      try{ const g=Object.assign({},live.g,{drives:((live&&live.drives)||[]).slice(),h:liveH(),a:liveA(),hp:liveH(),ap:liveA(),live:true});
        box=(sportBox(g)||'').replace(/<[^>]*>/g,'|') }catch(e){ box='THREW' }
      return {men,box,n:((live&&live.drives)||[]).length,h:liveH(),a:liveA()} });
    let at=null;
    for(let i=0;i<500;i++){ await p.waitForTimeout(80);
      const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
      if(st.gone||st.done)break; if(st.ask&&st.n>0){ at=st; break }
      if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
    if(!at){ console.log('  '+name.padEnd(13)+'never reached an in-game break'); bad++; await p.close(); continue }
    const before=await snap();
    const set=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return 'no button'; t.click();
      const bs=[...document.querySelectorAll('[data-tacax]')]; if(!bs.length){ tacticsOpen=false; backToLive(); return 'no axis buttons' }
      const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[x.dataset.tacax]!==x.dataset.tacopt)||bs[0];
      const k=pick.dataset.tacax,v=pick.dataset.tacopt; pick.click(); tacticsOpen=false; backToLive(); return k+'='+v });
    const after=await snap();
    const sameMen=before.men===after.men, sameBox=before.box===after.box, sameN=before.n===after.n;
    const ok=sameMen&&sameBox&&sameN;
    if(!ok)bad++;
    console.log('  '+name.padEnd(13)+'flipped '+String(set).padEnd(18)
      +' drives '+before.n+'->'+after.n+'   score '+before.h+'-'+before.a+' -> '+after.h+'-'+after.a
      +"   what was already shown: men's lines "+(sameMen?'unchanged':'REWRITTEN')+', team box '+(sameBox?'unchanged':'REWRITTEN')
      +'   '+(ok?'ok':'FAIL'));
    await p.close();
  }
  await b.close();
  console.log('  sports where a flip rewrote what had already been watched: '+bad);
  console.log(bad?'MISMATCH':'MATCH');
})();
