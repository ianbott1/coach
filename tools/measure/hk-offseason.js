/* round 172. The testers report hockey having no draft night, no free agency and no awards. Its draft night does
   exist and passes its own gate, so the question is the bigTop and foul-call question a third time: what actually
   REACHES a player. This drives a hockey career through an offseason and records every phase and screen offered.
     node tools/measure/hk-offseason.js [years]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const YEARS=Number(process.argv[2]||2);
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,'hockey-coach-pro.html')); await pg.waitForTimeout(300);
 const r=await pg.evaluate((YEARS)=>{
   newDynasty('Toronto',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   const seen=[], phases={}, views={};
   const note=(tag)=>{ const p=SEA&&SEA.phase?SEA.phase:'?', v=S&&S.view?S.view:'?';
     phases[p]=(phases[p]||0)+1; views[v]=(views[v]||0)+1;
     const last=seen[seen.length-1];
     if(!last||last.p!==p||last.v!==v)seen.push({p:p,v:v,tag:tag,y:SEA?SEA.year:null}) };
   let guard=0, yrs=0;
   while(yrs<YEARS&&guard++<3000){
     if(SEA.phase==='week'||SEA.phase==='tourn'||String(SEA.phase).startsWith('p')){
       doAdvance(); let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() }
       note('season'); continue }
     note('offseason');
     /* what does the offseason offer right now? */
     if(typeof openOffseason==='function'&&S.off==null){ try{ openOffseason(); note('opened') }catch(e){ seen.push({err:String(e.message).slice(0,70)}) } }
     if(S.off){ const o=S.off;
       seen.push({off:true, act:o.act?Object.keys(o.act).join('/'):null, step:o.step!=null?o.step:null,
                  move:o.move===undefined?'undef':String(o.move), y:SEA.year});
       try{ if(o.act&&o.act.userOpen&&o.move===null)o.move=S.myTeam; commitOffseason(); note('committed') }
       catch(e){ seen.push({err:'commit: '+String(e.message).slice(0,60)}); break } }
     else { const before=SEA.year; doAdvance(); if(SEA.year>before)yrs++; note('advanced'); }
     if(SEA.phase==='week')yrs++;
   }
   /* does the code even define these things for hockey? */
   const has={ draft:typeof draftRoom!=='undefined'||typeof openDraft==='function'||typeof LEAGUE.offseason.draft==='function',
     fa:typeof LEAGUE.offseason.signing==='function'||typeof signingOn==='function',
     awards:typeof LEAGUE.offseason.awards==='function'||typeof awardsOf==='function' };
   return {seen:seen.slice(0,26), phases:phases, views:views, has:has,
     offKeys:LEAGUE.offseason?Object.keys(LEAGUE.offseason).join(','):null}; }, YEARS);
 console.log('    LEAGUE.offseason keys: '+r.offKeys);
 console.log('    defined for hockey -> draft:'+r.has.draft+'  free agency:'+r.has.fa+'  awards:'+r.has.awards);
 console.log('    phases seen: '+JSON.stringify(r.phases));
 console.log('    views seen:  '+JSON.stringify(r.views));
 console.log('    the path through an offseason:');
 r.seen.forEach(x=>console.log('      '+JSON.stringify(x).slice(0,160)));
 if(errs.length)console.log('    page error: '+errs[0]);
 await b.close(); })();
