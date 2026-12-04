/* Soccer's and hockey's full match (round 101), in a browser, a whole game each at Very fast: every stretch is played
   back on a running clock; the page's score never goes down while it plays; each stretch starts where the last ended;
   every goal shows at its own minute (the header's clock when the score moves is the goal's minute); every shot shown is
   its shooter's in the box score; the header's label keeps one clock; no page errors.   node test/ev-full.js    last line: MATCH or MISMATCH */
const {chromium}=require('playwright'); const path=require('path');
const DIST=process.env.DIST||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(); let bad=0;
 for(const [f,team] of (process.env.EVONLY?[[process.env.EVFILE||'soccer-coach.html',process.env.EVONLY]]:[['soccer-coach.html','Arsenal'],['hockey-coach-pro.html','Vegas']])){
  const pg=await b.newPage({viewport:{width:1280,height:800}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+path.resolve(DIST,f)); await pg.waitForTimeout(300);
  await pg.evaluate(t=>{ try{localStorage.setItem('coach-guide-seen','{"__off":1}')}catch(e){} newDynasty(t,5,'T'); S.title=false; S.guide=false; S.highlights='full'; S.watchSpeed='rapid'; render() },team);
  for(let k=0;k<6;k++){ await pg.evaluate(()=>doAdvance()); await pg.waitForTimeout(200); if(await pg.evaluate(()=>!!live&&!live.done))break }
  const r=await pg.evaluate(()=>new Promise(res=>{ const o={played:0,down:0,jump:0,goals:0,atMinute:0,offMinute:[],ex:[],lab:0,labBad:null}; let lastPb=null, prev=null, endOf=null;
    const t=setInterval(()=>{ try{
      if(!live){ clearInterval(t); res(o); return }
      if(live.ask){ answerLive(live.ask.dp.opts[0][0]); prev=null; return }
      if(live.done){ clearInterval(t); o.final=[live.eng.h,live.eng.a]; res(o); return }
      const P=live.pb; if(!P||!live.hold)return;
      if(P!==lastPb){ lastPb=P; o.played++; if(endOf&&(P.h0!==endOf[0]||P.a0!==endOf[1])){ o.jump++; if(o.ex.length<3)o.ex.push(`jump ${endOf} to ${P.h0},${P.a0}`) } endOf=[P.d.sh,P.d.sa]; prev=null }
      const H=live.hold, sc=H.h+H.a;
      // the header's label: one clock and one "at home" / "on the road" (hockey's clock has its own dot; round 101 piled them up)
      { const lb=document.querySelector('.wtop .wlabel'), tx=lb?lb.textContent.replace(/\s+/g,' ').trim():''; if(tx){ o.lab++; const n=(tx.match(/·/g)||[]).length; if(n>(LEAGUE.id==='nhl'?2:1)&&!o.labBad)o.labBad=tx } }
      /* round 113: hockey's header shows the period and the time left ("1st 2:23" is minute 17); soccer keeps 17' */
      const evMin=c=>{ c=String(c||""); const k=c.match(/(\d)(?:st|nd|rd|th)\s+(\d+):(\d+)/), ot=/OT\s+(\d+):(\d+)/.exec(c); if(k)return Math.floor((+k[1]-1)*20+20-(+k[2]+(+k[3])/60)); if(ot)return Math.floor(60+5-(+ot[1]+(+ot[2])/60)); return +(c.match(/(\d+)'/)||[])[1] };
      if(prev){ if(sc<prev.sc)o.down++;
        if(sc>prev.sc){ o.goals++; const mins=(P.d.ev||[]).filter(e=>e.k==="goal").map(e=>e.m), m=evMin(H.clock);
          if(mins.includes(m))o.atMinute++; else o.offMinute.push([H.clock,mins]) } }
      prev={sc:sc};
    }catch(e){ clearInterval(t); o.ex.push('error '+e.message); res(o) } },30) }));
  await pg.waitForTimeout(800);
  // round 117: soccer's engine shoots about 14 times a game, both sides (13.6 on engine 30, 14.1 on 29: one game of 4 goals showed 12, round 116's game of 6 showed 23), so ten shown is the floor there
  // the box score: each shot the screen showed is its shooter's (the shots kept with the game, d.pn)
  const cr=await pg.evaluate(()=>{ const arr=Object.values(S.played||{}).pop()||[], P=arr[arr.length-1], drives=(P&&P.drives)||[], g=live.g, shown={}; let n=0;
    drives.forEach(d=>(d.pn||[]).forEach(q=>{ if(q[1]!=="s")return; const tm=q[0]===0?g.home:g.away, p=SEA.roster[tm][q[2]]; if(!p)return; n++; shown[tm+'|'+p.n]=(shown[tm+'|'+p.n]||0)+1 }));
    let short=0, players=0; const ex=[], key=LEAGUE.id==="nhl"?"sog":"shots";
    Object.keys(shown).forEach(k=>{ const [tm,nm]=k.split('|'), p=SEA.roster[tm].find(x=>x&&x.n===nm); if(!p)return; players++;
      // round 110: this game's row, not the latest (the days off now play as the game ends, and the other club may have played again)
      const gl=p.gl||[], w=glStride(), st={}; let o=-1; for(let j=gl.length-w;j>=0;j-=w){ if(gl[j]===live.step){ o=j; break } if(gl[j]<live.step)break } if(o>=0)(STAT_KEYS[POS[gl[o+5]].p]||[]).forEach((kk,i)=>st[kk]=gl[o+6+i]);
      if((st[key]||0)<shown[k]){ short++; if(ex.length<2)ex.push(`${nm}: shown ${shown[k]}, box ${st[key]||0}`) } });
    // round 107: hockey's shooters' shots come to no more than the team's (Muse: 31 against 30)
    let over=[]; if(LEAGUE.id==="nhl"){ const last=drives[drives.length-1], T=last&&last.sog; if(T)[g.home,g.away].forEach((tm,j)=>{ let sum=0;
      SEA.roster[tm].forEach(p=>{ if(!p)return; const gl=p.gl||[], w=glStride(); if(gl.length<w)return; let o=-1; for(let j=gl.length-w;j>=0;j-=w){ if(gl[j]===live.step){ o=j; break } if(gl[j]<live.step)break } if(o<0)return; const ks=STAT_KEYS[POS[gl[o+5]].p]||[], i=ks.indexOf("sog"); if(i>=0)sum+=gl[o+6+i] });
      if(sum>T[j]){ short++; ex.push(`${tm}: shooters ${sum}, team ${T[j]}`) } }) }
    return {n:n,players:players,short:short,ex:ex,kept:drives.filter(d=>Array.isArray(d.pn)).length} });
  r.cr=cr;
  const ok=r.played>=12&&r.down===0&&r.jump===0&&r.goals>=2&&r.offMinute.length===0&&!errs.length&&!r.ex.some(x=>/^error/.test(x))&&cr.n>=(f.startsWith('soccer')?10:20)&&cr.short===0&&r.lab>20&&!r.labBad;
  if(!ok)bad++;
  console.log(`${ok?'  ok  ':'  FAIL'} ${f}: ${r.played} stretches played back, ${r.goals} goals seen, ${r.atMinute} at their minute${r.offMinute.length?', off: '+JSON.stringify(r.offMinute.slice(0,3)):''}, score went down ${r.down}, jumps ${r.jump}, final ${JSON.stringify(r.final)}; box score: ${r.cr.n} shots shown (${r.cr.players} shooters), ${r.cr.short} short ${r.cr.ex.join('; ')}; header label read ${r.lab} times${r.labBad?', MISMATCH: '+r.labBad.slice(0,80):', one clock'}${r.ex.length?' | '+r.ex.join('; '):''}${errs.length?' | '+errs[0]:''}`);
  await pg.close() }
 console.log(bad?'MISMATCH':'MATCH'); await b.close() })();
