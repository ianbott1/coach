/* Football's full match (round 101), in a browser at Very fast, both leagues. Every drive is played snap by snap:
   the plays come to exactly the spot the drive engine gave (each series that moves the chains crosses the line to
   gain, the ones before don't; a drive that ends in a kick, a punt or a turnover on downs fails on third down and
   leaves a fourth down); the drives the screen showed keep their plays with the game (d.pn) and the box score credits
   them: in a game watched start to finish the passer's completions, attempts and yards, the back's carries and yards
   and each receiver's catches and yards are the plays shown. A game skipped partway keeps no plays for the drives it
   skipped. No page errors. Round 136 (engine 44, one ledger): every drive keeps its plays, skipped or not, and each man's
   box line is his own plays (the passer by his place too).   node test/fb-full.js    last line: MATCH or MISMATCH */
const {chromium}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(); let bad=0;
 // the last game goes for it on every fourth down it's asked about, for the calls' lead-ups and the made fourth downs
 for(const [f,team,skipAt,goAll] of [['football-coach-pro.html','Denver',0],['football-coach.html','Alabama',0],['football-coach-pro.html','Seattle',6],['football-coach.html','Clemson',0,1]]){
  const pg=await b.newPage({viewport:{width:1280,height:800}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(300);
  await pg.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
  for(let k=0;k<5;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(200); if(await pg.evaluate(()=>!!live))break }
  const r=await pg.evaluate(([skipAt,goAll])=>new Promise(res=>{ const out={drivesClips:0,down:0,skipped:null,samples:0,started:[],clipsOf:{}}; let prev=null, skipN=null;
    // which drives the screen started a clip for (the clip names its drive)
    out.leads=[]; const lu=HL_SPORT.leadUp; HL_SPORT.leadUp=function(L,r){ const U=lu.apply(this,arguments); if(U){ const k=live.drives.length; if(out.started.indexOf(k)<0)out.started.push(k) } if(U)out.leads.push({n:live.drives.length,all:!!U.key.all,end:U.key.end,k:U.key.k,ask:r&&r.ask&&r.ask.h}); return U };
    const o=window.hlStart; window.hlStart=function(c){ try{ const k=live&&c&&c.d?live.drives.indexOf(c.d):-1; if(k>=0&&out.started.indexOf(k)<0)out.started.push(k); if(k>=0)(out.clipsOf[k]=out.clipsOf[k]||[]).push([c.kind,c.plays&&c.plays[0]?c.plays[0].from:null]) }catch(e){} return o.apply(this,arguments) };
    const hdr=()=>{ const w=[...document.querySelectorAll('.wtop .wn')].map(e=>+e.textContent); return w.length===2?w[0]+w[1]:null };
    const t=setInterval(()=>{ try{
      if(!live){ clearInterval(t); res(Object.assign(out,{err:'no live'})); return }
      if(live.ask){ const o=live.ask.dp.opts, go=goAll&&o.find(x=>x[0]==='go'); answerLive((go||o[0])[0]); return }
      if(live.done){ clearInterval(t); out.final=[live.eng.h,live.eng.a]; res(out); return }
      // skip from here to the end (Skip runs on to the next call; after each call, skip again): the drives it runs through
      if(skipAt&&live.drives.length>=skipAt){ const a=live.drives.length; skipN=a; skipLive(); const z=live.drives.length; if(z>a){ out.skipped=out.skipped||[]; for(let k=a;k<z;k++)out.skipped.push(k) } return }
      if(typeof HL!=="undefined"&&HL.cur&&HL.cur.kind==="drive")out.drivesClips++;
      const sc=hdr(); if(sc!=null){ out.samples++; if(prev!=null&&sc<prev)out.down++; prev=sc }
    }catch(e){ clearInterval(t); res(Object.assign(out,{err:e.message})) } },50) }),[skipAt,goAll]);
  await pg.waitForTimeout(800);
  const cr=await pg.evaluate(([leads,clipsOf])=>{ const arr=Object.values(S.played||{}).pop()||[], P=arr[arr.length-1], drives=(P&&P.drives)||[], g=live.g;
    const L={g:g,drives:drives}, out={withPn:0,real:0,sumBad:0,kept:[],box:[],mism:0,ex:[],v44:ENGINE_V>=44};
    drives.forEach((d,k)=>{ if(d.start==null)return; out.real++; if(Array.isArray(d.pn)){ out.withPn++; out.kept.push(k) }
      const Q=HL_SPORT.playsFor(L,d); if(Q){ const s=Q.plays.reduce((t,p)=>t+p.g,Q.start), eng=d.kind==='TD'?null:d.stall!=null?d.stall:d.lost!=null?d.lost:null;
        /* engine 60.5: a drive kept snap by snap (d.tp) ends on its own clip, so the plays stop where that snap was taken, and that snap has to finish it: at the goal line, or where the engine has the ball lost */
        const l9=d.tp&&/^(TD|INT|FUM)$/.test(d.kind)?d.tp[d.tp.length-1]:null, ok9=l9?l9[5]===s&&(d.kind==='TD'?l9[5]+l9[2]===100:Math.max(1,Math.min(97,l9[5]+l9[2]))===eng):null;
        if(l9?!ok9:s!==Q.end||eng!=null&&Math.max(1,Math.min(99,eng))!==s){ out.sumBad++; if(out.ex.length<4)out.ex.push(`drive ${k} ${d.kind}: plays end at ${s}, engine ${eng}`) } } });
    // the box against the plays, for a side whose every drive was shown
    const rows=driveScript(g,drives);
    [[true,g.home],[false,g.away]].forEach(([home,tm])=>{ const own=drives.filter(d=>d.home===home&&d.start!=null); if(!own.length||own.some(d=>!Array.isArray(d.pn)))return;
      const R=SEA.roster[tm], e={cmp:0,att:0,pyd:0}, per={}, v44=ENGINE_V>=44;
      const add=(ri,k,v)=>{ if(ri==null||ri<0||!R[ri])return; const n=R[ri].n; per[n]=per[n]||{}; per[n][k]=(per[n][k]||0)+v };
      own.forEach(d=>{ const w=rows[drives.indexOf(d)]&&rows[drives.indexOf(d)].who; d.pn.forEach(q=>{ const t=q[0], td=t===5||t===6, y=td&&w&&w.y!=null?w.y:q[2], ri=td?(w?w.i:-1):q[1];
        if(v44){ /* round 136 (engine 44): each play names its men by roster place, the passer too (q[3]): every man's line is his plays */ const Y=q[2]||0, M=q[1], Q=q[3];
          if(t===1||t===5){ add(Q,'cmp',1); add(Q,'att',1); add(Q,'pyd',Y); add(M,'rec',1); add(M,'cyd',Y) } else if(t===2||t===7)add(Q,'att',1); else if(t===0||t===4||t===6){ add(M,'car',1); add(M,'ryd',Y) } return }
        if(t===1||t===5){ e.cmp++; e.att++; e.pyd+=y; add(ri,'rec',1); add(ri,'cyd',y) } else if(t===2||t===7)e.att++; else if(t===0||t===6){ add(ri,'car',1); add(ri,'ryd',y) } }) });
      const w=glStride(), line=p=>{ const gl=p.gl||[], st={}; if(gl.length>=w){ const o=gl.length-w; (STAT_KEYS[POS[gl[o+5]].p]||[]).forEach((k,i)=>st[k]=gl[o+6+i]) } return st };
      R.forEach((p,i)=>{ if(!p)return; const st=line(p), pos=POS[i%POS.length].p;
        const chk=(k,v)=>{ if(st[k]==null)return; out.box.push(k); if(st[k]!==v){ out.mism++; if(out.ex.length<4)out.ex.push(`${tm} ${p.n} ${k}: shown ${v}, box ${st[k]}`) } };
        if(v44){ const m=per[p.n]||{}; if(st.att!=null||m.att)['cmp','att','pyd'].forEach(k=>chk(k,m[k]||0)); if(st.car!=null)['car','ryd'].forEach(k=>chk(k,m[k]||0)); if(st.rec!=null)['rec','cyd'].forEach(k=>chk(k,m[k]||0)); return }
        if(pos==='QB'&&st.att){ chk('cmp',e.cmp); chk('att',e.att); chk('pyd',e.pyd) }
        if(pos==='RB'&&st.car!=null&&i===1){ chk('car',(per[p.n]||{}).car||0); chk('ryd',(per[p.n]||{}).ryd||0) }
        if((pos==='WR'||pos==='WR2')&&st.rec!=null&&i<POS.length){ chk('rec',(per[p.n]||{}).rec||0); chk('cyd',(per[p.n]||{}).cyd||0) } }) });
    // each call's lead-up: the drive shown after the answer picks up where it ended; after a two-point call's lead-up
    // (the drive and its touchdown) nothing of that drive is shown again
    out.leads=leads.length; out.leadAll=leads.filter(u=>u.all).length; out.leadBad=[]; out.conv=0;
    leads.forEach(u=>{ const cs=clipsOf[u.n]||[]; if(u.all){ if(cs.some(c=>c[0]==='drive'||c[0]==='td'))out.leadBad.push(`drive ${u.n}: shown again after the two-point call`); return }
      const dc=cs.find(c=>c[0]==='drive'); if(dc){ out.conv++; if(dc[1]!==u.end)out.leadBad.push(`drive ${u.n}: picks up at ${dc[1]}, the lead-up ended at ${u.end}`) } });
    return out },[r.leads,r.clipsOf]);
  // the drives that kept plays are exactly the ones the screen started; a skip leaves some unshown
  // round 136 (engine 44): every drive keeps its plays, shown or skipped (the box credits them as the live panel counted them)
  const st=new Set(r.started), same=cr.v44?cr.withPn===cr.real&&[...st].every(k=>cr.kept.indexOf(k)>=0):cr.kept.length===st.size&&cr.kept.every(k=>st.has(k));
  let skipOk=same; if(skipAt&&(!r.skipped||!r.skipped.some(k=>!st.has(k))))skipOk=false;
  const full=!skipAt;
  const ok=!r.err&&!errs.length&&cr.leadBad.length===0&&r.down===0&&cr.sumBad===0&&r.drivesClips>0&&same&&(!goAll||cr.conv>=1)&&(full?cr.withPn>=cr.real-1&&cr.box.length>=6&&cr.mism===0:skipOk&&(cr.v44||cr.withPn<cr.real));
  if(!ok)bad++;
  console.log(`${ok?'  ok  ':'  FAIL'} ${f} (${team}${skipAt?', skipped after drive '+skipAt:''}): ${cr.withPn} of ${cr.real} drives kept their plays, plays off the engine's spot ${cr.sumBad}${cr.sumBad?' ('+cr.ex[0]+')':''}, score went down ${r.down}, final ${JSON.stringify(r.final)}; ${cr.leads} calls shown with the drive up to them (${cr.leadAll} two-point, ${cr.conv} drives carried on after the call)${cr.leadBad.length?' MISMATCH '+cr.leadBad[0]:''}; kept plays exactly where a clip started: ${same}; box ${cr.box.length} figures checked, ${cr.mism} differ ${cr.ex.join('; ')}${skipAt?`; ${(r.skipped||[]).length} drives skipped [${(r.skipped||[]).join(",")}], kept plays only where shown: ${skipOk}`:''}${r.err?' | '+r.err:''}${errs.length?' | '+errs[0]:''}`);
  await pg.close() }
 console.log(bad?'MISMATCH':'MATCH'); await b.close() })();
