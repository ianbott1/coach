/* The first touch (26 December 2026: a pass along the grass stopped dead half a metre from the man it was for, no foot on it). Films 90 s of soccer; at the moment a pass is killed a foot is on it, and the ball is
   never his while he is metres away from it.
   node test/sc-touch.js [dist folder]      FILM=<dir> judges a film already made */
const fs=require('fs'),os=require('os'),path=require('path'); const D=path.resolve(process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist')), dir=process.env.FILM||fs.mkdtempSync(path.join(os.tmpdir(),'sctouch-'));
const seg=(p,a,b)=>{ const d=[0,1,2].map(i=>b[i]-a[i]), L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-9, t=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/L)); return Math.hypot(...[0,1,2].map(i=>p[i]-a[i]-t*d[i])) };
const limb=(m,b)=>Math.min(...m.shin.concat(m.thigh).map(l=>seg(b,l.slice(0,3),l.slice(3,6))),...m.sole.map(l=>seg(b,l[0],l[1])));
const judge=()=>{ const F=fs.readFileSync(path.join(dir,'frames.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s)), G=[]; let own=0, far=0, run=0, long=0, bad=0;
  F.forEach((f,i)=>{ const m=f.own&&f.men[f.own]; if(!m||!f.ball||f.rp||m.so){ run=0; return } own++; const d=Math.hypot(m.x-f.ball[0],m.z-f.ball[2]); if(d>3){ far++; run++; long=Math.max(long,run) } else run=0; });
  for(let i=8;i<F.length-12;i++){ const p=F[i-1], f=F[i]; if(!f.own||p.own||F[i+11].cam!==F[i-6].cam||F[i+11].T-F[i-6].T>0.8)continue; const W=F.slice(i-6,i+12); if(W.some(q=>!q.ball||!q.men[f.own])||f.men[f.own].so)continue;
    const V=W.map((q,j)=>{ const a=F[i-7+j]; return a.ball?Math.hypot(q.ball[0]-a.ball[0],q.ball[2]-a.ball[2])/(q.T-a.T):0 }), v0=(V[1]+V[2]+V[3]+V[4])/4; if(v0<4)continue; const k=V.findIndex((v,j)=>j>=5&&v<0.5*v0); if(k<0||W[k].ball[1]>0.6)continue; G.push(limb(W[k].men[f.own],W[k].ball)) }
  /* the kicker's standing foot: over the eight pictures round the kick, the six in which it moves least */
  const K=[], last={}; for(let i=12;i<F.length-12;i++)F[i].ev.forEach(e=>{ if(e[0]!=='rel')return; const k=e[1]; if(i-(last[k]||-99)<12)return; last[k]=i; for(let j=i-6;j<=i+6;j++)if(!F[j].men[k]||F[j].cam!==F[i].cam||F[j].men[k].so)return;
    const W=[]; for(let j=i-4;j<i+4;j++){ const m=F[j].men[k], q=F[j-1].men[k], dt=F[j].T-F[j-1].T; if(!(dt>0))return; W.push([0,1].map(z=>Math.hypot(m.sole[z][1][0]-q.sole[z][1][0],m.sole[z][1][2]-q.sole[z][1][2])/dt)) }
    const z=W.reduce((a,w)=>a+w[0],0)<W.reduce((a,w)=>a+w[1],0)?0:1; K.push(W.map(w=>w[z]).sort((a,b)=>a-b).slice(0,6).reduce((a,b)=>a+b,0)/6) }); K.sort((a,b)=>a-b);
  const on=G.filter(d=>d<=0.3).length, s=100*on/Math.max(1,G.length), say=(ok,t)=>{ if(!ok)bad++; console.log((ok?'  ok   ':'  FAIL ')+t) };
  say(G.length>=12&&s>=65,`passes killed along the grass with a foot on them ${on} of ${G.length}, ${s.toFixed(0)}% (at least 65%, of 12 or more)`);
  say(own>=800&&long<=3,`a ball that is his while he is over 3 m from it: ${far} pictures of ${own}, the longest ${long} in a row (at most 3)`);
  const mk=K[K.length>>1]; say(K.length>=15&&mk<=0.8,`the kicker's standing foot moves at ${(mk||0).toFixed(2)} m/s as he strikes it, the middle one of ${K.length} kicks (at most 0.8, of 15 or more)`);
  console.log(bad?'MISMATCH '+bad:'MATCH a foot on every pass'); process.exit(bad?1:0) };
if(process.env.FILM)judge(); else require('child_process').execFile('node',[path.join(__dirname,'..','tools','measure','m3-capture.js'),'soccer-coach','Arsenal',dir,'90','11','20'],{env:{...process.env,DIST:D},maxBuffer:1e8},(e,so)=>{ if(e){ console.log(so,e.message); console.log('MISMATCH 1'); process.exit(1) } judge() });
