/* The harness route failed three times: expose gives GETTERS, so assigning grpTab wrote a global the page never
   reads, and every "division" was the Premier League table. So: a real browser, real clicks on the division tabs,
   and read the standings note that is actually on screen.
   The claim under test: does a division BELOW tier 1 print "Champions League" in its own key? */
const {chromium}=require('playwright'); const path=require('path');
const DIST=path.resolve(process.env.DIST||'dist');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.dismiss());
  await p.goto('file://'+path.resolve(DIST,'soccer-coach.html')); await p.waitForTimeout(600);
  await p.click('#qstart'); await p.waitForTimeout(900);
  /* go to the table */
  const onStand=await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button]')]
      .find(x=>/table|standings/i.test((x.innerText||'').trim())); if(b){ b.click(); return true } return false });
  await p.waitForTimeout(400);
  const tabs=await p.evaluate(()=>[...document.querySelectorAll('.subtab')]
    .map(x=>(x.innerText||'').trim()).filter(t=>/league|championship|national/i.test(t)));
  console.log('    reached the table: '+onStand+'    division tabs on screen: '+(tabs.join(', ')||'NONE'));
  if(!tabs.length){
    const d=await p.evaluate(()=>({
      groupFilter:(typeof LEAGUE!=='undefined')?!!LEAGUE.groupFilter:null,
      confOrder:(typeof LEAGUE!=='undefined'&&LEAGUE.conf)?LEAGUE.conf.order:null,
      grpNow:(typeof grpNow==='function')?grpNow():null,
      subtabs:[...document.querySelectorAll('.subtab')].map(x=>(x.innerText||'').trim()).slice(0,10),
      selects:[...document.querySelectorAll('select')].map(x=>x.id),
      noteNow:(()=>{ const n=document.querySelector('.note'); return n?(n.innerText||'').replace(/\s+/g,' ').trim().slice(0,150):'' })(),
      heads:[...document.querySelectorAll('.grouphead,h2,h3')].map(x=>(x.innerText||'').trim()).slice(0,6)
    }));
    console.log('    LEAGUE.groupFilter: '+d.groupFilter+'   conf.order: '+JSON.stringify(d.confOrder));
    console.log('    grpNow(): '+d.grpNow+'   selects: '+JSON.stringify(d.selects));
    console.log('    subtabs on screen: '+JSON.stringify(d.subtabs));
    console.log('    headings: '+JSON.stringify(d.heads));
    console.log('    the note now reads: '+d.noteNow);
    await b.close(); return }
  const rows=[];
  for(const g of tabs){
    const r=await p.evaluate(gg=>{
      const t=[...document.querySelectorAll('.subtab')].find(x=>(x.innerText||'').trim()===gg);
      if(!t)return null; t.click(); return true }, g);
    if(!r)continue;
    await p.waitForTimeout(250);
    const info=await p.evaluate(()=>{
      /* EVERY note on the page: the first one belongs to another section, which is how the first read of this
         probe came back with "Points, then goal difference, then goals scored" and no mention of Europe. */
      const notes=[...document.querySelectorAll('.note')].map(x=>(x.innerText||'').replace(/\s+/g,' ').trim());
      const noteTxt=notes.join('  ||  ');
      const teams=[...document.querySelectorAll('.steam')].map(x=>(x.innerText||'').trim()).filter(Boolean);
      const tier=(typeof DIVS!=='undefined'&&typeof grpNow==='function'&&DIVS[grpNow()])?DIVS[grpNow()].tier:null;
      return {noteTxt, notes, first:teams.slice(0,3), n:teams.length, tier, grp:(typeof grpNow==='function')?grpNow():null};
    });
    rows.push({g,...info});
  }
  const sets=new Set(rows.map(r=>r.first.join('|')));
  console.log('    distinct club sets across '+rows.length+' divisions: '+sets.size
    +(sets.size<=1?'   <<< THE TABS DID NOT SWITCH: this run proves nothing':''));
  rows.forEach(r=>{
    console.log('      '+String(r.g).slice(0,16).padEnd(16)+' grp '+String(r.grp).padEnd(3)+' tier '+r.tier+'  '+r.n+' clubs ('+r.first.join(', ')+')'
      +'   names Champions League: '+(/champions league/i.test(r.noteTxt)?'YES':'no'));
    const z=(r.notes||[]).find(t=>/the edge marks/i.test(t));
    if(z)console.log('          its key: '+z.replace(/^.*places:\s*/i,'').slice(0,120));
  });
  if(sets.size>1){
    const bad=rows.filter(r=>r.tier>1&&/champions league/i.test(r.noteTxt));
    console.log('    >>> '+(bad.length?'FAULT: '+bad.length+' division(s) below tier 1 name the Champions League in their own key: '
      +bad.map(r=>r.g+' (tier '+r.tier+')').join(', ')
      :'no division below tier 1 names the Champions League'));
    const t1=rows.filter(r=>r.tier===1&&/champions league/i.test(r.noteTxt));
    console.log('    >>> the top flight still names it: '+(t1.length?'yes, correct':'NO, which would be a regression'));
  }
  if(errs.length)console.log('    page errors: '+errs[0].slice(0,90));
  await b.close();
})().catch(e=>{ console.log('    threw: '+e.message) });
