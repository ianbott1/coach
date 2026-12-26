/* The referee of what a watched game shows (22 December 2026). Reads what tools/measure/m3-capture.js wrote and lists every moment that a
   real body or a real ball could not do, with the picture numbers, worst first.
     node tools/measure/m3-judge.js <sport> <capture dir>      sport: soccer hockey football basketball baseball
   Writes <capture dir>/found.json. Distances are in the scene's metres; a man is drawn `k` times life size, so his own limbs are divided by it. */
const fs=require('fs'), path=require('path'); const [,,K,dir]=process.argv;
const F=fs.readFileSync(path.join(dir,'frames.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s));
const TOP={soccer:9.8,hockey:12.5,football:10.2,basketball:8.5,baseball:9.8}[K], ACC=K==='hockey'?14:18;   // metres a second, and a second again: past the best there has ever been
const R={}, add=(kind,i,who,size,note)=>{ (R[kind]=R[kind]||[]).push({i,who,size:Math.round(size*100)/100,note}) };
const hyp=Math.hypot, ang=(a,b)=>{ let d=a-b; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return Math.abs(d) };
const CUT=new Set(['open','party','near1','ft','ask']);                      // staged pictures: judged for bodies only, not for play
const st={}, tot={play:0,men:0,moving:0};
const same=(a,b)=>a&&b&&a.key===b.key&&a.rp===b.rp&&a.cam===b.cam&&b.T-a.T>0.001&&b.T-a.T<0.07;
let gone=null;                                                               // the ball's flight since it was last touched
for(let i=1;i<F.length;i++){ const f=F[i], p=F[i-1], cutAll=Object.keys(f.men).filter(id=>p.men[id]&&!f.men[id].ex&&hyp(f.men[id].x-p.men[id].x,f.men[id].z-p.men[id].z)>2.2).length>4, go=same(p,f)&&!cutAll, dt=f.T-p.T, slow=f.rp, play=go&&!slow&&!CUT.has(f.cam)&&!f.ask; if(play)tot.play++;
  if(cutAll&&same(p,f)&&!f.rp){ add('everyone moves at once: a scene change with no cut',i,'all',1,`${f.cam}`); Object.keys(st).forEach(k=>{ if(st[k]&&st[k].v)st[k].v=[]; if(st[k]&&st[k].sld)st[k].sld=[] }) }
  const ids=Object.keys(f.men);
  ids.forEach(id=>{ const m=f.men[id], o=p.men[id], s=st[id]=st[id]||{}; tot.men++;
    // ---- the body: arms through the chest or across each other
    const ua=m.uparm, fa=m.farm; if(ua&&fa&&ua.length>1&&fa.length>1){ const c=Math.cos(m.a), n=Math.sin(m.a), lat=(x,z)=>(-(x-m.x)*n+(z-m.z)*c)/m.k, fwd=(x,z)=>((x-m.x)*c+(z-m.z)*n)/m.k;
      const hl=lat(fa[0][3],fa[0][5]), hr=lat(fa[1][3],fa[1][5]), sl=lat(ua[0][0],ua[0][2]), sr=lat(ua[1][0],ua[1][2]), wd=sr-sl; const over=wd>0.18?(hl-hr):-9;
      s.cx=over>0.06?(s.cx||0)+1:0; if(s.cx===6&&!m.ex)add('arms crossed',i,id,over,`${m.po||'no pose'} sp ${m.sp}`);
      const th=m.thigh&&m.thigh.length>1?m.thigh:null, mid=(P,Q)=>[(fwd(P[0],P[2])+fwd(Q[0],Q[2]))/2,(lat(P[0],P[2])+lat(Q[0],Q[2]))/2,(P[1]+Q[1])/2/m.k], hp=th?mid(th[0],th[1]):[0,0,0.9], nk=mid(ua[0],ua[1]);   /* the trunk runs from the hips to between the shoulders, and it leans: measure from it, not from the ground under him */
      [0,1].forEach(d=>{ const up=fa[d][4]/m.k, u=(up-hp[2])/Math.max(0.1,nk[2]-hp[2]), hx=fwd(fa[d][3],fa[d][5])-hp[0]-(nk[0]-hp[0])*u, hy=lat(fa[d][3],fa[d][5])-hp[1]-(nk[1]-hp[1])*u, inb=hyp(hx/0.1,hy/0.14)<1&&u>0.05&&u<1; s['in'+d]=inb&&!m.j?(s['in'+d]||0)+1:0; if(s['in'+d]===5)add('a hand inside the chest',i,id,1-hyp(hx/0.1,hy/0.14),`${m.po||'no pose'}`) }) }
    if(!go||!o||m.ex)return;
    // ---- the legs: does the ground speed match the feet? the lower foot is the one that carries him
    const v=hyp(m.x-o.x,m.z-o.z)/dt/m.k; s.v=s.v||[]; s.v.push([i,(m.x-o.x)/dt/m.k,(m.z-o.z)/dt/m.k]);   // at life size: he is drawn bigger than life, so his stride is too
    if(!slow&&!CUT.has(f.cam)){ tot.mt=(tot.mt||0)+1; if(v>TOP)tot.over=(tot.over||0)+1; (tot.vs=tot.vs||[]).push(v) } if(s.v.length>8)s.v.shift();
    if(slow)return; tot.moving+=v>1?1:0;
    if(!CUT.has(f.cam)&&v>TOP*1.05&&v<60){ s.fast=(s.fast||0)+1; if(s.fast===3)add('faster than a man can run',i,id,v,`${m.po}`) } else s.fast=0;
    if(!CUT.has(f.cam)&&v>=60)add('a man jumps from place to place',i,id,v*dt,`${m.po}`);
    if(s.v.length>=7&&s.v[s.v.length-1][0]-s.v[0][0]<9){ const A=s.v[0], B=s.v[s.v.length-1], t=(B[0]-A[0])/30, a=hyp(B[1]-A[1],B[2]-A[2])/t; if(a>ACC&&v<60&&!m.po&&!(s.al>i-20)){ s.al=i; add('starts or turns harder than legs can',i,id,a,`from ${hyp(A[1],A[2]).toFixed(1)} to ${hyp(B[1],B[2]).toFixed(1)} m/s`) } }
    if(K!=='hockey'&&m.shin&&o.shin&&m.shin.length>1&&o.shin.length>1&&!m.j){ const lo=m.shin[0][4]<m.shin[1][4]?0:1, sl=hyp(m.shin[lo][3]-o.shin[lo][3],m.shin[lo][5]-o.shin[lo][5])/dt/m.k, sv=m.sole&&o.sole&&m.sole.length>1&&o.sole.length>1?[0,1].flatMap(d=>[0,1].map(e=>{ const a=m.sole[d][e], b=o.sole[d][e]; return a[1]/m.k<0.02&&b[1]/m.k<0.02?hyp(a[0]-b[0],a[2]-b[2])/dt/m.k:null })).filter(v=>v!=null):[], both=sv.length?Math.min(...sv):null;   /* only a foot that is down can slide: a man running is off the ground half the time */
      s.sld=(s.sld||[]); if(both!=null)s.sld.push([both,v]); if(s.sld.length>10)s.sld.shift(); const av=s.sld.reduce((a,b)=>a+b[0],0)/s.sld.length, vv=s.sld.reduce((a,b)=>a+b[1],0)/s.sld.length;
      if(both!=null&&s.sld.length===10&&vv>1.2&&av>vv*0.5&&!(s.sl>i-30)){ s.sl=i; add('feet slide over the ground',i,id,av,`moving ${vv.toFixed(1)} m/s, slower foot ${av.toFixed(1)} m/s ${m.po}`) }
      if(both!=null&&v>1.2&&v<40){ tot.fs=(tot.fs||0)+both; tot.fv=(tot.fv||0)+v } }
    if(m.shin&&o.shin&&m.shin.length>1&&o.shin.length>1&&!CUT.has(f.cam)){ const lc=(M,q)=>{ const c=Math.cos(M.a), n=Math.sin(M.a), x=q[3]-M.x, z=q[5]-M.z; return [(x*c+z*n)/M.k,(-x*n+z*c)/M.k,q[4]/M.k] }, w=Math.max(...[0,1].map(d=>{ const a=lc(m,m.shin[d]), b=lc(o,o.shin[d]); return hyp(a[0]-b[0],a[1]-b[1],a[2]-b[2])/dt }));
      s.lg=v>3.5&&v<60&&w<0.6?(s.lg||0)+1:0; if(v>3.5&&v<60){ tot.lm=(tot.lm||0)+1; if(w<0.6)tot.ls=(tot.ls||0)+1 } if(s.lg===12)add('glides along with his legs still',i,id,v,`${v.toFixed(1)} m/s ${m.po}`) }
    // ---- which way he faces against which way he goes
    if(v>3.2){ const d=ang(Math.atan2(m.z-o.z,m.x-o.x),m.a); s.bk=d>1.25?(s.bk||0)+1:0; if(s.bk===12)add('runs fast sideways or backwards',i,id,v,`${Math.round(d*57)} degrees off ${m.po}`) } else s.bk=0;
    const w=ang(m.a,o.a)/dt; s.sp=w>13?(s.sp||0)+1:0; if(s.sp===3)add('spins on the spot',i,id,w,`${m.po}`) });
  // ---- two men in one place
  if(play)for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){ const A=f.men[ids[a]], B=f.men[ids[b]]; if(A.ex||B.ex||A.po==='block'||B.po==='block')continue; const d=hyp(A.x-B.x,A.z-B.z)/A.k, k=ids[a]+'+'+ids[b]; if(d<0.3){ st[k]=st[k]||{n:0}; st[k].n++; if(st[k].n===10)add('two men in one place',i,k,0.3-d,`${A.po}/${B.po}`) } else if(st[k])st[k].n=0 }
  // ---- the ball
  if(play&&f.own&&f.own!==st.lo){ if(st.lo)tot.touch=(tot.touch||0)+1; if(st.lo&&st.lf&&f.men[f.own]&&f.men[f.own].f!==st.lf)tot.turn=(tot.turn||0)+1; st.lo=f.own; st.lf=f.men[f.own]&&f.men[f.own].f }
  if(go&&!slow&&f.ball&&p.ball&&!CUT.has(f.cam)){ const near=(q,g)=>{ let bd=9,bi=null; Object.keys(g.men).forEach(id=>{ const m=g.men[id]; [m.farm,m.shin].forEach(L=>L&&L.forEach(l=>{ const d=hyp(q[0]-l[3],q[1]-l[4],q[2]-l[5]); if(d<bd){ bd=d; bi=id } })) }); return [bd,bi] };
    const v=[0,1,2].map(n=>(f.ball[n]-p.ball[n])/dt), sp=hyp(...v), g=gone, gone0=g&&g.v, hs=hyp(v[0],v[2]);
    if(sp>75)add('the ball jumps from place to place',i,f.own||'loose',sp*dt,`${sp.toFixed(0)} m/s`);
    else if(g&&!f.own&&!p.own&&g.i===i-1&&hyp(...g.v)<75){ const gs=hyp(g.v[0],g.v[2]); if(gs>4&&hs>1.5){ const d=ang(Math.atan2(v[2],v[0]),Math.atan2(g.v[2],g.v[0])), [nb]=near(f.ball,f); if(d>0.35&&nb>1.1&&!(st.bt>i-12)){ st.bt=i; add('the ball turns in the air with nobody near',i,'loose',d*57.3,`${gs.toFixed(0)} m/s, nearest limb ${nb.toFixed(1)} m`) } }
      if(gs>4&&hs>gs*1.45&&hs-gs>5){ const [nb]=near(f.ball,f); if(nb>1.1&&!(st.bf>i-12)){ st.bf=i; add('the ball speeds up by itself',i,'loose',hs-gs,`${gs.toFixed(0)} to ${hs.toFixed(0)} m/s`) } }
      if(gs>8&&hs<gs*0.4){ const [nb]=near(f.ball,f); if(nb>1.3&&!(st.bs>i-12)){ st.bs=i; add('the ball stops dead by itself',i,'loose',gs-hs,`${gs.toFixed(0)} to ${hs.toFixed(0)} m/s, nearest limb ${nb.toFixed(1)} m`) } } }
    gone={v,i};
    if(f.own&&!p.own){ const m=f.men[f.own], q=p.ball, b0=F[Math.max(0,i-6)], ok6=b0&&b0.key===f.key&&b0.cam===f.cam&&b0.ball&&!b0.own; if(m&&ok6){ const bx=b0.ball[0]-m.x, bz=b0.ball[2]-m.z, bd=hyp(bx,bz)/m.k; if(bd>1.5){ const off=ang(Math.atan2(bz,bx),m.a), o6=b0.men[f.own], mv=o6?hyp(m.x-o6.x,m.z-o6.z)/m.k/(f.T-b0.T):0; tot.take=(tot.take||0)+1; if(off>1.75&&mv<3.5)add('takes the ball with his back to it',i,f.own,off*57.3,`${Math.round(off*57)} degrees off, moving ${mv.toFixed(1)} m/s ${m.po}`); if(K==='football'&&bd>2.5&&mv<1.5)add('a receiver stands still for the pass',i,f.own,2-mv,`moving ${mv.toFixed(1)} m/s`); if(mv<30)(tot.rv=tot.rv||[]).push(+mv.toFixed(1)) } } if(m&&m.farm){ const limbs=(K==='soccer'?(m.so?[m.farm,m.shin]:null)/* an outfield man is named a moment before the ball is at his foot: test/sc-touch.js judges him when it is killed */:K==='hockey'?(m.so?[m.farm,m.shin,m.thigh]:null):[m.farm]); if(limbs){ let d=9; limbs.forEach(L=>L&&L.forEach(l=>{ d=Math.min(d,hyp(q[0]-l[3],q[1]-l[4],q[2]-l[5])) })); tot.get=(tot.get||0)+1; const fl=gone0?hyp(...gone0)*dt:0; d=Math.max(0,d-fl); if(d>0.45*m.k&&d<9)add(K==='soccer'?'the ball is taken away from the foot':K==='hockey'?'a save away from the body':'a catch away from the hands',i,f.own,d/m.k,`${(d/m.k).toFixed(2)} m from him, ball ${q[1].toFixed(1)} m high ${m.po}`) } } } }
  // ---- goalkeepers: does he look at a shot?
  if(play&&f.ball&&p.ball&&(K==='hockey'||K==='soccer')){ const v=[f.ball[0]-p.ball[0],f.ball[2]-p.ball[2]].map(x=>x/dt), sp=hyp(...v); ids.forEach(id=>{ const m=f.men[id]; if(!m.so||m.ex)return; const dx=m.x-f.ball[0], dz=m.z-f.ball[2], d=hyp(dx,dz); if(d<1.2||d>16||f.own===id)return; const s=st[id], off=ang(Math.atan2(-dz,-dx),m.a); if(sp>9&&(v[0]*dx+v[1]*dz)/(sp*d)>0.94){ tot.shot=(tot.shot||0)+1; s.gk=off>0.9?(s.gk||0)+1:0; if(s.gk===3)add('the goalkeeper looks away from a shot',i,id,off*57.3,`${Math.round(off*57)} degrees off, ball ${d.toFixed(0)} m away at ${sp.toFixed(0)} m/s`) } else { s.gk=0; s.ga=off>1.4?(s.ga||0)+1:0; if(s.ga===30)add('the goalkeeper has his back to the play',i,id,off*57.3,`ball ${d.toFixed(0)} m away`) } }) } }
const min=tot.play/30/60; tot.vs=(tot.vs||[0]).sort((a,b)=>a-b); const pc=p=>tot.vs[Math.floor(tot.vs.length*p)]; tot.v90=pc(0.9); tot.v99=pc(0.99); tot.vs=null; tot.overPct=100*(tot.over||0)/tot.mt; tot.touchSec=(tot.touch||0)/min/60;
console.log(`${K}: ${tot.overPct.toFixed(1)}% of man-time is faster than the fastest ever (${TOP} m/s); one in ten runs over ${tot.v90.toFixed(1)}, one in a hundred over ${tot.v99.toFixed(1)}; the ball changes hands ${tot.touchSec.toFixed(2)} times a second (${tot.turn||0} turnovers in ${min.toFixed(1)} min)`);
console.log(`${K}: ${F.length} pictures, ${min.toFixed(1)} minutes of play judged`+(tot.fv?`; a foot on the ground slides at ${Math.round(tot.fs/tot.fv*100)}% of the man's speed (a planted foot is near 0)`:'')+(tot.lm?`; legs still for ${Math.round(100*(tot.ls||0)/tot.lm)}% of the time men travel at speed`:'')+(tot.take?`; ${tot.take} catches seen arriving`:''));
Object.keys(R).sort((a,b)=>R[b].length-R[a].length).forEach(k=>{ R[k].sort((a,b)=>b.size-a.size); console.log(`  ${String(R[k].length).padStart(4)}  ${k}  (${(R[k].length/min).toFixed(1)} a minute)`); R[k].slice(0,4).forEach(x=>console.log(`          picture ${x.i}  ${x.who}  ${x.size}  ${x.note}`)) });
fs.writeFileSync(path.join(dir,'found.json'),JSON.stringify({K,min,tot,found:R}));
