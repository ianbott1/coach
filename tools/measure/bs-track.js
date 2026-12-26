/* Every ball put in play in a few whole games, as drawn (26 December 2026): how long it is up, how far and how high it goes, how fast the men who chase it and the men who run on it go, and how hard it is thrown.
     node tools/measure/bs-track.js <dist folder> [out.json]
   One row a ball in play: o the outcome, k gb|ld|fb|pu|hr, hang s, dist m, top m, ang degrees off the line to centre (+ to right), t1 the batter's seconds to first (only when he runs it out), run [m/s] the runners' top speeds, fld [[position, metres, seconds, top m/s]], thr [m/s] */
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const GAMES=[['Seattle',5],['Boston',7],['Houston',11],['Atlanta',3]];
async function track(b,dist,team,seed){ const p=await b.newPage({viewport:{width:1000,height:700}}); await p.addInitScript(()=>{ try{ localStorage.setItem('coach_view','3d') }catch(e){} }); await p.goto('file://'+path.join(path.resolve(dist),'baseball-coach-pro.html'),{timeout:90000});
  const R=await p.evaluate(([team,seed])=>{ newDynasty(team,seed,'T'); S.title=false; S.guide=false; S.highlights='off'; S.watchSpeed='slow'; render(); const c=document.createElement('canvas'); c.width=1000; c.height=620; const x=c.getContext('2d'), out=[], MX=167, MY=103.5, dm=(a,b)=>Math.hypot((a[0]-b[0])*MX,(a[1]-b[1])*MY), HP=[0.5,0.9], B1=[0.62,0.72];
    for(let gm=0;gm<3;gm++){ live=null; for(let k=0;k<6&&!live;k++)doAdvance(); if(!live)break; let n=0; while(live&&!live.done&&n++<5000){ if(live.ask){ answerLive(live.ask.dp.opts[0][0]); continue } liveTick() } live.done=false; live.hold=null;
      live.drives.filter(d=>Array.isArray(d.pl)&&d.pl.length).forEach(d=>{ const ms=HL_SPORT.playback(live,d); live.pb={d,at:0,ms,frozen:0,h0:0,a0:0}; const it=d._pb;
        it.P.forEach(C=>{ if(!C.G||!C.G.legs.length)return; const q=C.q, G=C.G, o=q.o, L=G.legs[0]; if(o==='k'||o==='bb'||o==='hbp')return;
          const S0=[]; for(let t=0;t<=Math.min(G.tDur,14);t+=0.05){ live.pb.frozen=(C.at+C.tc+t)/it.tot*ms; HL_SPORT.idle(x,1000,620); const P=HL_SPORT.drawPos(); if(!P)continue; S0.push({t,f:P.f.map(q=>q.slice()),r:P.r.map(m=>[m.nm,m.p.slice()]),b:P.ball&&P.ball.slice(),l:P.lift||0}) }
          const spd=(get)=>{ let v=0, m=0, a=null, D=[]; S0.forEach(s=>{ const w=get(s); if(w&&a){ const e=dm(w,a.w); D.push(e/(s.t-a.t)); m+=e } if(w)a={w,t:s.t}; else a=null }); for(let i=2;i<D.length-2;i++)v=Math.max(v,(D[i-2]+D[i-1]+D[i]+D[i+1]+D[i+2])/5); return [v,m] };
          const land=L[3], X=(land[0]-0.5)*MX, Y=(0.9-land[1])*MY, air=L[4]>0, hang=L[1]-L[0];
          const k=o==='hr'?'hr':!air?'gb':G.air==='pop'?'pu':G.air==='line'||G.kind==='ld'?'ld':G.kind||(L[4]>=0.1?'fb':'ld');
          const bat=s=>{ const m=s.r.find(z=>z[0]===q.nm); return m&&m[1] }; let t1=null; if(G.bat&&G.bat.dest>=1){ for(const s of S0){ const w=bat(s); if(w&&dm(w,B1)<0.9){ t1=s.t; break } } }
          const fld=[]; for(let i=0;i<9;i++){ const [v,m]=spd(s=>s.f[i]); if(m>2)fld.push([i,+m.toFixed(1),G.fi===i?1:0,+v.toFixed(2)]) }
          const run=[]; const names=[...new Set(S0.flatMap(s=>s.r.map(z=>z[0])))].filter(n=>n&&n[0]!=='#'); names.forEach(n=>{ const [v,m]=spd(s=>{ const w=s.r.find(z=>z[0]===n); return w&&w[1] }); if(m>15)run.push([n===q.nm?1:0,+v.toFixed(2),+m.toFixed(0)]) });
          const thr=G.legs.slice(1).filter(l=>!l[5]&&dm(l[2],l[3])>8).map(l=>+(dm(l[2],l[3])/(l[1]-l[0])).toFixed(1));
          out.push({o:q.dp?'dp':q.sf?'sf':o,k,hang:+hang.toFixed(2),dist:+Math.hypot(X,Y).toFixed(1),top:+(L[4]*MX).toFixed(1),ang:+(Math.atan2(X,Y)*57.3).toFixed(1),t1,run,fld,thr,ev:G.ev||null,la:G.la==null?null:G.la,F:S0.length?S0[0].f.map(w=>[+((w[0]-0.5)*MX).toFixed(1),+((0.9-w[1])*MY).toFixed(1)]):null}) }) }) }
    return out },[team,seed]); await p.close(); return R }
module.exports={track,GAMES};
if(require.main===module)(async()=>{ const b=await chromium.launch(), A=(await Promise.all(GAMES.map(g=>track(b,process.argv[2],g[0],g[1])))).flat(); await b.close(); if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(A));
  const pc=(a,q)=>{ a=a.filter(v=>v!=null).sort((x,y)=>x-y); return a.length?a[Math.min(a.length-1,Math.floor(q*a.length))]:NaN }, row=a=>a.filter(v=>v!=null).length+' : '+[0.1,0.5,0.9].map(q=>pc(a,q).toFixed(1)).join(' ');
  console.log(A.length+' balls in play, 10/50/90%'); ['gb','ld','fb','pu','hr'].forEach(k=>{ const Z=A.filter(r=>r.k===k); if(Z.length)console.log(` ${k} ${(100*Z.length/A.length).toFixed(0)}%  hang ${row(Z.map(r=>r.hang))} | dist m ${row(Z.map(r=>r.dist))} | top m ${row(Z.map(r=>r.top))}`+(Z[0].ev?` | ev ${row(Z.map(r=>r.ev))} | la ${row(Z.map(r=>r.la))}`:'')) });
  console.log(' batter to first, s',row(A.map(r=>r.t1)),'| singles',row(A.filter(r=>r.o==='s1').map(r=>r.t1)),'| outs',row(A.filter(r=>r.o==='out').map(r=>r.t1)));
  console.log(' runners top m/s: batter',row(A.flatMap(r=>r.run.filter(z=>z[0]&&z[2]>25).map(z=>z[1]))),'| others',row(A.flatMap(r=>r.run.filter(z=>!z[0]).map(z=>z[1]))));
  console.log(' outfielders top m/s',row(A.flatMap(r=>r.fld.filter(z=>z[0]>=6&&z[1]>10).map(z=>z[3]))),'| infielders',row(A.flatMap(r=>r.fld.filter(z=>z[0]<6&&z[0]>1&&z[1]>6).map(z=>z[3]))));
  console.log(' throws m/s',row(A.flatMap(r=>r.thr)),'| spray',row(A.map(r=>r.ang))); [6,7,8].forEach(i=>console.log('  fielder '+i+' depth m',row(A.map(r=>r.F&&Math.hypot(...r.F[i]))))) })();
