/* A side's system can be seen on the ice (23 December 2026). One game drawn three times with the same puck and only the home side's system changed: what its men do must differ the way the systems do.   node test/hk-styles.js [dist] */
const {chromium}=require('playwright'), path=require('path'), DIST=process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(); let bad=0; for(const team of ['Boston','Dallas']){ const p=await b.newPage(); await p.goto('file://'+path.resolve(DIST,'hockey-coach-pro.html')); await p.waitForTimeout(300);
  const R=await p.evaluate(team=>{ newDynasty(team,7,'T'); S.title=false; S.guide=false; render(); for(let k=0;k<3&&!live;k++)doAdvance(); let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() } if(!live)return null;
    const c=document.createElement('canvas'); c.width=900; c.height=450; const x=c.getContext('2d'), out={}, u=live.userIsHome?0:1, D=live.drives.filter(d=>typeof d.seg==='number'&&!d.ot&&d.seg<12);
    for(const sys of ['forecheck','trap','cycle']){ const q={deep:[0,0],wall:[0,0],low:[0,0]}; D.forEach(d=>{ const e=d._sys?d._sys.slice():['cycle','cycle']; e[u]=sys; delete d._hp; const d2=Object.create(d,{_sys:{value:e}}); live.drives[live.drives.indexOf(d)]=d2;
        for(let i=5;i<395;i++){ HL_SPORT.amb(x,900,450,d2,i/400); const P=HL_SPORT.drawPos(), G=HL_SPORT.drawDbg(); if(!P||!G||G.bx==null&&!G.ball)continue; const B=G.ball||[G.bx,G.by], fl=P[u][0][0]>0.5 /* his own end is where his goalie is: the sides change ends */, at=fl?1-B[0]:B[0], near=(s,r)=>P[s].slice(1).filter(m=>Math.hypot((m[0]-B[0])*60,(m[1]-B[1])*26)<r).length;
          if(G.s!==u&&at>0.68){ q.deep[1]++; q.deep[0]+=near(u,12) } if(G.s!==u&&at>0.6){ q.wall[1]++; q.wall[0]+=P[u].slice(1).filter(m=>{ const a=fl?1-m[0]:m[0]; return a>0.3&&a<0.62 }).length } if(G.s===u&&at>0.78){ q.low[1]++; q.low[0]+=P[u].slice(1).filter(m=>(fl?1-m[0]:m[0])>0.9).length } }
        live.drives[live.drives.indexOf(d2)]=d }); out[sys]=Object.fromEntries(Object.entries(q).map(([k,v])=>[k,[v[1]?+(v[0]/v[1]).toFixed(2):null,v[1]]])) } return out },team);
  if(!R){ console.log('FAIL '+team+': no game'); bad++; continue }
  console.log(team,JSON.stringify(R)); const ok=(t,c)=>{ console.log((c?'  ok   ':'  FAIL ')+t); if(!c)bad++ }, v=(s,k)=>R[s][k][0];
  ok('every reading has at least 60 pictures behind it',Object.values(R).every(r=>Object.values(r).every(z=>z[1]>=60)));
  ok('a forecheck has more men on the puck in the other end than a trap, by half a man',v('forecheck','deep')>v('trap','deep')+0.5);
  ok('a trap has more men across centre ice than a forecheck, by one',v('trap','wall')>v('forecheck','wall')+1);
  ok('a cycle side has more men down low with the puck than a trapping one, by half a man',v('cycle','low')>v('trap','low')+0.5); await p.close() }
  await b.close(); console.log(bad?'MISMATCH':'MATCH the system shows on the ice'); process.exit(bad?1:0) })();
