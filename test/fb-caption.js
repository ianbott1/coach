/* The line under the field in football's live match and its replay names the side whose clip is on the pitch. In Key moments it
   ran a drive behind ("Temple ball" under TCU's field goal): only a full-game drive clip set it, so a field goal, a
   touchdown or a pick was drawn over the drive before. Plays a match at 390px in the 2D picture on Key moments,
   then watches it again, reading the line and the clip on the pitch together; between clips it must name the last drive the chart lists.
     node test/fb-caption.js [file]      DIST=<dir>; last line MATCH or MISMATCH */
const {chromium,devices}=require('playwright'), path=require('path');
const files=process.argv[2]?[process.argv[2]]:['football-coach.html','football-coach-pro.html'];
(async()=>{ const b=await chromium.launch(); let bad=0;
  try{ for(const f of files){ const {defaultBrowserType,...ph}=devices['iPhone 13'], x=await b.newContext(ph), p=await x.newPage(), errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),f)); await p.waitForTimeout(500);
    await p.evaluate(()=>{ try{ localStorage.setItem('coach-guide-seen','{"__off":1}'); localStorage.setItem('coach_view','2d') }catch(e){}
      newDynasty(LEAGUE.id==='cfb'?'TCU':'Denver',5,'T'); S.title=false; S.guide=false; S.watchMode='always'; S.highlights='key'; S.watchSpeed='rapid'; if(typeof M3!=='undefined')M3.ok=false; render();
      window.__cap={n:0,bad:0,idle:0,idleBad:0,kinds:{},ex:[]}; const C=window.__cap; let was=null, kept=null;
      /* read inside the page, a beat after each clip starts, and between clips */
      setInterval(()=>{ const e=document.querySelector('.fpos'), t=e&&e.textContent.replace(/\s+/g,' ').trim(), on=typeof live!=='undefined'&&live&&!live.done, re=!on&&typeof watch!=='undefined'&&watch&&watch.i<watch.script.length; if(!e||!on&&!re)return; const c=HL.cur;
        if(c&&c.tm){ if(was!==c){ was=c; return } if(kept===c)return; kept=c; C.n++; const k=(re?'replay ':'')+(c.ko?'kickoff':c.kind); C.kinds[k]=(C.kinds[k]||0)+1; if(t.indexOf(c.tm)!==0||/own 0|null|NaN|undefined/.test(t)){ C.bad++; if(C.ex.length<4)C.ex.push(`"${t}" while ${c.tm}'s ${k} plays`) } }
        else if(on&&!c&&!live.ask){ const s=liveShown(), l=s[s.length-1]; if(!l)return; C.idle++; const w=l.home?live.g.home:live.g.away; if(t.indexOf(w)!==0){ C.idleBad++; if(C.ex.length<6)C.ex.push(`"${t}" with ${w}'s drive the last on the chart`) } } },60) });
    /* one match as it is played, then the same match watched again; a dozen clips of the one and eight of the other */
    let st='', G=false; for(let k=0;k<8;k++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(200); if(await p.evaluate(()=>!!live&&!live.done))break }
    for(const t0=Date.now();Date.now()-t0<150000&&!st;){ await p.waitForTimeout(250); st=await p.evaluate(()=>{ if(!live)return 'none'; if(live.done)return 'done'; const C=window.__cap; if(C.n>=12&&C.idle>=10&&!live.ff){ live.ff=true; liveTick(); return '' } if(live.ask)answerLive(live.ask.dp.opts[0][0]); return '' }) }
    if(st==='done'){ G=await p.evaluate(()=>{ if(live&&live.wk9)live.wk9(); const w=SEA.weeks, my=S.myTeam, g=w[w.length-1].games.find(g=>g.home===my||g.away===my), h=g&&(g.drives?g:replayGame(g,w.length-1)); if(!h)return false; live=null; startWatch(h); return !!watch });
      const n0=await p.evaluate(()=>window.__cap.n); for(const t0=Date.now();G&&Date.now()-t0<90000;){ await p.waitForTimeout(300); if(await p.evaluate(n=>!watch||watch.i>=watch.script.length||window.__cap.n>=n,n0+8))break } }
    const r=await p.evaluate(()=>window.__cap); const live1=Object.keys(r.kinds).filter(k=>!/^replay/.test(k)).reduce((n,k)=>n+r.kinds[k],0), ok=st==='done'&&live1>=4&&r.n-live1>=4&&r.idle>0&&!r.bad&&!r.idleBad&&!errs.length; if(!ok)bad++;
    console.log(`${ok?'  ok  ':'  FAIL'} ${f}: ${r.n} clips ${JSON.stringify(r.kinds)}, line on another side ${r.bad}; ${r.idle} readings between clips, wrong ${r.idleBad}; match ${st}, replay ${G?'watched':'NOT OPENED'}${r.ex.length?'; e.g. '+r.ex.join('; '):''}${errs.length?'; page errors: '+errs.slice(0,2).join(' | '):''}`);
    await x.close() } } finally{ await b.close() }
  console.log(bad?`MISMATCH ${bad} game(s)`:'MATCH the line under the field names the side on the pitch'); process.exit(bad?1:0) })();
