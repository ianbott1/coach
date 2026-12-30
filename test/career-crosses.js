/* A career made on the last release, opened in this one (advisor, 27 December 2026: every tester holds one). The old page plays
   to the end of the regular season and saves; the page at the same address is replaced by the new one, as Pages does it; the
   season finishes on its own engine, the three meetings and the long page are answered with the page's own buttons, the
   career is on the new engine after its summer, ten more games are played, and a reload gives the same season back.
     OLD=<dir of the last release> DIST=<dir> node test/career-crosses.js [game ...]     last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs'), os=require('os');
const G={'football-coach':'Alabama','football-coach-pro':'Dallas','basketball-coach':'Duke','basketball-coach-pro':'Boston','hockey-coach-pro':'Boston','soccer-coach':'Arsenal','baseball-coach-pro':'Seattle'};
const OLD=path.resolve(process.env.OLD||''), NEW=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), pick=process.argv.slice(2).filter(x=>G[x]);
(async()=>{ if(!process.env.OLD){ console.log('MISMATCH: OLD is not set'); process.exit(1) } const b=await chromium.launch(); let bad=0,n=0;
 for(const pg of pick.length?pick:Object.keys(G)){ const W=fs.mkdtempSync(path.join(os.tmpdir(),'cross-')), F=path.join(W,pg+'.html'), why=[]; fs.copyFileSync(path.join(OLD,pg+'.html'),F);
  const ctx=await b.newContext({viewport:{width:1100,height:900}}), p=await ctx.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.setDefaultTimeout(240000);
  const open=async()=>{ await p.waitForFunction(()=>typeof newDynasty==='function'); await p.waitForTimeout(900); const s=await p.$$('[data-slot],[data-load],.slotcard'); if(s.length)await s[0].click(); await p.waitForFunction(()=>typeof SEA!=='undefined'&&SEA&&SEA.weeks,{timeout:60000}); await p.waitForTimeout(700) };
  const snap=()=>p.evaluate(()=>({eng:U.engV,now:ENGINE_NOW,year:SEA.year,step:SEA.step,rec:JSON.stringify(SEA.rec[S.myTeam]),team:S.myTeam,men:(SEA.roster[S.myTeam]||[]).filter(Boolean).map(q=>q.n+q.r).join('|'),g:JSON.stringify(SEA.weeks.map(w=>(w.games||[]).map(g=>[g.home,g.away,g.hp,g.ap])))}));
  const same=(a,c,w)=>{ for(const k of ['year','step','rec','team','men','g'])if(a[k]!==c[k])why.push(w+': '+k+' differs') };
  try{ await p.goto('file://'+F); await p.waitForFunction(()=>typeof newDynasty==='function');
   await p.evaluate(async t=>{ newDynasty(t,5,'T'); S.guide=false; S.watchMode='never'; let g=0; while(SEA.phase==='week'&&!S.off&&g++<900)simAdvance(); await save(); render() },G[pg]); await p.waitForTimeout(600);
   const a=await snap(); fs.copyFileSync(path.join(NEW,pg+'.html'),F); await p.reload(); await open(); const c=await snap(); same(a,c,'opened in the new page');
   if(c.eng!==a.now)why.push(`season in progress on engine ${c.eng}, was ${a.now}`); if(!(c.now>a.now))why.push('the two builds have one engine');
   await p.evaluate(async()=>{ S.watchMode='never'; let g=0; while(!S.off&&g++<300)simAdvance(); await save(); render() });
   const off=await p.evaluate(()=>({off:!!S.off,eng:U.engV,year:SEA.year})); if(!off.off)why.push('no summer came');
   let meet=0, press=0; for(let i=0;i<60;i++){ const st=await p.evaluate(()=>S.off?(typeof mtOn==='function'&&mtOn()?'meet':'page'):'done'); if(st==='done')break;
     if(st==='meet'){ await p.evaluate(()=>{ const o=[...document.querySelectorAll('.mtopt')]; (o.find(q=>!q.querySelector('i'))||o[0]).click() }); meet++; await p.waitForTimeout(700); continue }
     const t=await p.evaluate(()=>{ const x=document.getElementById('adv')||['staff','rest','go'].map(k=>document.querySelector(`[data-pnt="${k}"]`)).find(Boolean); if(!x)return null; x.click(); return x.textContent.trim().slice(0,40) }); if(t===null){ why.push('no button on the summer page'); break } press++; await p.waitForTimeout(500) }
   const d=await snap(); if(d.eng!==d.now)why.push(`after the summer on engine ${d.eng}, the build is ${d.now}`); if(d.year!==off.year+1)why.push(`year ${off.year} to ${d.year}`);
   const played=await p.evaluate(async()=>{ const N=()=>SEA.rec[S.myTeam].reduce((x,y)=>x+(+y||0),0); S.watchMode='never'; let g=0; while(N()<10&&SEA.phase==='week'&&g++<200){ render(); simAdvance() } await save(); render(); return N() }); if(played<10)why.push('only '+played+' games on the new engine');
   await p.waitForTimeout(600); const e=await snap(); await p.reload(); await open(); same(e,await snap(),'reloaded on the new engine'); n++;
   if(!meet)why.push('no meeting came up'); if(errs.length)why.push('page errors: '+errs.slice(0,2).join(' | '));
   console.log(`${why.length?'FAIL':'ok  '} ${pg} (${a.team}): engine ${a.eng} in ${a.year}, ${d.eng} from ${d.year}; ${meet} meetings, ${press} presses on the long page, ${played} games on the new engine${why.length?' | '+why.join('; '):''}`)
  }catch(x){ why.push(x.message.split('\n')[0]); console.log(`FAIL ${pg}: ${why.join('; ')}${errs.length?' | page errors: '+errs.slice(0,2).join(' | '):''}`) }
  if(why.length)bad++; await ctx.close() }
 await b.close(); console.log(bad?`MISMATCH ${bad} games`:`MATCH ${n} careers crossed into this build`); process.exit(bad?1:0) })();
