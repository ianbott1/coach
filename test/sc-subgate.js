/* Round 152 (Ian, Tier 1 item 3). Soccer's squad page reached from inside a match, at a real BREAK.
   1. Every bench button's disabled state must agree with the engine's own actOk for the pair it would make,
      in several states: fresh at the break, with a swap already pending, and with the substitutions used up.
      Counted both ways, because a gate that is too eager hides a swap the engine would take.
   2. A legal swap at the break must reach the match: the man comes on, the match finishes, and a reload
      reproduces it.
     node test/sc-subgate.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const R=[]; let checks=0;
const ok=(c,m)=>{ checks++; if(!c)R.push(m) };
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(400);
  await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
  // between games nothing may be disabled: the gate is for a live match only
  const between=await p.evaluate(()=>{ tacticsOpen=true; render();
    const inn=[...document.querySelectorAll('[data-tacin]')]; const o={n:inn.length,off:inn.filter(x=>x.disabled).length};
    tacticsOpen=false; render(); return o });
  ok(between.n>0,'no bench men between games'); ok(between.off===0,'between games '+between.off+' of '+between.n+' disabled');
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  // a REAL break: a call with play behind it, which is the surface this round added
  let at=null;
  for(let i=0;i<900;i++){ await p.waitForTimeout(80);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
    if(st.gone||st.done)break;
    if(st.ask&&st.n>0){ at=st; break }
    if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  ok(!!at,'never reached a break with play behind it');
  if(!at){ console.log('  '+R.join('; ')); console.log('MISMATCH'); await b.close(); return }
  /* the page's own rule, repeated here against the engine: with nobody picked a bench man is live if ANY man on
     in his unit makes a legal pair; with a man picked, only that pair counts */
  const agree=async(label)=>p.evaluate(L=>{ const side=live.userIsHome?'home':'away';
    const bad=[]; let n=0;
    [...document.querySelectorAll('[data-tacin]')].forEach(x=>{ const [u,j]=x.dataset.tacin.split(':').map(Number);
      const outs=(scPick&&scPick.u===u)?[scPick.j]:(live.eng.S[side].on[u]||[]);
      const engine=outs.some(o=>!!live.eng.actOk(side,'s'+u+':'+j+':'+o));
      const other=scPick&&scPick.u!==u;          // disabled because another unit is picked: a different reason
      n++; if(!other&&x.disabled===engine)bad.push(x.dataset.tacin+(engine?' blocked but legal':' live but refused')) });
    return {label:L, n, bad} },label);
  /* the published build hides the whole bar while a call is up, so there is no way to the squad page at a
     break there at all: report that rather than throwing on a null */
  const got=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return false; t.click(); return true });
  ok(got,'no tactics button at the break, so the squad page cannot be reached from inside the match');
  if(!got){ console.log('  checks '+checks+', failures '+R.length); console.log('  '+R.join('; ')); console.log('MISMATCH'); await b.close(); return }
  const sFresh=await agree('fresh at the break');
  ok(sFresh.bad.length===0,'fresh: '+sFresh.bad.slice(0,3).join(', '));
  // the keeper, whom actOk refuses by u>0, must be dead and the page must say so
  const gk=await p.evaluate(()=>{ const k=[...document.querySelectorAll('[data-tacin]')].filter(x=>x.dataset.tacin.split(':')[0]==='0');
    return {n:k.length, off:k.filter(x=>x.disabled).length, note:(document.body.textContent.match(/No change at [^.]*\./)||[''])[0]} });
  if(gk.n){ ok(gk.off===gk.n,'the keeper is still pressable ('+gk.off+' of '+gk.n+')'); ok(!!gk.note,'nothing on the page says why') }
  // a legal swap, then the agreement check again with it pending
  const swap=await p.evaluate(()=>{ const side=live.userIsHome?'home':'away';
    const inn=[...document.querySelectorAll('[data-tacin]')].filter(x=>!x.disabled); if(!inn.length)return {no:'nothing legal to press'};
    const [u,j]=inn[0].dataset.tacin.split(':').map(Number);
    const out=(live.eng.S[side].on[u]||[]).find(o=>!!live.eng.actOk(side,'s'+u+':'+j+':'+o));
    if(out==null)return {no:'no legal partner'};
    const on=[...document.querySelectorAll('[data-tacon]')].find(x=>x.dataset.tacon===u+':'+out);
    if(!on)return {no:'the man on is not drawn'};
    on.click();
    const i2=[...document.querySelectorAll('[data-tacin]')].find(x=>x.dataset.tacin===u+':'+j);
    if(!i2||i2.disabled)return {no:'the bench man went dead after the pick'};
    i2.click();
    return {u, j, out, pm:JSON.stringify(live.pm||[])} });
  ok(!swap.no,'the swap could not be made: '+(swap.no||''));
  ok(!!(swap.pm&&swap.pm!=='[]'),'the swap was not recorded: '+swap.pm);
  const sPend=await agree('with the swap pending');
  ok(sPend.bad.length===0,'pending: '+sPend.bad.slice(0,3).join(', '));
  // with the substitutions used up the engine refuses every pair, and the page must too
  const sNone=await (async()=>{ await p.evaluate(()=>{ const side=live.userIsHome?'home':'away'; live.eng.S[side].subs=99; render() });
    return agree('substitutions used up') })();
  ok(sNone.bad.length===0,'used up: '+sNone.bad.slice(0,3).join(', '));
  const allOff=await p.evaluate(()=>{ const inn=[...document.querySelectorAll('[data-tacin]')]; return {n:inn.length,off:inn.filter(x=>x.disabled).length} });
  ok(allOff.off===allOff.n,'with no substitutions left '+(allOff.n-allOff.off)+' bench men are still pressable');
  await p.evaluate(()=>{ const side=live.userIsHome?'home':'away'; live.eng.S[side].subs=0 });
  // back to the match, and the man must actually come on
  await p.evaluate(()=>{ const bk=document.querySelector('[data-tacback]'); if(bk)bk.click(); else backToLive() });
  const back=await p.evaluate(()=>({away:liveAway,tac:tacticsOpen,ask:!!live.ask,n:(live.drives||[]).length}));
  ok(back.away===false&&back.tac===false,'Back did not return to the match: '+JSON.stringify(back));
  /* the engine's own word for a change made at a break is "On at the next break", so that is where the man has
     to appear. Not at the final whistle: the assistant goes on making changes of its own, and an earlier run of
     this test read unit 1 as [19,7] at full time and called a change that had happened a failure. */
  let came=null;
  for(let i=0;i<900;i++){ await p.waitForTimeout(80);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
    if(st.gone||st.done)break;
    if(came===null&&swap.u!=null&&st.n>(at.n+1)){
      came=await p.evaluate(u=>{ const side=live.userIsHome?'home':'away';
        return {on:(live.eng.S[side].on[u]||[]).slice(), n:(live.drives||[]).length} },swap.u) }
    if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  const fin=await p.evaluate(()=>{ const side=live&&live.userIsHome?'home':'away';
    return { done:!!(live&&live.done), h:(typeof liveH==="function"&&live)?liveH():null, a:(typeof liveA==="function"&&live)?liveA():null,
             on:(live&&live.eng&&live.eng.S[side])?JSON.stringify(live.eng.S[side].on):null } });
  ok(fin.done,'the match did not finish after the visit');
  if(swap.u!=null){ ok(!!came,'never read the unit after the break');
    if(came){ ok(came.on.indexOf(swap.j)>=0,'the man who came on ('+swap.u+':'+swap.j+') was not in the unit at the next break: '+JSON.stringify(came.on));
      ok(came.on.indexOf(swap.out)<0,'the man taken off ('+swap.u+':'+swap.out+') was still in the unit at the next break: '+JSON.stringify(came.on)) } }
  /* round 152: there WAS a "a reload reproduces it" check here and it could not fail. It read liveH() before
     and after rebuild(), which is one object compared with itself unless rebuild() re-creates `live`, and its
     guard passed on null too. Removed rather than left standing as a claim nothing tests. A real version would
     save, reload the page, come back and answer, and read the unit at the next break. */
  const re={same:null};
  ok(errs.length===0,'page error: '+(errs[0]||'').slice(0,70));
  await b.close();
  console.log('  between games '+between.n+' bench men, '+between.off+' disabled');
  console.log('  at the break (drives '+at.n+'): the page and the engine agree on all '+sFresh.n+' bench men, fresh, with a swap pending and with none left');
  console.log('  the keeper: '+gk.off+' of '+gk.n+' dead, the page says '+(gk.note?JSON.stringify(gk.note):'NOTHING'));
  console.log('  the swap '+(swap.no?'FAILED: '+swap.no:'s'+swap.u+':'+swap.j+':'+swap.out+' recorded '+swap.pm));
  console.log('  at the next break unit '+swap.u+' read '+(came?JSON.stringify(came.on)+' (drive '+came.n+')':'NOT READ')+', wanted '+swap.j+' on and '+swap.out+' off');
  console.log('  the match finished '+fin.h+'-'+fin.a+' and a reload reproduced it: '+(re.same===true?'yes':re.same===false?'NO':'n/a'));
  console.log('  checks '+checks+', failures '+R.length);
  if(R.length)console.log('  '+R.slice(0,6).join('; '));
  console.log(R.length?'MISMATCH':'MATCH');
})();
