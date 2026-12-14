/* Round 152. Hockey's system and basketball's pace only reach a match in progress from engine 52, and every
   tester is on 51 until their summer, so the team page says so on those two axes while a match is parked.
   It has to be DRAWN, not just coded: present on sys/pace at 51, absent on the other axes, absent at 52.
     node test/eng51-note.js [dist]        last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const CASES=[['hockey-coach-pro.html','Boston','sys'],['basketball-coach-pro.html','Boston','pace']];
const R=[]; let checks=0; const ok=(c,m)=>{ checks++; if(!c)R.push(m) };
(async()=>{ const b=await chromium.launch();
 for(const [f,team,axis] of CASES){
  const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  let at=false;
  for(let i=0;i<900;i++){ await p.waitForTimeout(80);
    const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
    if(st.gone||st.done)break;
    if(st.ask&&st.n>0){ at=true; break }
    if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  ok(at,f+': never reached a break');
  if(at){
    const read=async eng=>p.evaluate(([e,ax])=>{ ENGINE_V=e; leaveLive(); tacticsOpen=true; render();
      const line='From your next game';
      const blocks=[...document.querySelectorAll('[data-tacax]')].map(b=>b.dataset.tacax);
      /* the note is the fnote right after that axis's own row of buttons */
      const row=document.querySelector('[data-tacax="'+ax+'"]');
      let note=null;
      if(row){ let n=row.parentElement; for(let i=0;i<3&&n;i++){ n=n.nextElementSibling;
        if(n&&/From your next game/.test(n.textContent)){ note=n.textContent.trim().slice(0,60); break } } }
      /* which axes carry it, so a count of 2 is explained rather than guessed at */
      const carry=[...new Set(blocks)].filter(k=>{ const r=document.querySelector('[data-tacax="'+k+'"]');
        if(!r)return false; let n=r.parentElement;
        for(let i=0;i<3&&n;i++){ n=n.nextElementSibling; if(n&&/From your next game/.test(n.textContent))return true }
        return false });
      const where=[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&/From your next game/.test(e.textContent))
        .map(e=>{ const r=e.getBoundingClientRect(); return (e.className||e.tagName)+' in '+((e.parentElement&&(e.parentElement.className||e.parentElement.tagName))||'?')
          +' '+Math.round(r.width)+'x'+Math.round(r.height) });
      return { axes:[...new Set(blocks)], note, carry, where, engNow:(typeof ENGINE_V!=="undefined")?ENGINE_V:null,
               away:(typeof liveAway!=="undefined")?liveAway:null,
               /* VISIBLE occurrences only. These games are one file, so the page's own JS is inline and
                  document.body.textContent contains the source of this very line: counting that way reported
                  the note present at engine 52, where nothing is drawn. */
               anywhere:where.filter(w=>!/^SCRIPT/.test(w)).length } },[eng,axis]);
    const a51=await read(51), a52=await read(52);
    ok(a51.axes.indexOf(axis)>=0, f+': the page draws no '+axis+' axis (axes: '+a51.axes.join(',')+')');
    ok(!!a51.note, f+': at engine 51 the '+axis+' axis carries no "From your next game" line');
    ok(a51.anywhere===1, f+': at 51 the line appears '+a51.anywhere+' times, wanted once (only '+axis+')');
    ok(a52.anywhere===0, f+': at engine 52 the line still appears '+a52.anywhere+' times');
    console.log('  '+f.replace('-coach','').replace('.html','').padEnd(12)+'axes '+JSON.stringify(a51.axes)
      +'   carry at 51: '+JSON.stringify(a51.carry)+' (ENGINE_V '+a51.engNow+', away '+a51.away+')'
      +'   carry at 52: '+JSON.stringify(a52.carry)+' (ENGINE_V '+a52.engNow+')');
    console.log('      where it sits at 51: '+JSON.stringify(a51.where)+'   at 52: '+JSON.stringify(a52.where));
  }
  await p.close() }
 await b.close();
 console.log('  checks '+checks+', failures '+R.length); R.slice(0,4).forEach(m=>console.log('   '+m));
 console.log(R.length?'MISMATCH':'MATCH');
})();
