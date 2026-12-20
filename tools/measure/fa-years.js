/* Does the p.draft filter hold up past the FIRST offseason? A man drafted in-game years ago who later signs as a
   free agent may still carry a draft object, which would hide a genuine signing from the room. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','hockey-coach-pro.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate(()=>{
   newDynasty('Toronto',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const years=[];
   for(let yr=0;yr<4;yr++){
     let g=0; while(g++<1200&&SEA.phase!=='done'){ doAdvance();
       let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
     doAdvance();
     if(typeof openOffseason==='function'&&!S.off)openOffseason();
     const before=((SEA&&SEA.roster&&SEA.roster[S.myTeam])||[]).map(p=>p&&{n:p.n,p:p.p,r:p.r});
     if(S.off){ if(S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam; commitOffseason() }
     const R=(SEA.roster||{})[S.myTeam]||[];
     /* every NEW name this offseason, and what it carries */
     const had={}; before.forEach(p=>{ if(p&&p.n)had[p.n]=(had[p.n]||0)+1 });
     const fresh=[];
     R.forEach((p,i)=>{ if(!p||!p.n)return; if(had[p.n]){ had[p.n]--; return }
       fresh.push({n:p.n,r:p.r,age:p.age!=null?p.age:p.c,
         hasDraft:!!p.draft, draftYr:p.draft&&p.draft.year!=null?p.draft.year:(p.draft?JSON.stringify(p.draft).slice(0,60):null),
         joined:p.joined!=null?p.joined:null, hasK:!!p.k}) });
     const G=S.sign||null;
     years.push({year:SEA.year, fresh:fresh.length,
       withDraft:fresh.filter(x=>x.hasDraft).length,
       veteransWithDraft:fresh.filter(x=>x.hasDraft&&(x.age==null||x.age>=24)).length,
       roomShows:G?G.men.length:0, kind:G?G.kind:null,
       examples:fresh.filter(x=>x.hasDraft).slice(0,3).map(x=>`${x.n} age ${x.age} draft=${x.draftYr} joined=${x.joined}`) });
   }
   return years; });
 r.forEach(y=>{
   console.log(`    ${y.year}: ${y.fresh} new names, ${y.withDraft} carry a draft object (${y.veteransWithDraft} of them aged 24+), room showed ${y.roomShows} (kind ${y.kind})`);
   y.examples.forEach(e=>console.log(`        ${e}`)); });
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
