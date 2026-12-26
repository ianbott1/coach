/* The nine set up for the man at the plate and the men on base (24 December 2026).   node test/bs-field.js [dist] */
const {chromium}=require('playwright'), path=require('path'), DIST=process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist');
(async()=>{ const b=await chromium.launch(), p=await b.newPage(); await p.goto('file://'+path.resolve(DIST,'baseball-coach-pro.html')); await p.waitForTimeout(300); let bad=0;
  const R=await p.evaluate(()=>{ newDynasty('Seattle',5,'T'); S.title=false; S.guide=false; S.highlights='off'; S.watchSpeed='slow'; render(); const c=document.createElement('canvas'); c.width=1000; c.height=620; const x=c.getContext('2d'), M=(q)=>HL_SPORT.park?HL_SPORT.park.at(q[0],q[1]):[(q[0]-0.5)*167,(0.9-q[1])*103.5], B1=[20.04,18.63], far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const o={n:0,hold:[],holdT:0,offT:[],dp:[],nm:[],in:[],lines:0,deep:[],L:[],R:[],err:0};
    for(let gm=0;gm<8;gm++){ live=null; for(let k=0;k<6&&!live;k++)doAdvance(); if(!live)break; let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() } live.done=false; live.hold=null;
      live.drives.filter(d=>Array.isArray(d.pl)&&d.pl.length).forEach(d=>{ const ms=HL_SPORT.playback(live,d); live.pb={d,at:0,ms,frozen:0,h0:0,a0:0}; const it=d._pb; it.P.forEach(C=>{ if(!C.G||!C.sf)return; o.n++; const at=t=>{ live.pb.frozen=(C.at+t)/it.tot*ms; try{ HL_SPORT.idle(x,1000,620) }catch(e){ o.err++ } return HL_SPORT.drawPos() };
          const f=C.sf.map(M), on=C.q.pre||[]; if(C.sf.kind==='dp')o.dp.push(Math.abs(f[4][0])); else if(C.sf.kind==='normal'&&!on[0])o.nm.push(Math.abs(f[4][0])); if(C.sf.kind==='in')o.in.push(f[4][1]); if(C.sf.kind==='lines')o.lines++; o.deep.push(f[7][1]);
          const h=typeof bsBats==='function'?bsBats(C.q.nm):'R'; if(h==='L')o.L.push(f[7][0]); if(h==='R')o.R.push(f[7][0]);
          if(C.sf.hold&&C.ov==null&&o.hold.length<60){ for(let u=0;u<5.2;u+=0.04)at(u); const P=at(5.2); if(P)o.hold.push(far(M(P.f[2]),B1)); for(let u=5.24;u<7.23;u+=0.04)at(u); const Q=at(7.23); if(Q)o.offT.push(far(M(Q.f[2]),B1)) } }) }) } live=null; return o });
  const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1), ok=(t,c)=>{ console.log((c?'  ok   ':'  FAIL ')+t); if(!c)bad++ };
  ok(`${R.n} men at the plate, ${R.err} errors drawing`,R.n>400&&!R.err);
  ok(`the first baseman holds the runner: ${avg(R.hold).toFixed(1)} m from the bag before the pitch, ${avg(R.offT).toFixed(1)} m as it arrives (${R.hold.length} watched)`,R.hold.length>=30&&avg(R.hold)<1.6&&avg(R.offT)>2.4);
  ok(`double-play depth: the shortstop ${avg(R.dp).toFixed(1)} m from the middle against ${avg(R.nm).toFixed(1)} (${R.dp.length} and ${R.nm.length})`,R.dp.length>=30&&avg(R.dp)<avg(R.nm)-0.8);
  ok(`the infield comes in ${R.in.length} times, to ${avg(R.in).toFixed(1)} m; the lines are guarded ${R.lines} times`,R.in.length>=2&&avg(R.in)<25&&R.lines>=2);
  ok(`the centre fielder is anywhere from ${Math.min(...R.deep).toFixed(0)} to ${Math.max(...R.deep).toFixed(0)} m out, by who is up`,Math.max(...R.deep)-Math.min(...R.deep)>4);
  ok(`and shades ${avg(R.L).toFixed(1)} m across for a left-hander, ${avg(R.R).toFixed(1)} for a right-hander`,avg(R.L)>avg(R.R)+3);
  await b.close(); console.log(bad?'MISMATCH':'MATCH the nine set up for who is up and who is on'); process.exit(bad?1:0) })();
