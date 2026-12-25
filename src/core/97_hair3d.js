/* ===== HAIR IN STRIPS =====
   Ian, 24 December 2026: faces are "an issue right now compared with the other games I'm seeing". Close up, straight, wavy and curly
   hair and beards are hundreds of thin strips, each rooted in the scalp and combed the way the style is worn, every strip a dozen
   strands that thin out to their tips. Far away the old solid shapes still stand for them. Coily hair is grown in layers (m3Layers). */
const M3HST={m:{},b:{}};
const m3Rnd=s=>{ let a=s>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296 } };
/* a style: at a root (its place, how much it is the top, how much the front), which way it is combed, how long, how far it stands off,
   how it falls, how it curls [metres across, turns], how thick the hair lies, how wide a strip is */
const M3_COMB={
  fade:(p,t,f,r)=>p[2]>0.198?{d:[0.6,0.8*(r()-0.5),0.1],l:0.006+0.009*m3SS(0.2,0.228,p[2])+0.003*r(),up:0.35,v:0.001+0.004*t,w:0.0025}:null,
  short:(p,t,f,r)=>({d:t>0.3?[0.75,0.35*(r()-0.3),-0.15]:[-0.25,0,-1],l:0.008+0.017*t+0.004*r(),up:0.12+0.42*t,v:0.002+0.006*t,w:0.0044}),
  crop:(p,t,f,r)=>({d:t>0.25?[1,0.5*(r()-0.5),-0.12-0.3*f]:[-0.2,0,-1],l:0.01+0.024*t+0.006*r(),up:0.1+0.2*t,v:0.002+0.009*t,w:0.0046}),
  side:(p,t,f,r)=>{ const o=p[1]>-0.036; return t>0.2?{d:o?[0.18-0.5*(1-f),1,-0.05]:[-0.3,-0.7,-0.9],l:o?0.05+0.014*r():0.022,up:o?0.2+0.35*f*m3SS(0.02,-0.03,p[1]):0.1,g:0.35,v:0.003+0.011*t,w:0.0052}:{d:[-0.35,0,-1],l:0.014+0.004*r(),up:0.08,v:0.002,w:0.0044} },
  quiff:(p,t,f,r)=>t>0.2?{d:[-0.75,0.3*(r()-0.5)+0.25,0.25+0.5*f],l:0.022+0.03*f+0.008*r(),up:0.3+0.55*f,g:0.25,v:0.004+0.008*t,w:0.005}:{d:[-0.3,0,-1],l:0.009+0.003*r(),up:0.1,v:0.0015,w:0.0042},
  pomp:(p,t,f,r)=>t>0.2?{d:[-1,0.12*(r()-0.5),0.18+0.3*f],l:0.045+0.026*f,up:0.2+0.55*f,g:0.2,v:0.005+0.014*t,w:0.0056}:{d:[-0.6,0,-0.9],l:0.012+0.003*r(),up:0.06,v:0.0015,w:0.0044},
  slick:(p,t,f,r)=>({d:[-1,0.1*(r()-0.5),t>0.4?0.02:-0.5],l:0.034+0.026*t,up:0.03+0.12*f*t,g:0.1,v:0.002+0.005*t,w:0.0054}),
  spiky:(p,t,f,r)=>t>0.2?{d:[0.5*(r()-0.35),0.9*(r()-0.5),0.6],l:0.02+0.012*r(),up:0.72,v:0.003,w:0.004}:{d:[-0.3,0,-1],l:0.009,up:0.15,v:0.0015,w:0.0042},
  mop:(p,t,f,r)=>{ const a=Math.atan2(p[1],p[0]+0.04); return {d:[Math.cos(a),Math.sin(a)*0.9,-0.45],l:0.034+0.034*t+0.012*r(),up:0.22,g:0.8,k:[0.0022,1.2],v:0.004+0.013*t,w:0.0056} },
  wavy:(p,t,f,r)=>({d:[-0.28-0.3*f,p[1]>=0.004?0.8:-0.8,-0.5],l:0.13+0.035*r(),up:0.16,g:1.6,k:[0.0065,2.4],v:0.004+0.012*t,w:0.0072}),
  long:(p,t,f,r)=>({d:[-0.3-0.25*f,p[1]>=0.004?0.8:-0.8,-0.6],l:0.17+0.03*r(),up:0.1,g:1.9,k:[0.002,1.2],v:0.003+0.009*t,w:0.0076}),
  mullet:(p,t,f,r)=>{ const bk=m3SS(-0.02,-0.08,p[0]); return {d:t>0.3?[0.1-0.9*(1-f),0.5*(r()-0.5),-0.1]:[-0.7*(1-bk),0,-1],l:0.016+0.02*t+0.075*bk*(1-0.6*t),up:0.12+0.2*t,g:0.9,k:[0.003,1.4],v:0.003+0.008*t,w:0.0054} },
  hawk:(p,t,f,r)=>Math.abs(p[1])<0.026&&p[2]>0.17?{d:[-0.35,-p[1]*12,0.9],l:0.026+0.012*r(),up:0.85,v:0.002,w:0.0046}:{d:[-0.3,0,-1],l:0.0045,up:0.12,v:0.001,w:0.004},
  horseshoe:(p,t,f,r)=>p[2]<0.205-0.02*f?{d:[-0.45,0,-1],l:0.013+0.004*r(),up:0.12,v:0.002,w:0.0044}:null,
  curly:(p,t,f,r)=>({d:[r()-0.4,r()-0.5,0.3*(r()-0.4)],l:0.03+0.018*t+0.012*r(),up:0.55,g:0.3,k:[0.0052,2.3],v:0.003+0.008*t,w:0.0036}),
  curltop:(p,t,f,r)=>t>0.25?{d:[0.5+0.7*(r()-0.5),1.2*(r()-0.5),0.2],l:0.034+0.014*r(),up:0.55,g:0.3,k:[0.005,2.4],v:0.004+0.008*t,w:0.0036}:{d:[-0.2,0,-1],l:0.005,up:0.15,v:0.001,w:0.0038} };
const M3_BCOMB={ beard:(p,r)=>({d:[0.25,p[1]*4,-1],l:0.006+0.007*m3SS(0.095,0.05,p[2])+0.003*r(),up:0.3+0.1*r(),v:0.0014,w:0.0019}),
  bigbeard:(p,r)=>({d:[0.3,p[1]*3,-1],l:0.014+0.024*m3SS(0.105,0.05,p[2])*m3SS(1.5,0.55,m3Th(p))+0.007*r(),up:0.3,g:0.7,k:[0.0016,1.5],v:0.003,w:0.0025}),
  tash:(p,r)=>({d:[0.15,Math.sign(p[1]||1)*(0.35+12*Math.abs(p[1])),-0.95],l:0.006+0.0025*r(),up:0.28,g:0.2,v:0.0012,w:0.0018}) };
const m3Lip=(q,z0,h)=>Math.pow(Math.abs(q[1])/0.0262,2)+Math.pow((q[2]-z0)/h,2);
function m3Strips(k){ if(M3HST.m[k])return M3HST.m[k]; const bd=!!M3_BCOMB[k], F=bd?M3_BCOMB[k]:M3_COMB[k], r=m3Rnd(strHash("hair|"+k)), c=M3_C, V=[], X=[], RT=[], I=[], K=bd?(k==="bigbeard"?4:2):/^(wavy|long)$/.test(k)?8:/curl|mullet|mop|side|pomp/.test(k)?6:4, N=bd?(k==="bigbeard"?17000:k==="tash"?46000:36000):/^(wavy|long)$/.test(k)?2600:k==="curly"||k==="curltop"?4600:k==="fade"?15000:4300; let id=0;
  const at=d=>{ const R=m3HeadR(d[0],d[1],d[2]); return [c[0]+d[0]*R,c[1]+d[1]*R,c[2]+d[2]*R] };
  for(let i=0;i<N;i++){ const z=1-2*(i+0.5)/N, a=i*2.399963+0.9*(r()-0.5), s=Math.sqrt(1-z*z), d0=m3Norm([Math.cos(a)*s+(r()-0.5)*0.03,Math.sin(a)*s+(r()-0.5)*0.03,z]), p0=at(d0), th=m3Th(p0); let q, mg=0, rc=0;
    if(bd){ if(p0[0]<-0.03||th>1.4||p0[2]>0.13)continue; if(k==="tash"){ if(p0[2]<0.1||p0[2]>0.1185-0.35*Math.max(0,Math.abs(p0[1])-0.008)||Math.abs(p0[1])>0.029||p0[0]<0.06)continue } else { const b=m3Pw(M3_BL,th)-p0[2]; if(b<0.001+0.006*r()||p0[2]<0.035||m3Lip(p0,0.0972,0.0082)<1.12)continue } q=F(p0,r) }
    else { mg=p0[2]-m3Pw(M3_HL,th); if(mg<0.0005||th>1.25&&th<1.95&&p0[2]<0.185&&Math.abs(p0[1])>0.07)continue; rc=0.034*Math.exp(-Math.pow((th-0.6)/0.3,2))+0.013*Math.exp(-Math.pow(th/0.4,2)); q=F(p0,m3SS(0.2,0.238,p0[2]),m3SS(-0.03,0.075,p0[0]),r) }
    if(!q)continue; if(!bd&&!/^(wavy|long)$/.test(k)&&th>0.8&&th<1.6&&p0[2]<0.186){ /* in front of the ear it is kept short and lies flat */ q.l=Math.min(q.l,0.009); q.d=[-0.15,0,-1]; q.up=0.05; q.g=0; q.k=null; q.v=Math.min(q.v,0.0012); q.w=Math.min(q.w,0.004) } const L=q.l*(0.82+0.36*r())*(bd?1:0.45+0.55*m3SS(0,0.014,mg)), h=q.v*r(), ph=r()*6.283, cd=id++%64, b0=V.length/6; let p=m3Add(p0,m3Mul(d0,-0.0008)), n=d0, dir=m3Norm(m3Add(q.d,[0.14*(r()-0.5),0.14*(r()-0.5),0.14*(r()-0.5)])), T=dir;
    for(let j=0;j<=K;j++){ const t=j/K; if(j){ const up=q.up*(1-0.75*t), tn=m3Norm(m3Sub(dir,m3Mul(n,m3Dot(dir,n)))); const fl=/^(wavy|long)$/.test(k)?m3SS(0.22,0.6,t):0; /* long hair hangs: past the ear it falls straight down and turns in a little at the ends, it does not stand out like a broom */ T=m3Norm(m3Add(m3Add(m3Mul(tn,(1-up)*(1-0.93*fl)),m3Mul(n,up*(1-fl)-0.1*fl*t)),[0,0,-(q.g||0)*t*0.8])); p=m3Add(p,m3Mul(T,L/K)); let e=m3Sub(p,c), R=Math.hypot(e[0],e[1],e[2]); n=m3Mul(e,1/R); if(p[2]>0.05||bd){ const m=m3HeadR(n[0],n[1],n[2])+0.0012+h*Math.min(1,t*2.2); if(R<m)p=m3Add(c,m3Mul(n,m)) } }
      let sd=m3Norm(m3Cross(T,n)), P=p; if(q.k){ const w=ph+t*q.k[1]*6.283, A=q.k[0]*m3SS(0,0.25,t); P=m3Add(m3Add(p,m3Mul(sd,Math.cos(w)*A)),m3Mul(n,(Math.sin(w)+0.6)*A)) }
      const wd=q.w*0.5*(1-0.45*t)*(0.8+0.4*(cd%7)/6); for(let e=-1;e<=1;e+=2){ const Q=m3Add(P,m3Mul(sd,e*wd)), nn=m3Norm(m3Add(m3Add(n,m3Mul(sd,e*0.45)),m3Mul(T,0.12))); V.push(Q[0],Q[1],Q[2],nn[0],nn[1],nn[2]); X.push(cd*4+(e+1)/2,t,mg,rc); RT.push(p0[0],p0[1],p0[2]) } if(j<K){ const o=b0+j*2; I.push(o,o+1,o+2,o+1,o+3,o+2) } } if(V.length/6>64000)break }
  return M3HST.m[k]={V:new Float32Array(V),X:new Float32Array(X),R:new Float32Array(RT),I:new Uint16Array(I),c:V.length/6} }
/* close up, and with a graphics chip that keeps up: strips for these */
const m3StripOn=k=>M3.hairUp&&!M3.oldH&&!M3.soft&&(M3.q||0)<2&&!!(M3_COMB[k]||M3_BCOMB[k]);
function m3StripVao(k,ib){ const g=M3.gl; if(M3HST.gl!==g){ M3HST.gl=g; M3HST.b={} } let e=M3HST.b[k]; if(e)return e; const D=m3Strips(k), v=g.createVertexArray(), bf=(l,s,A)=>{ const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,A,g.STATIC_DRAW); return b }; g.bindVertexArray(v); bf(0,3,D.V); [0,1].forEach(i=>{ g.enableVertexAttribArray(i); g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12) }); bf(14,4,D.X); g.enableVertexAttribArray(14); g.vertexAttribPointer(14,4,g.FLOAT,false,0,0);
  const x=g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,x); g.bufferData(g.ELEMENT_ARRAY_BUFFER,D.I,g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER,ib); for(let i=0;i<12;i++){ g.enableVertexAttribArray(2+i); g.vertexAttribPointer(2+i,4,g.FLOAT,false,192,i*16); g.vertexAttribDivisor(2+i,1) } g.bindVertexArray(null); return M3HST.b[k]={v,n:D.I.length} }
/* a beard in strips on a man's own face: each strip goes where the skin under its root went */
function m3StripBeard(k,DL){ const D=m3Strips(k), B=m3HeadBase(); if(!D.N){ const N=new Uint16Array(D.c); let l=-1; for(let i=0;i<D.c;i++){ if(i&&D.R[i*3]===D.R[i*3-3]&&D.R[i*3+1]===D.R[i*3-2]){ N[i]=l; continue } let bd=9; for(let q=0;q<B.n;q++){ const x=B.P[q*3]-D.R[i*3], y=B.P[q*3+1]-D.R[i*3+1], z=B.P[q*3+2]-D.R[i*3+2], s=x*x+y*y+z*z; if(s<bd){ bd=s; l=q } } N[i]=l } D.N=N }
  const V=new Float32Array(D.c*12); for(let i=0;i<D.c;i++){ const o=i*12, q=D.N[i]*3; for(let c=0;c<3;c++){ V[o+c]=D.V[i*6+c]+DL[q+c]; V[o+3+c]=D.V[i*6+3+c]; V[o+8+c]=D.R[i*3+c] } V[o+6]=D.X[i*4]; V[o+7]=D.X[i*4+1]; V[o+11]=1 } return {V,I:D.I} }
