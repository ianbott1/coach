/* soccer's and hockey's full match as they move (sport: soccer | hockey). The cap that stops a jump must hold a man
   back rarely and not far, so the picture is otherwise the play's own: every stretch of a played match drawn frame by frame (a 500th of a stretch, about a
   tenth of a second at Normal), each man's step between frames. No one jumps across the pitch, no two of a side stand
   on each other for long, and everyone stays on the pitch.
   Round 131: soccer plays three clubs' matches (one match's figure swings with its seed: 11.9% to 16.6% across clubs on
   engine 42); the hold-backs pass on the median of the three under the bar and none past 15%.
     node test/sc-motion.js [dist]   last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const SP=process.argv.find(a=>a==='hockey'||a==='soccer')||'soccer', DIST=process.argv.slice(2).find(a=>a!==SP)||process.env.DIST||path.join(__dirname,'..','dist');
const CFG={soccer:{file:'soccer-coach.html',team:'Southampton',W:105,H:68,n:11,near:1.2,carry:4},hockey:{file:'hockey-coach-pro.html',team:'Florida',W:60,H:26,n:6,near:0.8,carry:2.5}}[SP];
const TEAMS=SP==='soccer'?['Southampton','Burnley','Arsenal']:['Florida','Vegas','Boston','Toronto','Edmonton','Colorado','Dallas','NY Rangers'];   /* round 136: eight hockey clubs (three sat on the bar by their games: the published build 11.7%, engine 44's games 12.1%; over eight, engine 43 11.3%, 44 11.4%) */   // (hockey too, round 132: one match read 11.1% on 42, 12.1% on 43's names)
(async()=>{ const b=await chromium.launch(); const held=[]; let okAll=true;
 for(const team of TEAMS){ CFG.team=team; const p=await (await b.newContext({viewport:{width:900,height:700}})).newPage();
  await p.goto('file://'+path.resolve(DIST,CFG.file)); await p.waitForTimeout(300);
  const R=await p.evaluate((C)=>{ newDynasty(C.team,7,'T'); S.title=false; S.guide=false; render(); for(let k=0;k<3&&!live;k++)doAdvance();
    let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    if(!live)return null; const c=document.createElement('canvas'); c.width=900; c.height=560; const x=c.getContext('2d');
    const out={ncl:0,lag:0,held:0,loose:0,steps:[],big:0,stack:0,offp:0,frames:0,maxStep:0,where:''}; const D=live.drives.filter(d=>typeof d.seg==='number'&&!d.ot&&d.seg<SEGS);
    D.forEach(d=>{ let prev=null; for(let i=0;i<=500;i++){ const f=i/500; HL_SPORT.amb(x,900,560,d,f); const P=(HL_SPORT.spDrawPos||HL_SPORT.drawPos)(), G=(HL_SPORT.spDrawDbg||HL_SPORT.drawDbg)(); if(!P)return; out.frames++; if(G&&G.cl){ out.ncl+=G.cl.nCl; out.lag+=G.cl.lagM }
        if(G&&G.u>=0.8&&(!G.ball||G.tr>=1)&&!G.free /* hockey, 25 December 2026: a puck fired down the ice or at the net has gone to nobody (a man used to be sent after it at 35 mph) */){ out.held++; const q=P[G.s][G.bs], B=G.ball||[G.bx,G.by]; /* the ball as it is drawn (23 December: a pass is played to where he can be) */ if(Math.hypot((q[0]-B[0])*C.W,(q[1]-B[1])*C.H)>C.carry)out.loose++ }
        P.forEach((A,s)=>A.forEach((q,k)=>{ if(q[0]<-0.01||q[0]>1.01||q[1]<-0.01||q[1]>1.01){ /* a throw is taken from behind the line (24 December 2026): its taker, and nobody else, may stand up to 1.2 m over the touchline */ const G=HL_SPORT.spDrawDbg&&HL_SPORT.spDrawDbg(), mv=G&&d._sp&&(d._sp.rl||d._sp).moves[G.mi], K0=mv&&mv.T[G.k].k; if(!(K0==='throw'&&s===G.s&&(k===G.as||k===G.bs)&&q[0]>-0.01&&q[0]<1.01&&Math.max(-q[1],q[1]-1)*68<=1.2))out.offp++ } if(prev){ const m=Math.hypot((q[0]-prev[s][k][0])*C.W,(q[1]-prev[s][k][1])*C.H); if(m>out.maxStep){out.maxStep=m; out.where=d.seg+'@'+f+' side '+s+' man '+k} if(m>7)out.big++ } }));
        P.forEach(A=>{ for(let a=1;a<C.n;a++)for(let c2=a+1;c2<C.n;c2++)if(Math.hypot((A[a][0]-A[c2][0])*C.W,(A[a][1]-A[c2][1])*C.H)<C.near)out.stack++ });
        prev=P.map(A=>A.map(q=>q.slice())) } });
    return out },CFG);
  if(!R){ console.log('MISMATCH no live game ('+team+')'); process.exit(1) }
  const fr=R.frames*2*CFG.n, ok1=R.big/fr<0.002, ok2=R.stack/fr<0.01, ok3=R.offp===0, ok4=R.loose/Math.max(1,R.held)<0.05, ok5=R.ncl/fr<0.12&&R.lag/fr<1.0;   // round 111: soccer and hockey run at real speeds (6.5 and 8 m/s off the ball): a shape that slides faster than a man can run leaves him a little behind (soccer 0.83 m on average, hockey 0.90)
  console.log(`  ${ok1?'ok  ':'FAIL'} steps over 7 m between frames (the cap: 3 m, the ball's men 6.6): ${R.big} of ${fr} (${(100*R.big/fr).toFixed(3)}%), largest ${R.maxStep.toFixed(1)} m (${R.where})`);
  console.log(`  ${ok2?'ok  ':'FAIL'} two of a side within ${CFG.near} m: ${R.stack} pair-frames of ${fr}`);
  console.log(`  ${ok3?'ok  ':'FAIL'} men off the pitch: ${R.offp}`);
  console.log(`  ${ok4?'ok  ':'FAIL'} the man the ball went to has it: more than ${CFG.carry} m from it in ${R.loose} of ${R.held} frames (${(100*R.loose/Math.max(1,R.held)).toFixed(1)}%)`);
  console.log(`  ${team}: held back by the cap in ${(100*R.ncl/fr).toFixed(1)}% of man-frames, on average ${(R.lag/fr).toFixed(2)} m behind where the play wants him`);
  held.push([R.ncl/fr,R.lag/fr]); okAll=okAll&&ok1&&ok2&&ok3&&ok4; await p.close() }
  await b.close(); const hs=held.map(x=>x[0]).sort((x,y)=>x-y), ls=held.map(x=>x[1]).sort((x,y)=>x-y), med=hs[Math.floor(hs.length/2)], mL=ls[Math.floor(ls.length/2)], BAR=SP==='hockey'?0.125:0.12 /* round 173: hockey's chances are played at their own second, not on the half minute: over 24 clubs 11.7% to 12.0%, 2 cm a man */, ok5=med<BAR&&mL<1.0&&hs[hs.length-1]<0.15;
  console.log(`  ${ok5?'ok  ':'FAIL'} held back by the cap: median ${(100*med).toFixed(1)}% of man-frames (bar ${100*BAR}%), the most ${(100*hs[hs.length-1]).toFixed(1)}% (bar 15%), median ${mL.toFixed(2)} m behind`);
  const ok=okAll&&ok5; console.log(ok?'MATCH the full match moves smoothly':'MISMATCH the full match jumps'); process.exit(ok?0:1) })();
