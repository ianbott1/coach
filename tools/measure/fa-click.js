/* Drive the offseason the way a player does: the advance control is element id adv/adv2 (99_app.js:5188), routed
   through planConfirm, and when S.off is set its handler calls commitOffseason. No engine calls to move screens. */
const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:1000}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve('/Users/ianbott/football-coach-new/dist','hockey-coach-pro.html'));
 await pg.waitForTimeout(300);
 await pg.evaluate(()=>{ newDynasty('Toronto',5,'T'); S.title=false; S.guide=false; S.highlights='none';
   let g=0; while(g++<1200&&SEA.phase!=='done'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<9000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } } });
 const before=await pg.evaluate(()=>({year:SEA.year, phase:SEA.phase,
   roster:(SEA.roster[S.myTeam]||[]).filter(Boolean).length}));
 const seen=[]; let sawSign=false, signText='', signMen=0;
 for(let step=0;step<30;step++){
   const st=await pg.evaluate(()=>({sign:!!S.sign, off:!!S.off, year:SEA.year, phase:SEA.phase,
     men:S.sign&&S.sign.men?S.sign.men.length:0, kind:S.sign?S.sign.kind:null,
     hasAdv:!!(document.getElementById('adv2')||document.getElementById('adv'))}));
   if(st.sign&&!sawSign){ sawSign=true; signMen=st.men;
     signText=await pg.evaluate(()=>(document.body.innerText||'').replace(/\s+/g,' ').slice(0,200)); }
   seen.push(step+': '+(st.sign?'SIGNING('+st.men+','+st.kind+') ':'')+(st.off?'offseason ':'')
     +st.year+' '+st.phase+' adv:'+st.hasAdv);
   if(st.year>before.year&&!st.off&&!st.sign)break;
   const did=await pg.evaluate(()=>{ const e=document.getElementById('adv2')||document.getElementById('adv');
     if(!e)return 'no adv control'; e.click(); return 'clicked' });
   if(did!=='clicked'){ seen.push('   stopped: '+did); break }
   await pg.waitForTimeout(300);
   /* planConfirm may raise a confirm step: click the control again if it is still showing the same screen */
   await pg.evaluate(()=>{ const e=document.getElementById('adv2')||document.getElementById('adv');
     if(e&&window.planConfirmOpen)e.click() }).catch(()=>{});
 }
 const after=await pg.evaluate(()=>({year:SEA.year, phase:SEA.phase, sign:!!S.sign, off:!!S.off,
   roster:(SEA.roster[S.myTeam]||[]).filter(Boolean).length, step:SEA.step}));
 console.log('    before: '+before.year+' phase '+before.phase+', '+before.roster+' men');
 seen.slice(0,16).forEach(l=>console.log('        '+l));
 console.log('    after:  '+after.year+' phase '+after.phase+', '+after.roster+' men, step '+after.step);
 console.log('    REACHED A NEW SEASON BY CLICKING: '+(after.year>before.year));
 console.log('    the signing screen appeared: '+sawSign+(sawSign?' with '+signMen+' men':''));
 if(sawSign)console.log('        "'+signText+'"');
 if(errs.length)console.log('    PAGE ERROR: '+errs.slice(0,2).join(' | '));
 await b.close(); })();
