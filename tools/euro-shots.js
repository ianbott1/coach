/* Round 146: LOOK at a European night, which no harness check covers. Three careers, one per competition, at
   390px under Playwright's iPhone emulation. Every shot ASSERTS it is the screen it claims before it is saved:
   the first version of this tool saved the team page three times over and called them live, box score and
   table, which is worse than no shot at all.
     node tools/euro-shots.js      DIST=<dir> (default dist), OUT=<dir> (default dist/euro)
   last line: EUROSHOTS <n> in <dir>, or MISSING when a screen never came up */
const {chromium,devices}=require('playwright'), path=require('path'), fs=require('fs');
const DIR=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const OUT=path.resolve(process.env.OUT||path.join(__dirname,'..','dist','euro'));
const CAREERS=[['Arsenal','ucl'],['Chelsea','uel'],['Tottenham Hotspur','uecl']];
let shots=0, missing=0;
const say=(ok,m)=>{ console.log((ok?'  ok   ':'  MISS ')+m); if(!ok)missing++ };
(async()=>{
  fs.mkdirSync(OUT,{recursive:true});
  const b=await chromium.launch();
  for(const [club,comp] of CAREERS){
    const errs=[]; const ctx=await b.newContext({...devices['iPhone 13']}), p=await ctx.newPage();
    p.on('pageerror',e=>errs.push(e.message));
    /* a shot is only taken when the page says it is showing what we claim */
    const shot=async(name,what,check)=>{
      const st=await p.evaluate(check);
      if(!st.ok){ say(false,`${comp}: ${what} NOT on screen (${st.why})`); return false }
      await p.screenshot({path:path.join(OUT,`${comp}-${name}.png`)}); shots++;
      say(true,`${comp}: ${what} — ${st.why}`); return true };
    await p.goto('file://'+path.resolve(DIR,'soccer-coach.html')); await p.waitForTimeout(600);
    await p.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){}
      newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='fast'; render() },club);
    await p.waitForTimeout(400);
    /* walk to a European night and STOP mid-match */
    let live=false;
    for(let k=0;k<30&&!live;k++){
      await p.evaluate(()=>doAdvance()); await p.waitForTimeout(200);
      for(let t=0;t<600;t++){
        const st=await p.evaluate(()=>{
          if(typeof live==="undefined"||!live||live.done)return {on:false};
          const g=live.g||live.game||null, my=S.myTeam;
          const opp=g?((g.home===my)?g.away:g.home):null;
          /* there is NO live.min: measured, live's keys are pm,g,step,slot,ckey,... and step is the progress.
             Waiting on live.min>=30 meant the live shot could never fire, which is why the first run saved none. */
          return {on:true,euro:!!(g&&g.euro!==undefined),opp:opp,step:live.step||0,ask:!!live.ask};
        });
        if(!st.on)break;
        if(st.euro){                                     // a European tie: run it PART-WAY, not to the whistle
          /* MEASURED: a European match is about 30 ticks end to end (tools/_diag2.js), so 140 ran it well past
             the whistle and there was never a live match to photograph. Twelve leaves it mid-match. */
          for(let w=0;w<12;w++){ const d=await p.evaluate(()=>{ if(!live||live.done)return true;
            if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return !!live.done }); if(d)break }
          live=true; break }
        if(st.ask)await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])); else await p.evaluate(()=>liveTick());
      }
    }
    await p.waitForTimeout(300);
    await shot('1-live','a European night, live',()=>{
      const on=(typeof live!=="undefined")&&live&&!live.done;
      const g=on?(live.g||live.game):null, my=S.myTeam;
      return {ok:!!(on&&g&&g.euro!==undefined),
        why:on?('step '+(live.step||0)+' vs '+((g&&g.home===my)?g.away:(g&&g.home))):'no live match'} });
    /* run it out, then open the game page the way the card's own button does */
    for(let w=0;w<6000;w++){ const d=await p.evaluate(()=>{ if(typeof live==="undefined"||!live)return true;
      if(live.ask)answerLive(live.ask.dp.opts[0][0]); else liveTick(); return !!live.done }); if(d)break }
    await p.waitForTimeout(300);
    const pressed=await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,a')]
      .find(x=>/game page/i.test(x.textContent||'')); if(!b)return false; b.click(); return true });
    await p.waitForTimeout(500);
    await shot('2-box','its box score',()=>{
      /* the game page does not use the words "box score": it draws FINAL and the H1/H2/T score table.
         Asserting on the words failed on a page that was perfectly correct. */
      const t=(document.querySelector('#app')||document.body).innerText||'';
      const ok=/FINAL/.test(t)&&/\bH1\b/.test(t)&&/\bT\b/.test(t);
      return {ok:ok,why:(gameSel?'game page open, ':'no gameSel, ')+t.replace(/\s+/g,' ').slice(0,70)} });
    /* the competition's own table: standTab, not a subtab press */
    await p.evaluate(()=>{ gameSel=null; playerSel=null; tacticsOpen=false; view='stand'; standTab='euro'; render() });
    await p.waitForTimeout(400);
    await shot('3-table','the competition table',()=>{
      const t=(document.querySelector('#app')||document.body).innerText||'';
      return {ok:standTab==='euro'&&view==='stand',why:'standTab='+standTab+', view='+view+', '+t.slice(0,40).replace(/\s+/g,' ')} });
    if(errs.length)say(false,`${comp}: ${errs.length} page error(s): ${errs.slice(0,2).join(' | ').slice(0,150)}`);
    else console.log(`  ok   ${comp}: no page errors`);
    await ctx.close();
  }
  await b.close();
  console.log((missing?'MISSING '+missing+' and ':'')+'EUROSHOTS '+shots+' in '+OUT);
})();
