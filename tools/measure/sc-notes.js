/* Ian's soccer notes of 24 December 2026, counted: a match drawn straight through, twenty pictures a second.
   Fouls with nobody near; whether the ball crosses the line it went out over; where a throw is taken from; free kicks given inside the box; kickable
   free kicks nobody shoots; men alone on the ball by the flag; a pass to a man who was offside; balls won with the winner nowhere near; men standing still.
     DIST=<dir> node tools/measure/sc-notes.js [team] [seed]   */
const {chromium}=require('playwright'), path=require('path'), D=path.resolve(process.env.DIST||'dist'), team=process.argv[2]||'Burnley', seed=+(process.argv[3]||7);
(async()=>{ const b=await chromium.launch(), p=await b.newPage(); p.on('pageerror',e=>console.log('PAGE ERROR',e.message)); await p.goto('file://'+path.join(D,'soccer-coach.html')); await p.waitForTimeout(300);
 const R=await p.evaluate(([team,seed])=>{ newDynasty(team,seed,'T'); S.title=false; S.guide=false; render(); for(let k=0;k<3&&!live;k++)doAdvance(); let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() }
  const c=document.createElement('canvas'); c.width=900; c.height=560; const x=c.getContext('2d'), M=(a,b)=>Math.hypot((a[0]-b[0])*105,(a[1]-b[1])*68);
  const O={foul:[],out:[],outX:0,thr:[],fkBox:0,fk:0,fkShoot:0,won:[],corner:[],alone:[],pass:0,off:0,offs:[],still:0,man:0,hist:{}};
  live.drives.filter(d=>typeof d.seg==='number'&&!d.ot).forEach((d,di)=>{ if(di%2)return; let last=null, lone=0, st=[Array(11).fill(0),Array(11).fill(0)], prev=null, strike=null;
   for(let i=0;i<=6000;i++){ const f=i/6000; HL_SPORT.amb(x,900,560,d,f); const P=(HL_SPORT.spDrawPos||HL_SPORT.drawPos)(), G=(HL_SPORT.spDrawDbg||HL_SPORT.drawDbg)(); if(!P||!G)continue; const mv=(d._sp.rl||d._sp).moves[G.mi]; if(!mv)continue; const T=mv.T, B=G.ball, s=G.s, o=1-s, ax=s?1-B[0]:B[0], K=T[G.k].k;
    const key=G.mi+'|'+G.k; if(last&&last.key!==key){ /* the picture before was the end of a leg */ const m=last.mv, e=last.k===m.T.length-2, by=m.m.by; if(e&&last.mi!==G.mi){ const q=by!=null&&last.P[1-m.side][by]; if((m.end==='foul'||m.end==='card')&&q){ O.foul.push(M(q,last.P[m.side][last.bs])); } if((m.end==='lost'||m.end==='high')&&q)O.won.push(M(q,last.B)); if(m.end==='corner'&&q)O.corner.push(M(q,last.B));
        if(m.end==='out'||m.end==='corner'){ const z=last.B; O.outX++; O.out.push(Math.max((z[0]-1)*105,-z[0]*105,(z[1]-1)*68,-z[1]*68)) } } 
      if(K==='throw'&&G.k===0){} }
    if(G.k===0&&(!last||last.mi!==G.mi)){ if(K==='free'){ const X=s?1-T[0].x:T[0].x, Y=T[0].y, pm=(d._sp.rl||d._sp).moves[G.mi-1]; if(pm&&pm.side===s&&(pm.end==='foul'||pm.end==='card')){ O.fk++; if(X>1-16.5/105&&Math.abs(Y-0.5)*68<20.16)O.fkBox++; const D=Math.hypot((1-X)*105,(Y-0.5)*68); if(D<27&&Math.abs(Y-0.5)*68<14&&mv.end!=='clip')O.fkShoot++ } } }
    if(K==='throw'&&G.k===0&&f<T[0].f&&T[0].f-f<0.0004){ const q=P[s][G.as]; O.thr.push(Math.max(-q[1]*68,(q[1]-1)*68)) }
    /* offside when it is struck */ if(G.tr>0&&(!strike||strike!==key)&&!/^(throw|gk|corner|kickoff|drib|cdead)$/.test(K)){ strike=key; const r=P[s][G.bs]; if(r&&G.as!==G.bs&&G.bs>0){ O.pass++; const X=q=>s?1-q[0]:q[0], line=P[o].map(X).sort((a,b)=>b-a)[1]; if(X(r)>0.5&&X(r)>line+0.4/105&&X(r)>ax+0.4/105&&!(mv.end==='off'&&G.k===T.length-2)){ O.off++; O.offs.push(+((X(r)-Math.max(line,ax))*105).toFixed(1)) } } }
    /* alone on it by the flag */ const near=Math.min(...P[o].slice(1).map(q=>M(q,B))); if(ax>0.88&&Math.abs(B[1]-0.5)*68>22&&K!=='corner'&&K!=='cdead'&&!(G.k===0&&f<T[0].f)){ if(near>4)lone+=0.05; else{ if(lone>1.2)O.alone.push(+lone.toFixed(1)); lone=0 } } else{ if(lone>1.2)O.alone.push(+lone.toFixed(1)); lone=0 }
    /* standing still while the ball is in play */ const dead=G.k===0&&f<T[0].f; P.forEach((A,si)=>A.forEach((q,j)=>{ if(!j||!prev)return; const v=M(q,prev[si][j])/0.05; if(!dead)O.man+=0.05; if(!dead&&v<0.25)st[si][j]+=0.05; else{ if(st[si][j]>=3)O.still+=st[si][j]; st[si][j]=0 } }));
    prev=P.map(A=>A.map(q=>q.slice())); last={key,mi:G.mi,k:G.k,mv,P:prev,B:B.slice(),bs:G.bs} } }); return O },[team,seed]);
 const q=(v,z)=>{ if(!v.length)return '-'; const a=v.slice().sort((x,y)=>x-y); return a[Math.min(a.length-1,Math.floor(a.length*z))].toFixed(1) };
 console.log(path.basename(path.dirname(D))+'/'+path.basename(D),team,'seed',seed);
 console.log('  fouls',R.foul.length,'| fouler from the man fouled, m: half under',q(R.foul,.5),'worst tenth over',q(R.foul,.9),'| over 2.5 m away:',R.foul.filter(v=>v>2.5).length);
 console.log('  balls won',R.won.length,'| winner from the ball, m: half under',q(R.won,.5),'worst tenth over',q(R.won,.9),'| over 2.5 m:',R.won.filter(v=>v>2.5).length);
 console.log('  ball out of play',R.outX,'times | past the line, m: half',q(R.out,.5),'| never crossed:',R.out.filter(v=>v<0.11).length);
 console.log('  throws',R.thr.length,'| taker behind the line, m: half',q(R.thr,.5),'| on the pitch:',R.thr.filter(v=>v<0).length);
 console.log('  free kicks',R.fk,'| given inside the box',R.fkBox,'| in shooting range and not a shot',R.fkShoot);
 console.log('  passes',R.pass,'| to a man standing offside, no flag',R.off,'(m past the line:',R.offs.sort((a,b)=>b-a).slice(0,8).join(' ')+')');
 console.log('  alone on the ball near the flag over 1.2 s:',R.alone.length,'times, longest',Math.max(0,...R.alone),'s | corners won off a man',q(R.corner,.5),'m away');
 console.log('  man-time standing still 3 s or more, ball in play:',(100*R.still/R.man).toFixed(1)+'%'); await b.close() })();
