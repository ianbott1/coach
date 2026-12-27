/* The 3D match view, as it is really watched (21 December 2026). A game is run on to a score, then left to its own
   clock: the score is played again in slow motion, and pausing, skipping or changing speed in the middle of that replay
   must each leave the game running on. A page with no WebGL2 must show the flat drawing and still finish the clip.
     node test/three-d.js [page team ...]      last line: MATCH or MISMATCH
   Needs a real graphics card for the replay half; on a machine without one the 3D gives way and that half is reported. */
const {chromium}=require('playwright'), path=require('path');
const D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), A=process.argv.slice(2);
const GAMES=A.length?[[A[0],A[1]]]:[['soccer-coach','Arsenal'],['hockey-coach-pro','Chicago'],['football-coach-pro','Denver'],['baseball-coach-pro','Seattle']];
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
async function open(b,pg,team,init){ const p=await b.newPage({viewport:{width:900,height:900}}), errs=[]; p.on('pageerror',e=>errs.push(e.message)); if(init)await p.addInitScript(init);
  await p.addInitScript(()=>{ try{ localStorage.getItem('coach_view')||localStorage.setItem('coach_view','3d') }catch(e){} }); await p.goto('file://'+path.join(D,pg+'.html')); await p.waitForTimeout(500);
  await start(p,team,11); return {p,errs} }
const start=(p,team,seed)=>p.evaluate(([t,sd])=>{ if(live&&live.timer)clearTimeout(live.timer); live=null; HL.cur=null; HL.clips=[]; newDynasty(t,sd,'T'); S.watchMode='always'; S.watchSpeed='normal'; S.highlights='key'; S.guide=false; for(let i=0;i<8&&!live;i++)doAdvance(); render() },[team,seed]);
/* run the game on, without its clock, until the next stretch holds a big moment, then hand it back to its own clock */
const toScore1=p=>p.evaluate(()=>{ for(let i=0;i<250&&live&&!live.done;i++){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } if(live.timer){ clearTimeout(live.timer); live.timer=null } HL.cur=null; HL.clips=[]; if(live.pb)live.pb=null; const n=live.drives.length; liveTick(); const d=live.drives[live.drives.length-1]; if(live.drives.length===n||!d)continue; if([HL.cur].concat(HL.clips||[]).some(c=>c&&hlBig(c)))return true } return false });
/* a game with no score left in it gives way to a fresh one */
async function toScore(p,team){ for(let i=0;i<6;i++){ if(await toScore1(p))return true; await start(p,team,20+i) } return false }
const st=p=>p.evaluate(()=>({rp:M3.rp?M3.rp.el:null,rpT:M3.rp?M3.rp.T:null,n:live?live.drives.length:-1,cur:HL.cur?HL.cur.kind||'clip':null,q:(HL.clips||[]).length,paused:!!(live&&live.paused),done:!live||!!live.done,ask:!!(live&&live.ask),ok:M3.ok,err:M3.err||null,flat:m3Flat()}));
const until=async(p,f,ms)=>{ const t=Date.now(); let s; while(Date.now()-t<ms){ s=await st(p); if(f(s))return s; if(s.ask)await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])); await p.waitForTimeout(60) } return null };
async function game(b,pg,team){ const out=[], say=(c,m)=>out.push([c,`${pg}: ${m}`]), {p,errs}=await open(b,pg,team);
  for(const act of ['none','pause','skip','speed']){
    if(!await toScore(p,team)){ say(false,act+': no big moment found'); continue }
    const s=await until(p,x=>x.rp!=null&&x.rp>500,24000); if(!s){ const z=await st(p); say(false,`${act}: the replay never came (${JSON.stringify(z)})`); continue }
    if(act==='pause'){ await p.evaluate(()=>document.getElementById('wpause').click()); await p.waitForTimeout(500); const a=await st(p); await p.waitForTimeout(700); const c=await st(p);
      say(a.paused&&c.n===a.n&&c.rp===a.rp,'a pause in the replay holds the game'); await p.evaluate(()=>document.getElementById('wpause').click()) }
    if(act==='skip')await p.evaluate(()=>HL.cv.click());
    if(act==='speed')await p.evaluate(()=>{ const x=[...document.querySelectorAll('[data-speed]')].find(q=>q.dataset.speed==='fast')||document.querySelector('[data-speed]'); x.click() });
    /* left alone it ends when it says it will: its own length, and a second and a half (a home run's now has him all the way home, 27 December 2026) */ const len=act==='none'?await p.evaluate(()=>M3.rp?M3.rp.ms-M3.rp.el:0):0, e=await until(p,x=>x.rp==null,len+1500); say(!!e,`${act}: the replay ends`);
    const g=await until(p,x=>x.done||x.n>s.n,30000); say(!!g,`${act}: the game goes on after it`); await p.evaluate(()=>{ S.watchSpeed='normal' }) }
  const z=await st(p); say(z.ok!==false&&!z.err,'3D still running'+(z.err?': '+z.err.slice(0,160):'')); say(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,2).join(' | '):'')); await p.close(); return out }
/* another program takes the machine for a while: the 3D gets plainer but stays; held long enough it gives way; and on a machine that was quick it comes back */
async function hog(b){ const out=[], say=(c,m)=>out.push([c,`a busy machine: ${m}`]), {p,errs}=await open(b,'soccer-coach','Arsenal');
  await p.evaluate(()=>{ S.highlights='full'; HL.cur=null; HL.clips=[]; M3.backMs=2500; window.__hog=0; const f=()=>{ const t=performance.now(); while(performance.now()-t<window.__hog); requestAnimationFrame(f) }; f() });
  const s=()=>p.evaluate(()=>({ok:M3.ok,q:M3.q||0,quick:!!M3.quick,flat:m3Flat(),pb:!!(live&&live.pb)})), wait=async(f,ms)=>{ const t=Date.now(); let z; while(Date.now()-t<ms){ z=await s(); if(f(z))return z; if(await p.evaluate(()=>!!(live&&live.ask)))await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])); await p.waitForTimeout(80) } return null };
  if(!await wait(z=>z.quick,45000)){ out.push([null,'a busy machine: not measured, this one is not quick now']); await p.close(); return out }
  await p.evaluate(()=>{ window.__hog=180 }); await p.waitForTimeout(3500); await p.evaluate(()=>{ window.__hog=0 }); await p.waitForTimeout(400); const a=await s(); say(a.ok!==false,`three and a half bad seconds leave the 3D on (quality step ${a.q})`);
  await p.evaluate(()=>{ window.__hog=220 }); say(!!await wait(z=>z.ok===false,40000),'held long enough, the flat drawing takes over'); await p.evaluate(()=>{ window.__hog=0 });
  say(!!await wait(z=>z.ok===true,20000),'once the machine is free the 3D comes back'); say(!errs.length,'no page errors'+(errs[0]?': '+errs[0]:'')); await p.close(); return out }
(async()=>{ const b=await chromium.launch({args:process.platform==='darwin'?['--use-angle=metal']:[]});
  const R=await Promise.all(GAMES.map(([a,t])=>game(b,a,t))); R.flat().forEach(([c,m])=>ok(c,m));
  if(!A.length)(await hog(b)).forEach(([c,m])=>c===null?console.log('  ----  '+m):ok(c,m));
  const {p,errs}=await open(b,GAMES[0][0],GAMES[0][1],()=>{ const g=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(k,...a){ return /webgl/.test(k)?null:g.call(this,k,...a) } });
  await toScore(p,GAMES[0][1]); const n0=(await st(p)).n, g=await until(p,x=>x.done||x.n>n0,40000), s=await st(p); ok(!!g&&s.ok!==true&&!errs.length,'no WebGL2: the flat drawing plays and the game goes on'+(errs.length?': '+errs[0]:'')); await b.close();
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH the 3D match view'); process.exit(bad?1:0) })();
