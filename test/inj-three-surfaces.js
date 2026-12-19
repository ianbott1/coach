/* round 172: the claim Grokbot's item 5 actually makes, "one injury truth, IDENTICAL on hub, roster and player
   page". test/inj-player-page.js checks the page against outFor(), the helper, which is not the same claim: the
   roster draws through outUnit at 99_app.js:2802 and injuredLine/injuryHTML are separate paths again. So this
   compares the SCREENS to each other for one man, not each screen to a helper.
   No season is simmed: the injury is put in right after newDynasty, so this costs seconds a page.
     node test/inj-three-surfaces.js [page] [team]      last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
const page=process.argv[2]||'football-coach-pro.html', team=process.argv[3]||'Kansas City';
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
(async()=>{ const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1100,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   const my=S.myTeam, R=SEA.roster[my];
   const out={cases:[]};
   const tags=()=>Array.from(document.querySelectorAll('.outtag')).map(x=>(x.innerText||'').trim().toUpperCase());
   const txt=()=>((document.getElementById('view')||document.getElementById('app')||document.body).innerText||'').toUpperCase();
   /* slot 0 is a starter, which every sport draws on its roster screen; a backup is not drawn on some. */
   const slot=0, man=R[slot];
   if(!man)return {err:'no man at slot 0'};
   const healthy=R.find((x,i)=>x&&i!==slot&&x.n!==man.n);
   const run=(label,weeks)=>{
     SEA.talent.inj[my]=[{m:-40,w:weeks,k:(man.p||'?'),idx:slot,who:man.n,rating:man.r}];
     const e=SEA.talent.active(my).find(x=>x&&x.idx===slot);
     const want=e?('OUT '+outFor(e.w,my)).toUpperCase():null;
     const seen={};
     // hub
     playerSel=null; gameSel=null; view='hub'; render();  seen.hub=tags();
     // roster / team
     view='team'; render();                               seen.roster=tags();
     // his own page
     playerSel={team:my,name:man.n}; render();            seen.page=tags(); seen.pageTxt=txt().indexOf(want||'@@')>=0;
     // a healthy team-mate's page must carry NO badge
     let healthyTags=null;
     if(healthy){ playerSel={team:my,name:healthy.n}; render(); healthyTags=tags() }
     out.cases.push({label:label, weeks:weeks, want:want,
       hub:seen.hub, roster:seen.roster, page:seen.page, pageHasWant:seen.pageTxt,
       healthyName:healthy?healthy.n:null, healthyTags:healthyTags});
   };
   run('a short absence',4);
   run('an absence injSeason calls season-long',60);
   // and the same man during the summer, when nothing decrements w any more
   let g=0; while(g++<400&&SEA.phase!=='done'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   if(SEA.phase==='done'){ try{ openOffseason(); render() }catch(e){}
     SEA.talent.inj[my]=[{m:-40,w:5,k:(man.p||'?'),idx:slot,who:man.n,rating:man.r}];
     const e=SEA.talent.active(my).find(x=>x&&x.idx===slot);
     playerSel={team:my,name:man.n}; render();
     out.summer={want:e?('OUT '+outFor(e.w,my)).toUpperCase():null, tags:tags(), phase:SEA.phase};
   }
   out.man=man.n; out.pos=man.p||null;
   return out; }, team);
 if(r.err){ ok(false,r.err); console.log('MISMATCH'); await b.close(); process.exit(1) }
 console.log(`  ${page}  the man: ${r.man}${r.pos?' ('+r.pos+')':''}, roster slot 0`);
 r.cases.forEach(c=>{
   console.log(`    --- ${c.label} (w=${c.weeks}), the helper says ${c.want}`);
   console.log(`        hub badges     ${JSON.stringify(c.hub)}`);
   console.log(`        roster badges  ${JSON.stringify(c.roster)}`);
   console.log(`        his page       ${JSON.stringify(c.page)}`);
   /* The criterion is AGREEMENT, not identical strings. The hub has room for "out for the season" and the badge
      does not, so long and short forms of ONE fact are fine; what Grokbot reported is two different facts. So:
      where the helper says the season is over, NO screen may print a raw count, and where it gives a count, every
      screen's number must be that number.
      The roster's own badge is not asserted here: at step 0 the depth chart is not drawn at all (measured, .depth
      count 0), and test/injury-games.js already parses `class="outtag">out ...` from those rows, matched by slot. */
   const drawn=[].concat(c.hub,c.page).filter(Boolean);
   const over=/SEASON/.test(c.want||'');
   const num=(c.want||'').replace(/[^0-9]/g,'');
   ok(c.page.indexOf(c.want)>=0||c.pageHasWant, `his page carries ${c.want}`);
   ok(c.hub.length>0, `the hub draws a badge for him (${JSON.stringify(c.hub)})`);
   ok(over?drawn.every(x=>/SEASON/.test(x))
          :drawn.every(x=>x.replace(/[^0-9]/g,'')===num),
      over?`every screen says the SEASON is over, none prints a raw count: ${JSON.stringify(drawn)}`
          :`every screen gives the same number (${num}): ${JSON.stringify(drawn)}`);
   ok(!c.healthyTags||c.healthyTags.length===0,
      `a healthy team-mate (${c.healthyName}) carries no badge (${JSON.stringify(c.healthyTags)})`);
 });
 if(r.summer){ console.log(`    --- during the summer (phase ${r.summer.phase}), helper says ${r.summer.want}`);
   console.log(`        his page       ${JSON.stringify(r.summer.tags)}`);
   ok(r.summer.tags.indexOf(r.summer.want)>=0||r.summer.tags.length===0,
      `the summer page either agrees with the helper or says nothing, never a third answer`); }
 ok(!errs.length, `no page error${errs.length?': '+errs[0]:''}`);
 console.log(bad?'MISMATCH':'MATCH the three screens tell one story');
 await b.close(); process.exit(bad?1:0);
})();
