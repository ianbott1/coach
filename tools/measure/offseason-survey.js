/* round 172, before any draft-night code: what does each sport's offseason ACTUALLY contain today? I have twice
   this session asserted something about the build that a run then contradicted, and "hockey and baseball have no
   draft night" is an assertion of exactly that kind. This dumps, per sport: every grouphead the offseason page
   draws, whether a draft appears among them, whether anything takes the whole screen after the summer commits
   (Signing Day does in college football), and what the user's own decision looks like in S.off.
     node tools/measure/offseason-survey.js [page] [team]   */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','..','dist');
const page=process.argv[2]||'football-coach.html', team=process.argv[3]||'Alabama';
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:1000}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.resolve(DIST,page)); await pg.waitForTimeout(300);
 const r=await pg.evaluate((t)=>{
   try{ newDynasty(t,5,'T') }catch(e){ return {err:'newDynasty '+e.message} }
   S.title=false; S.guide=false; S.highlights='none'; render();
   let g=0; while(g++<700&&SEA.phase!=='done'){ doAdvance();
     let n=0; while(live&&!live.done&&n++<4000){ live.ask?answerLive(live.ask.dp.opts[0][0]):liveTick() } }
   const o={phase:SEA.phase, year:SEA.year, steps:g};
   if(SEA.phase!=='done')return Object.assign(o,{err:'season did not finish'});
   try{ openOffseason(); render() }catch(e){ o.openErr=e.message }
   const heads=()=>Array.from(document.querySelectorAll('.grouphead')).map(x=>(x.innerText||'').trim());
   o.groupheads=heads();
   o.jumpButtons=Array.from(document.querySelectorAll('.offjump')).map(x=>(x.innerText||'').trim());
   o.offKeys=S.off?Object.keys(S.off):null;
   o.offMove=S.off?(S.off.move===null?'null (a decision is open)':String(S.off.move)):null;
   o.userOpen=!!(S.off&&S.off.act&&S.off.act.userOpen);
   try{ o.block=(LEAGUE.ui&&LEAGUE.ui.offseasonBlock)?LEAGUE.ui.offseasonBlock():'(no offseasonBlock)' }catch(e){ o.block='threw '+e.message }
   /* does the sport name a draft at all? */
   const all=((document.getElementById('view')||document.body).innerText||'');
   o.mentionsDraft=/draft/i.test(all);
   o.draftLines=all.split('\n').filter(l=>/draft/i.test(l)).slice(0,6).map(l=>l.trim().slice(0,90));
   /* a scene = something that owns the screen. Signing Day is the one that exists. */
   o.hasSigningOn=(typeof signingOn==='function');
   o.signingOnNow=(typeof signingOn==='function')?!!signingOn():null;
   /* commit the summer and see what takes over */
   try{ if(S.off&&S.off.act&&S.off.act.userOpen&&S.off.move===null)S.off.move=S.myTeam }catch(e){}
   try{ commitOffseason(); render() }catch(e){ o.commitErr=e.message }
   o.afterCommit={ year:(typeof SEA!=='undefined'&&SEA)?SEA.year:null,
     signingOnNow:(typeof signingOn==='function')?!!signingOn():null,
     viewExists:!!document.getElementById('view'),
     groupheads:heads().slice(0,8),
     head:(((document.getElementById('view')||document.body).innerText)||'').slice(0,150).replace(/\n/g,' / ') };
   return o; }, team);
 const J=(k,v)=>console.log(`    ${k.padEnd(22)} ${typeof v==='string'?v:JSON.stringify(v)}`);
 console.log(`  ${page}`);
 if(r.err){ console.log('    FAIL '+r.err); await b.close(); return }
 J('season ended', `${r.year}, ${r.steps} advances`);
 J('groupheads', r.groupheads);
 J('jump buttons', r.jumpButtons);
 J('S.off keys', r.offKeys);
 J('S.off.move', r.offMove);
 J('userOpen', r.userOpen);
 J('offseasonBlock()', r.block);
 J('mentions a draft', r.mentionsDraft);
 if(r.draftLines&&r.draftLines.length)J('  those lines', r.draftLines);
 J('signingOn exists', r.hasSigningOn);
 J('signingOn now', r.signingOnNow);
 J('AFTER the commit', r.afterCommit);
 if(r.openErr)J('openOffseason threw', r.openErr);
 if(r.commitErr)J('commit threw', r.commitErr);
 if(errs.length)J('page error', errs[0]);
 await b.close(); })();
