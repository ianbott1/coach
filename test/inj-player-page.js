/* round 172: Grokbot's item 5. A man's own page must say what outFor() says, the rule the five screens unified in
   round 143 already share. Before this, 93_people.js held one "inj", a comment, so the page said nothing at all:
   measured on pro football, Kobe Romano out 5 weeks with his page printing rating, contract, role and hometown.
   The check is STRING EQUALITY against the badge, not "mentions an injury", so the page cannot drift into a second
   answer the way the roster badge did before round 143.
     node test/inj-player-page.js [page] [team]        last line: MATCH or MISMATCH */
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
   const seen=[];
   let steps=0, checked=0, agree=0, blank=0;
   const hostTxt=()=>((document.getElementById('view')||document.getElementById('app')||document.body).innerText||'');
   while(steps++<400&&checked<6){
     const act=(SEA.talent&&SEA.talent.active)?SEA.talent.active(S.myTeam):[];
     for(const e of act){
       const man=SEA.roster[S.myTeam][e.idx];
       if(!man||seen.indexOf(man.n)>=0)continue;
       seen.push(man.n);
       let want=null; try{ want='OUT '+outFor(e.w,S.myTeam) }catch(x){ want=null }
       if(want===null)continue;
       playerSel={team:S.myTeam,name:man.n}; gameSel=null; render();
       const txt=hostTxt().toUpperCase();
       const got=txt.indexOf(want.toUpperCase())>=0;
       checked++; if(got)agree++; else blank++;
       if(!got)return {err:'his page does not say what outFor says',
                       name:man.n, want:want, head:hostTxt().slice(0,170).replace(/\n/g,' / ')};
     }
     if(SEA.phase==='done')break;
     playerSel=null; render();
     doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
   }
   /* Baseball injures almost nobody: MEASURED over a full season, 25 injuries across 29 clubs, 0.9 a club, and
      12 of those clubs finished with none at all, so a sim often meets no absence on the user's own club. That is
      the GENERATION rate, which this test is not about. Where simming found none, put one in and check the screen,
      which is the only thing under test here. Reported separately as a rate worth Ian's judgement, not changed. */
   let injected=false;
   if(!checked&&SEA&&SEA.talent&&SEA.talent.inj&&SEA.roster&&SEA.roster[S.myTeam]){
     try{
       const R=SEA.roster[S.myTeam], slot=R.findIndex(x=>x&&x.n);
       if(slot>=0){
         SEA.talent.inj[S.myTeam].push({m:-40,w:4,k:(R[slot].p||'?'),idx:slot,who:R[slot].n,rating:R[slot].r});
         injected=true;
         const e=SEA.talent.active(S.myTeam).find(x=>x&&x.idx===slot);
         if(e){
           let want='OUT '+outFor(e.w,S.myTeam);
           playerSel={team:S.myTeam,name:R[slot].n}; gameSel=null; render();
           const txt=hostTxt().toUpperCase();
           checked++; if(txt.indexOf(want.toUpperCase())>=0)agree++; else blank++;
           seen.push(R[slot].n+' (put in)');
           if(txt.indexOf(want.toUpperCase())<0)return {err:'his page does not say what outFor says',
             name:R[slot].n, want:want, head:hostTxt().slice(0,170).replace(/\n/g,' / ')};
         }
       }
     }catch(e){}
   }
   return {checked:checked, agree:agree, blank:blank, steps:steps, names:seen.slice(0,6), injected:injected}; }, team);
 if(r.err){ ok(false, `${r.err}: ${r.name} should read "${r.want}" ("${r.head}")`); console.log('MISMATCH'); await b.close(); process.exit(1) }
 ok(r.checked>0, `${r.checked} injured men were found and opened (${r.names.join(', ')})${r.injected?' [the sim met none, so one was put in]':''}`);
 if(!r.checked){ console.log('MISMATCH a run that meets no injury proves nothing'); await b.close(); process.exit(1) }
 ok(r.agree===r.checked, `every one of the ${r.checked} pages says exactly what outFor() says (${r.agree} agree, ${r.blank} blank)`);
 ok(!errs.length, `no page error${errs.length?': '+errs[0]:''}`);
 console.log(bad?'MISMATCH':'MATCH a man\'s own page carries the same absence as every other screen');
 await b.close(); process.exit(bad?1:0);
})();
