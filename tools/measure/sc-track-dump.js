/* every man and the ball, ten times a second of game time, as the soccer 3D match draws them: the same shape as SkillCorner's tracking, for sc-real.py
     node tools/measure/sc-track-dump.js <page.html> <out.json> <team> <seed>
   HALF=1: every other stretch; TRACK=1: the men as scrTrack has them, before the drawing's own rules; PRE='<js>': run in the page first */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'); const [,,PG,OUT,TEAM,SEED]=process.argv;
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:900,height:700}})).newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+path.resolve(PG)); await p.waitForTimeout(300);
  const R=await p.evaluate(([T,sd,half,trk,pre])=>{ (0,eval)(pre); newDynasty(T,+sd,'T'); S.title=false; S.guide=false; render(); for(let k=0;k<3&&!live;k++)doAdvance();
    let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    const c=document.createElement('canvas'); c.width=900; c.height=560; const x=c.getContext('2d'), out=[], q=v=>Math.round(v*10000)/10000;
    const D=live.drives.filter(d=>typeof d.seg==='number'&&!d.ot&&d.seg<SEGS&&(!half||d.seg%2===0)); let ms=0;
    D.forEach(d=>{ const m=HL_SPORT.evPB.span(d)*60000, N=Math.round(m/100); ms+=m; for(let i=0;i<=N;i++){ const f=i/N; HL_SPORT.amb(x,900,560,d,f); const P=trk&&d._sp&&d._sp._scr?scrAt(d._sp._scr,f*m/1000):HL_SPORT.spDrawPos(), G=HL_SPORT.spDrawDbg(); if(!P||!G)continue; const mv=d._sp&&(d._sp.rl||d._sp).moves[G.mi], T=mv&&mv.T; 
      out.push([d.seg,q(f*m/1000),G.s,q((G.ball||[G.bx])[0]),q((G.ball||[0,G.by])[1]),G.as,G.bs==null?-1:G.bs,G.tr<1?0:1,T?T[G.k].k||'':'',mv?mv.f0<=f&&T&&f<T[0].f?1:0:0,[].concat(...P.map(A=>[].concat(...A.map(o=>[q(o[0]),q(o[1])]))))]) } });
    return {out,ms,rt:HL_SPORT.evPB.rt} },[TEAM,SEED,!!process.env.HALF,!!process.env.TRACK,process.env.PRE||'0']);
  fs.writeFileSync(OUT,JSON.stringify(R)); console.log(TEAM,R.out.length,'frames',Math.round(R.ms/1000),'s of play, real time',R.rt); await b.close() })();
