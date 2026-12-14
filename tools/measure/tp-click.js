/* round 151: does tapping a man on the team page open HIS player page? Measured in a browser, because a click
   handler attached at render time is invisible to a markup test. */
const path=require('path'); const {chromium}=require('playwright');
(async()=>{
  const D=process.env.DIST||'dist', f=process.argv[2]||'football-coach-pro.html';
  const b=await chromium.launch(); const p=await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(String(e.message)));
  await p.goto('file://'+path.resolve(D,f));
  await p.evaluate(()=>{ newDynasty(document.querySelector('[data-team]')?.dataset.team||'Green Bay',5,'T') }).catch(()=>{});
  const started=await p.evaluate(()=>{ try{ newDynasty('Green Bay',5,'T'); view='team'; render(); return !!S.myTeam }catch(e){ return 'ERR '+e.message } });
  const opened=await p.evaluate(()=>{ try{ tacticsOpen=true; render(); const n=document.querySelectorAll('[data-tpon]').length; return n }catch(e){ return 'ERR '+e.message } });
  const res=await p.evaluate(()=>{ const b=document.querySelector('[data-tpon]'); if(!b)return 'no man drawn';
    const nm=(b.textContent||'').trim(); b.click();
    return {clicked:nm, playerSel:typeof playerSel!=='undefined'&&playerSel?playerSel.name:null, tacticsOpen:typeof tacticsOpen!=='undefined'?tacticsOpen:null,
            pageShowsHim:!!(playerSel&&document.getElementById('app')&&document.getElementById('app').textContent.indexOf(String(playerSel.name).split(' ').pop())>=0)} });
  const chev=await p.evaluate(()=>document.querySelectorAll('[data-tpcmp]').length);
  console.log('  '+f);
  console.log('    career started: '+started+',  men drawn on the field: '+opened+',  chevrons: '+chev);
  console.log('    click: '+JSON.stringify(res));
  console.log('    page errors: '+(errs.length?errs.slice(0,2).join(' | '):'none'));
  await b.close();
})();
