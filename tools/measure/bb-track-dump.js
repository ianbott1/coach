/* every man and the ball, ten times a second of game time, as the basketball 3D match draws them (HL_SPORT.drawPos: after every rule of the drawing), for bb-real.py
     node tools/measure/bb-track-dump.js <page.html> <out.json> <team> <seed>
   FLAT=1: as the 2D view draws them; EVERY=n: one stretch in n; PRE='<js>': run in the page first. Rows: [stretch, trip, s, side with the ball, s to the ending of the first act, phase 0 up the floor 1 half court 2 acts, first act, who, three, on a break,
   man with it or -1, half-court seconds, [att x y ... def x y ...], [ball x y], real possessions it is made of] in metres from the hoop attacked, x out from it, y across; and trips: what the engine asks of each */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'); const [,,PG,OUT,TEAM,SEED]=process.argv;
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1000,height:700}})).newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.addInitScript(f=>{ window.__flat=f },!!process.env.FLAT); await p.goto('file://'+path.resolve(PG)); await p.waitForTimeout(300);
  const R=await p.evaluate(([T,sd,ev,pre])=>{ (0,eval)(pre); newDynasty(T,+sd,'T'); S.watchSpeed='slow'; S.title=false; S.guide=false; S.highlights='off'; render(); for(let k=0;k<5&&!live;k++)doAdvance();
    let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
    const c=document.createElement('canvas'); c.width=1000; c.height=540; const x=c.getContext('2d'), out=[], trips=[], q=v=>Math.round(v*1000)/1000, no=()=>{}; live.done=false;
    const t0=performance.now(), D=live.drives.filter(d=>Array.isArray(d.pl)&&d.pl.length&&d.seg%ev===0); let sec=0;
    D.forEach(d=>{ const ms=HL_SPORT.playback(live,d), gm=HL_SPORT.pbSpan(d)*60, st=ms/(gm*10); sec+=gm; live.pb={d,at:0,ms,frozen:0,h0:0,a0:0}; let seen=-1;
      for(let i=0;i<gm*10;i++){ live.pb.frozen=i*st; if(typeof HLK!=='undefined')HLK.now=1e6+d.seg*1e7+i*100; M3.men=[]; M3.ball=null; M3.hud=[]; M3.hint={}; M3.rec=!window.__flat; try{ HL_SPORT.idle(x,1000,540) }finally{ M3.rec=false } const P=HL_SPORT.drawPos(), Y=HL_SPORT.styNow(), N=HL_SPORT.now(); if(!P||!Y||!N)continue;
        const G=N.trip.w/HL_SPORT.pbPlan(d).tot*gm, A=N.trip.acts, a=A[0], uR=Y.tw+(1-Y.tw)/A.length*(a.t==='ft'?0.02:a.t==='to'?0.42:0.45), av=Math.max(0.6,(uR-Y.tb)*G); if(seen!==N.pi){ seen=N.pi; trips.push([d.seg,N.pi,a.t,a.who,a.three?1:0,N.trip.trans?1:0,q(av),q(Y.tb*G),q(G),A.length,a.reb||'']) }
        const f=z=>[q((0.945-(P.sA===0?z[0]:1-z[0]))*28.65),q(((P.sA===0?z[1]:1-z[1])-0.5)*15.24)];
        out.push([d.seg,N.pi,q(i/10),P.sA,q((Y.u-uR)*G-(Y.dl||0)),Y.u<Y.tb?0:Y.u<Y.tw?1:2,a.t,a.who,a.three?1:0,N.trip.trans?1:0,P.held?P.holder:-1,q(av),[].concat(...P.att.map(f),...P.def.map(f)),f(P.ball),Y.parts||0]) } });
    return {out,trips,sec,ms:Math.round(performance.now()-t0)} },[TEAM,SEED,+(process.env.EVERY||1),process.env.PRE||'0']);
  fs.writeFileSync(OUT,JSON.stringify(R)); console.log(TEAM,R.out.length,'pictures',R.sec,'s of play',R.trips.length,'trips, took',R.ms,'ms'); await b.close() })();
