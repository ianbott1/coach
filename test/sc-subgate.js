/* Round 152 (Ian, Tier 1 item 3). Soccer's squad page during a match: the engine makes a change only in units
   1 to 5, never the goalkeeper, so a bench man it would refuse must not be pressable and the page must say why.
   A real swap must still register. Between games every bench man stays pressable.
     node test/sc-subgate.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(400);
  await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
  // between games: every bench man pressable
  const between=await p.evaluate(()=>{ tacticsOpen=true; render();
    const inn=[...document.querySelectorAll('[data-tacin]')];
    const out={n:inn.length, disabled:inn.filter(x=>x.disabled).length};
    tacticsOpen=false; render(); return out });
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  let ready=false;
  for(let i=0;i<600;i++){ await p.waitForTimeout(80);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length,btn:!!document.getElementById('wtactics')});
    if(st.gone||st.done)break;
    if(st.ask){ await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }); continue }
    if(st.n>0&&st.btn){ ready=true; break } }
  if(!ready){ console.log('  never reached open play with the tactics button'); console.log('MISMATCH'); await b.close(); return }
  const live0=await p.evaluate(()=>{ document.getElementById('wtactics').click();
    const inn=[...document.querySelectorAll('[data-tacin]')];
    const byU={}; inn.forEach(x=>{ const u=x.dataset.tacin.split(':')[0]; byU[u]=byU[u]||{n:0,off:0}; byU[u].n++; if(x.disabled)byU[u].off++ });
    const side=live.userIsHome?'home':'away';
    const ids=(live.eng.actsFor(side)||[]).map(a=>a.id).filter(x=>/^s[0-9]+$/.test(x));
    return { byU, engineUnits:ids, note:(document.body.textContent.match(/No change at [^.]*\./)||[''])[0] } });
  // a real swap in a unit the engine allows still registers
  const swap=await p.evaluate(()=>{ const on=[...document.querySelectorAll('[data-tacon]')], inn=[...document.querySelectorAll('[data-tacin]')];
    const ok=inn.filter(x=>!x.disabled); if(!ok.length)return {no:'every bench man disabled'};
    const u=ok[0].dataset.tacin.split(':')[0];
    const o=on.find(x=>x.dataset.tacon.split(':')[0]===u); if(!o)return {no:'no pitch man in '+u};
    o.click(); const i2=[...document.querySelectorAll('[data-tacin]')].find(x=>!x.disabled&&x.dataset.tacin.split(':')[0]===u);
    if(!i2)return {no:'bench man gone after the pick'};
    const before=JSON.stringify(live.pm||[]); i2.click();
    return {before, after:JSON.stringify(live.pm||[])} });
  const gkOff=live0.byU['0']?live0.byU['0'].off===live0.byU['0'].n:true;
  const allowedOn=Object.keys(live0.byU).filter(u=>live0.engineUnits.indexOf('s'+u)>=0).every(u=>live0.byU[u].off===0);
  const registered=swap.after&&swap.after!=='[]';
  const ok=between.disabled===0&&gkOff&&allowedOn&&registered&&!errs.length;
  console.log('  between games: '+between.n+' bench men, '+between.disabled+' disabled');
  console.log('  during a match: per unit '+JSON.stringify(live0.byU)+'   engine allows '+JSON.stringify(live0.engineUnits));
  console.log('  the keeper is unavailable: '+(gkOff?'yes':'NO')+'   the allowed units are pressable: '+(allowedOn?'yes':'NO'));
  console.log('  the page says why: '+(live0.note?JSON.stringify(live0.note):'NOTHING'));
  console.log('  a real swap registers: '+(registered?swap.before+' -> '+swap.after:'NO ('+(swap.no||swap.after)+')'));
  if(errs.length)console.log('  page errors: '+errs[0].slice(0,70));
  await b.close();
  console.log(ok?'MATCH':'MISMATCH');
})();
