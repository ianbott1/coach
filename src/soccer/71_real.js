/* 25 December 2026: where the men are in the 3D and full match, from real ones. A man's place used to be a formula of where the ball is, with a drift of his own: no defender ever looked at the man he had to mark,
   and against twenty real matches (tools/measure/sc-real.py) 27 of 35 measures were outside anything they showed. Now: the shape is fitted to those matches (SCRD.C: the ball as it has been and will be for a few
   seconds, and who has it), and each man's move about his place is a real man's, some seconds at a time and all twenty of them from the same moment (SCRD.R), so an attacker's run has its marker with it. The
   passage is picked for the ball's way over the next seconds. Then the play's own needs: the man who will have the ball is on his way to it in good time, and the man marking him goes too.
   One stretch at a time, five places a second, the same however it is reached. Drawing only: no result reads it. Frame: metres from the centre spot; the home side attacks +x, the away side is turned round. */
const SCR={dt:0.2,win:9,top:100,jw:4,look:14,tw:1,role:0.45,sg:5,w0:0.1,sl:1.7,vj:1.6,vc:1,bw:0.2,far:45,cut:8,ks:4,kk:4,cap:6.4,deep:3.5,back:8,sm:2.7,dl:5,vd:2.6,md:1,wd:3,la:0.6,lb:0.6};
function scrUn(){ if(SCR.C)return SCR; const un=s=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i); return u };
  SCR.C=new Float32Array(un(SCRD.C).buffer); SCR.B=new Int8Array(un(SCRD.B).buffer); SCR.H=un(SCRD.H); const r=new Int8Array(un(SCRD.R).buffer), z=new Int16Array(un(SCRD.Z).buffer), K=SCRD.k, R=SCR.R=new Float32Array(SCRD.n*K*44);
  for(let p=0;p<SCRD.n;p++)for(let c=0;c<44;c++){ let v=z[p*44+c]; R[p*K*44+c]=v*SCRD.q; for(let k=1;k<K;k++){ v+=r[(p*(K-1)+k-1)*44+c]; R[(p*K+k)*44+c]=v*SCRD.q } } return SCR }
/* 26 December 2026: nobody is asked to run faster than he can. Where one passage gives way to the next a man was sent across the pitch at up to 12 metres a second; now he sets off sooner and gets there later.
   Held to his own top speed once from the start and once from the end, and the middle of the two: neither goes over it, so nor does that */
function scrPace(P,n,ST){ const dt=SCR.dt, F=new Float64Array(n*2), B=new Float64Array(n*2); for(let s=0;s<2;s++)for(let k=1;k<11;k++){ const c=(ST[s].cap?ST[s].cap(k):SCR.cap)*dt, A=P[s], o=k*2; let over=0; for(let i=1;i<n&&!over;i++)if(Math.hypot(A[i*22+o]-A[i*22-22+o],A[i*22+o+1]-A[i*22-21+o])>c)over=1; if(!over)continue;
  const lim=(D,i,j)=>{ const x=A[i*22+o]-D[j*2], y=A[i*22+o+1]-D[j*2+1], m=Math.hypot(x,y), w=m>c?c/m:1; D[i*2]=D[j*2]+x*w; D[i*2+1]=D[j*2+1]+y*w };
  F[0]=A[o]; F[1]=A[o+1]; for(let i=1;i<n;i++)lim(F,i,i-1); B[n*2-2]=A[(n-1)*22+o]; B[n*2-1]=A[(n-1)*22+o+1]; for(let i=n-2;i>=0;i--)lim(B,i,i+1); for(let i=0;i<n;i++){ A[i*22+o]=(F[i*2]+B[i*2])/2; A[i*22+o+1]=(F[i*2+1]+B[i*2+1])/2 } } }
const SCR_MIR=[0,4,3,2,1,8,7,6,5,10,9];
function scrGauss(a,sg){ const n=a.length, r=Math.ceil(sg*2.6), w=[]; let t=0; for(let i=-r;i<=r;i++){ const v=Math.exp(-i*i/(2*sg*sg)); w.push(v); t+=v } const o=new Float64Array(n);
  for(let i=0;i<n;i++){ let s=0; for(let j=-r;j<=r;j++)s+=w[j+r]*a[Math.max(0,Math.min(n-1,i+j))]; o[i]=s/t } return o }
/* the fitted place of the eleven of one side: g is 1 for home, -1 for away; H how much it has the ball */
function scrShape(X,Y,b4x,b4y,vx,vy,b9x,b9y,H,out){ const C=SCR.C, N=SCRD.nf, x=X/52.5, y=Y/34, f=[1,x,x*x,x*x*x,y,x*y,y*y,x*y*y,y*y*y,x*x*y,b4x/52.5,b4y/34,vx/10,vy/10,b9x/52.5,b9y/34];
  for(let s=0;s<11;s++){ let px=0, py=0; for(let a=0;a<N;a++){ const u=f[a]*H, v=f[a]*(1-H), i=(a*11+s)*2, j=((a+N)*11+s)*2; px+=u*C[i]+v*C[j]; py+=u*C[i+1]+v*C[j+1] } out[s*2]=px; out[s*2+1]=py } return out }
/* sec: how long the stretch is; ballAt(t): [x m, y m, home has it 1/0, the slot on the ball or -1, dead 1/0]; sty(side): {up, wide, tD, tM, tA} */
function scrTrack(sec,ballAt,sty,warp,from){ scrUn(); const dt=SCR.dt, n=Math.ceil(sec/dt)+1, bx=new Float64Array(n), by=new Float64Array(n), hh=new Float64Array(n), on=new Int8Array(n), dead=new Uint8Array(n);
  const fill=ballAt=>{ for(let i=0;i<n;i++){ const b=ballAt(Math.min(sec,i*dt)); bx[i]=Math.max(-52.5,Math.min(52.5,b[0])); by[i]=Math.max(-34,Math.min(34,b[1])); hh[i]=b[2]; on[i]=b[3]; dead[i]=b[4] } }; fill(ballAt);
  const S=1/dt, sx=scrGauss(bx,1.6*S), sy=scrGauss(by,1.6*S), qx=scrGauss(bx,4*S), qy=scrGauss(by,4*S), nx=scrGauss(bx,9*S), ny=scrGauss(by,9*S), ux=scrGauss(bx,1.6*S), uy=scrGauss(by,1.6*S), sh=scrGauss(hh,2.2*S);
  const P=[new Float64Array(n*22),new Float64Array(n*22)], tmp=new Float64Array(22), ST=[sty(0),sty(1)];
  for(let i=0;i<n;i++){ const a=Math.max(0,i-1), c=Math.min(n-1,i+1), vx=(ux[c]-ux[a])/((c-a)*dt), vy=(uy[c]-uy[a])/((c-a)*dt);
    for(let s=0;s<2;s++){ const g=s?-1:1, H=s?1-sh[i]:sh[i]; scrShape(sx[i]*g,sy[i]*g,qx[i]*g,qy[i]*g,vx*g,vy*g,nx[i]*g,ny[i]*g,H,tmp);
      /* how the side plays it: up or back, wide or narrow, and tired legs (as the shape always had them) */
      const z=ST[s], my=(tmp[5]+tmp[7]+tmp[13]+tmp[15])/4; for(let k=1;k<11;k++){ const u=k<5?0:k<9?1:2; tmp[k*2]+=z.up*105+(u===0?-4*z.tD:u===1?1.5*z.tD-2*z.tM:-3.5*z.tA)+(u===2?z.dir:0); tmp[k*2+1]=my+(tmp[k*2+1]-my)*z.wide }
      tmp[0]=Math.max(-50.5,Math.min(-32.5,tmp[0])); for(let k=0;k<22;k++)P[s][i*22+k]=tmp[k]*g } }
  scrMoves(P,n,bx,by,hh,on,ST,from);
  /* the side without it drops off as the ball nears its goal, all ten of them together (five matches of ours had the back line 19.6 m out there, real ones 14.4 to 18.1), and does not stand past halfway when it is at the other end (56.5; real 47.4 to 53) */
  const sl=scrGauss(hh,SCR.dl*S), xl=scrGauss(bx,3*S); for(let s=0;s<2;s++){ const g=s?-1:1; for(let i=0;i<n;i++){ const u=Math.max(0,Math.min(1,(-xl[i]*g-10)/14)), u2=Math.max(0,Math.min(1,(xl[i]*g-14)/14)), w=(s?sl[i]:1-sl[i])*(u*u*(3-2*u)*SCR.deep+u2*u2*(3-2*u2)*SCR.back); if(w>0)for(let k=1;k<11;k++){ const c=i*22+k*2, x=P[s][c]*g; P[s][c]=Math.min(x,Math.max(-50,x-w))*g; const y=P[1-s][c]*g; if(SCR.lb)P[1-s][c]=Math.min(y,Math.max(-51,y-w*SCR.lb))*g } } } /* a pass goes to where the man is, not the man to where the pass went: see spWarp */ if(warp){ const at=(s,k,t)=>{ const f=Math.max(0,Math.min(n-1.001,t/dt)), i=Math.floor(f), e=f-i; return [0,1].map(z=>P[s][i*22+k*2+z]*(1-e)+P[s][i*22+22+k*2+z]*e) }; fill(warp(at)) } scrBall(P,n,bx,by,hh,on,dead); scrApart(P,n);
  for(let s=0;s<2;s++)for(let k=0;k<22;k++){ const a=new Float64Array(n); for(let i=0;i<n;i++)a[i]=P[s][i*22+k]; const o=scrGauss(a,SCR.sm); for(let i=0;i<n;i++)P[s][i*22+k]=o[i] }
  scrPace(P,n,ST);
  return {n,dt,P} }
/* the real moves: passage after passage, each picked for the next seconds of the ball and for how near its men already are to where ours have got to */
function scrMoves(P,n,bx,by,hh,on,ST,from){ const K=SCRD.k, N=SCRD.n, d2=SCRD.dt, dt=SCR.dt, B=SCR.B, Hs=SCR.H, R=SCR.R, r2=d2/dt, used={};
  /* passage m at sample k (whole or part), a smooth line through its samples: 40 numbers, the side on the ball at its start first, then the middle of each side as the fit has it for their ball */
  let rm=-1, rk=-1; const res=(m,k,out)=>{ if(m===rm&&k===rk)return out; rm=m; rk=k; const mi=m>=N, p=mi?m-N:m, k1=Math.max(0,Math.min(K-2,Math.floor(k))), e=Math.max(0,Math.min(1,k-k1)), o=p*K*44, a=o+Math.max(0,k1-1)*44, b=o+k1*44, c=b+44, d=o+Math.min(K-1,k1+2)*44, e2=e*e, e3=e2*e, wa=(-e+2*e2-e3)/2, wb=(2-5*e2+3*e3)/2, wc=(e+4*e2-3*e3)/2, wd=(e3-e2)/2;
    for(let q=0;q<22;q++){ const j=q%10, u=(q<20&&mi?q-j+SCR_MIR[j+1]-1:q)*2; out[q*2]=wa*R[a+u]+wb*R[b+u]+wc*R[c+u]+wd*R[d+u]; out[q*2+1]=(wa*R[a+u+1]+wb*R[b+u+1]+wc*R[c+u+1]+wd*R[d+u+1])*(mi?-1:1) } return out };
  const A=new Float64Array(44), Z=new Float64Array(40), off=new Float64Array(40), S0=[P[0].slice(),P[1].slice()]; let i=0, prev=from||null; /* from: where the twenty were when the stretch before ended (26 December 2026: each stretch began where the ball said, twelve metres from where the last had left a man, and all of them ran for it) */ const pv=new Float64Array(40);
  /* the middle of each side for our ball, and what the side's way of playing asks of each man beside it */
  const MD=[0,1].map(S2=>{ const o=new Float64Array(n*2); for(let t=0;t<n;t++){ let x=0, y=0; for(let k=1;k<11;k++){ x+=S0[S2][t*22+k*2]; y+=S0[S2][t*22+k*2+1] } o[t*2]=x/10-ST[S2].up*105*(S2?-1:1); o[t*2+1]=y/10 } return o });   /* (without what the side's own way of playing adds: that moves the one side, below, and not the twenty) */
  /* where the ten of side S2 are at t if the passage's men are ours: its side s of the two, k samples in. All twenty slide together, by as much as the fit says our ball asks and theirs did not: a slide each and the pairs came apart */
  const slide=(s0,m,k,t)=>{ res(m,k,A); const f=s0?-1:1; return [(MD[s0][t*2]-A[40]*f+MD[1-s0][t*2]+A[42]*f)/2,(MD[s0][t*2+1]-A[41]*f+MD[1-s0][t*2+1]+A[43]*f)/2] };
  /* a side that plays higher or deeper takes the other with it, most of the way: the plan moved one side alone, by up to eight metres, and every man of it off the man he marked (26 December 2026: marker with his man 0.35; without the plan 0.45; real matches 0.46) */
  const where=(S2,s,m,k,t,out,sl)=>{ res(m,k,A); const f=S2?-1:1, wd=ST[S2].wide+SCR.la*(ST[1-S2].wide-1), my=A[41+s*2]*f; for(let j=0;j<10;j++){ const o=(s*10+j)*2; out[j*2]=A[o]*f+sl[0]+(ST[S2].up*105+(j>7?ST[S2].dir:0)-SCR.la*ST[1-S2].up*105)*f; out[j*2+1]=my+(A[o+1]*f-my)*wd+sl[1] } return out };
  /* the touches to come: [when, whose, which side]. Whoever will be on the ball takes the place of the man who was near it then */
  const tc=[]; for(let t=0;t<n;t++)if(on[t]>0&&(!t||on[t-1]!==on[t]||hh[t-1]!==hh[t])){ let e=t; while(e+1<n&&on[e+1]===on[t]&&hh[e+1]===hh[t])e++; tc.push([t,on[t]-1,hh[t]>0.5?0:1,e]) }
  const W1=new Float64Array(20), need=(i,s0,m,k0,CT)=>{ CT.fill(0); const lim=i+Math.min(SCR.look/dt,(K-1-k0)*r2); for(let z=0;z<tc.length;z++){ const q=tc[z]; if(q[3]<i)continue; if(q[0]>lim)break; for(const t of (q[3]-q[0]>4?[Math.max(i,q[0]),q[3]]:[Math.max(i,q[0])])){ if(t>lim)continue; const S2=q[2], k=k0+(t-i)/r2, sl=slide(s0,m,k,t), w=SCR.tw/(1+(t-i)*dt/8)/(q[3]-q[0]>4?2:1); where(S2,S2===s0?0:1,m,k,t,W1,sl); for(let b=0;b<10;b++){ const dx=W1[b*2]-bx[t], dy=W1[b*2+1]-by[t]; CT[S2*100+q[1]*10+b]+=w*Math.min(600,dx*dx+dy*dy) } } } };
  const CT=new Float64Array(200);
  /* who takes whose job: each man the place nearest him, near enough to his own part of the side. [who has it, what it asks of them] */
  const jobs=(S2,W,now,t)=>{ const J=[0,1,2,3,4,5,6,7,8,9], c=[], own=S0[S2]; for(let a=0;a<10;a++)for(let b=0;b<10;b++){ const dx=W[b*2]-now[S2*20+a*2], dy=W[b*2+1]-now[S2*20+a*2+1], rx=own[t*22+2+a*2]-own[t*22+2+b*2], ry=own[t*22+3+a*2]-own[t*22+3+b*2]; c.push(Math.min(500,dx*dx+dy*dy)+SCR.role*(rx*rx+ry*ry)+CT[S2*100+a*10+b]) }
    for(let go=1,z=0;go&&z<8;z++){ go=0; for(let a=0;a<9;a++)for(let b=a+1;b<10;b++)if(c[a*10+J[b]]+c[b*10+J[a]]<c[a*10+J[a]]+c[b*10+J[b]]-0.01){ const q=J[a]; J[a]=J[b]; J[b]=q; go=1 } } let t2=0; for(let a=0;a<10;a++)t2+=c[a*10+J[a]]; return [J,t2] };
  /* where the twenty should have been against where they are, as one shift and one stretch of all of them along and across: [shift, stretch, about] for each; returns what it leaves, metres squared a man */
  const at=(o,v,T,t)=>{ if(t>=T)return 0; const u=t/T, u2=u*u, u3=u2*u; return o*(1-10*u3+15*u3*u-6*u3*u2)+v*t*(1-6*u2+8*u3-3*u3*u) };
  const VV=new Float64Array(40), AF=new Float64Array(6), aff=(V,Z,o)=>{ let e=0; for(let z=0;z<2;z++){ let mv=0, md=0, sv=0, sd=0; for(let a=0;a<20;a++){ mv+=V[a*2+z]/20; md+=(Z[a*2+z]-V[a*2+z])/20 } for(let a=0;a<20;a++){ const u=V[a*2+z]-mv; sv+=u*u; sd+=u*(Z[a*2+z]-V[a*2+z]) } const b=Math.max(-0.45,Math.min(0.6,sd/(sv+1))); for(let a=0;a<20;a++){ const d=Z[a*2+z]-V[a*2+z]-md-b*(V[a*2+z]-mv); e+=d*d } o[z*3]=md; o[z*3+1]=b; o[z*3+2]=mv } return e/20 };
  const W0=new Float64Array(20), WA=new Float64Array(20), OA=new Float64Array(20);
  /* the places of the side without the ball, W, moved as far as the men they mark are from theirs: WA the attackers' places, OA how far each of them really is from his (26 December 2026) */
  const shift=W=>{ for(let a=0;a<10;a++){ let w=SCR.w0, x=0, y=0; for(let b=0;b<10;b++){ const dx=W[a*2]-WA[b*2], dy=W[a*2+1]-WA[b*2+1], q=Math.exp(-(dx*dx+dy*dy)/(2*SCR.sg*SCR.sg)); w+=q; x+=q*OA[b*2]; y+=q*OA[b*2+1] } W1[a*2]=W[a*2]+x/w; W1[a*2+1]=W[a*2+1]+y/w } return W1 };
  const WW=Array.from({length:K},(_,q)=>1/(1+q/16)), tt9=new Int32Array(K), X9=new Float64Array(K), Y9=new Float64Array(K), H9=new Uint8Array(K);
  while(i<n){ const s0=hh[i]>0.5?0:1, g=s0?-1:1; let best=[], bc=1e9, lim=1e9;
    for(let q=0;q<K;q++){ const t=tt9[q]=i+Math.round(q*r2); if(t<n){ X9[q]=bx[t]*g; Y9[q]=by[t]*g; H9[q]=(hh[t]>0.5?0:1)===s0?1:0 } }
    for(let m=0;m<N*2;m++){ const mi=m>=N, p=mi?m-N:m; for(let k0=0;k0<=K-17;k0+=SCR.ks){ let c=0, w=0, mx=0; for(let k=k0;k<K;k+=SCR.kk){ if(tt9[k-k0]>=n)break; w+=WW[k-k0] } const pen=used[p]!=null?1.6*Math.exp(-(i-used[p])*dt/70):0; mx=(Math.min(lim,bc+SCR.win)-pen)*w+1e-6;
        for(let k=k0;k<K;k+=SCR.kk){ const q=k-k0; if(tt9[q]>=n)break; const o=(p*K+k)*2, dx=(B[o]/2-X9[q])/9, dy=(B[o+1]/2*(mi?-1:1)-Y9[q])/9; c+=WW[q]*(Math.min(6,dx*dx+dy*dy)+(Hs[p*K+k]!==H9[q]?2.6:0)); if(c>mx)break } if(c>mx)continue; if(w<2.4/SCR.kk)continue; c=c/w+pen; if(c<bc+SCR.win){ best.push([c,m,k0]); if(c<bc)bc=c; if(best.length>=SCR.top*2){ best.sort((a,b)=>a[0]-b[0]); best.length=SCR.top; lim=best[SCR.top-1][0] } } } }
    best=best.filter(b=>b[0]<bc+SCR.win).sort((a,b)=>a[0]-b[0]).slice(0,SCR.top);
    /* of those that fit the ball, the one that asks least of the men where they are */
    let pk=best[0]||[0,0,0], jb=null; if(prev){ let lo=1e9; for(const b of best){ if(b[0]*SCR.bw>=lo)break; const q=[null,null], sl=slide(s0,b[1],b[2],i); let tt=0, dq=0; need(i,s0,b[1],b[2],CT); for(let s=0;s<2;s++){ const S2=s?1-s0:s0; where(S2,s,b[1],b[2],i,W0,sl); const r=jobs(S2,s&&SCR.md?shift(W0):W0,prev,i); q[S2]=r[0];
        if(!s)for(let a=0;a<10;a++)for(let z=0;z<2;z++){ WA[r[0][a]*2+z]=W0[r[0][a]*2+z]; OA[r[0][a]*2+z]=prev[S2*20+a*2+z]-W0[r[0][a]*2+z] } else if(SCR.md)for(let a=0;a<10;a++)for(let z=0;z<2;z++){ const e=prev[S2*20+a*2+z]-W1[r[0][a]*2+z]; dq+=e*e } for(let a=0;a<10;a++){ tt+=CT[S2*100+a*10+r[0][a]]; } for(let a=0;a<10;a++)for(let z=0;z<2;z++)VV[S2*20+a*2+z]=W0[r[0][a]*2+z] } const c=b[0]*SCR.bw+(aff(VV,prev,AF)+tt/20+dq/10*SCR.wd)/SCR.jw; if(c<lo){ lo=c; pk=b; jb=q } } }
    const m=pk[1], k0=pk[2], jo=jb||[[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9]]; used[m%N]=i; /* the passage stays while it fits: until its end, or till the ball goes another way */
    let len=Math.floor((K-1-k0)*r2); for(let k=k0+8,bad=0;k<K;k+=2){ const t=i+Math.round((k-k0)*r2); if(t>=n)break; const mi=m>=N, p=mi?m-N:m, o=(p*K+k)*2, X=B[o]/2-bx[t]*g, Y=B[o+1]/2*(mi?-1:1)-by[t]*g; const hw=(hh[t]>0.5?0:1)===s0?1:0; bad=Math.hypot(X,Y)>SCR.far||Hs[p*K+k]!==hw?bad+1:0; if(bad>=SCR.cut){ len=Math.floor((k-k0)*r2); break } }
    /* he goes on from where he is and at the speed he has: the passage gives the movement, and what it leaves him out of place by he makes up in his own time, the further the longer */
    const end=Math.min(n,i+len+1), sx=new Float64Array(end-i), sy=new Float64Array(end-i); for(let t=i;t<end;t++){ const q=slide(s0,m,k0+(t-i)/r2,t); sx[t-i]=q[0]; sy[t-i]=q[1] } const gx=scrGauss(sx,SCR.sl/dt), gy=scrGauss(sy,SCR.sl/dt);
    const V=new Float64Array(40), V1=new Float64Array(40); let put=(t,V)=>{ const u=Math.min(t,end-1), sl=[gx[u-i],gy[u-i]]; for(let s=0;s<2;s++){ const S2=s?1-s0:s0; where(S2,s,m,k0+(t-i)/r2,u,W0,sl); for(let a=0;a<10;a++){ V[S2*20+a*2]=W0[jo[S2][a]*2]; V[S2*20+a*2+1]=W0[jo[S2][a]*2+1] } } };
    /* the shared part first: it goes off all twenty together, so whoever stands by whom still does */
    AF.fill(0); if(prev){ put(i,V); aff(V,prev,AF) } const af=AF.slice(), TC=Math.max(4,Math.min(14,1.875*Math.max(Math.hypot(af[0],af[3]),Math.abs(af[1])*18,Math.abs(af[4])*16)/SCR.vc)), put0=put; put=(t,V)=>{ put0(t,V); const e=at(1,0,TC,(t-i)*dt); if(e>0)for(let a=0;a<20;a++)for(let z=0;z<2;z++)V[a*2+z]+=e*(af[z*3]+af[z*3+1]*(V[a*2+z]-af[z*3+2])) };
    put(i,V); put(i+1,V1); const vo=new Float64Array(40);
    const o1=(1-s0)*20, o0=s0*20, T=new Float64Array(20), of=new Float64Array(20), pull=()=>{ for(let a=0;a<10;a++){ let w=SCR.w0, x=0, y=0; for(let b=0;b<10;b++){ const dx=V[o1+a*2]-V[o0+b*2], dy=V[o1+a*2+1]-V[o0+b*2+1], q=Math.exp(-(dx*dx+dy*dy)/(2*SCR.sg*SCR.sg)); w+=q; x+=q*of[b*2]; y+=q*of[b*2+1] } T[a*2]=x/w; T[a*2+1]=y/w } };
    for(let c=0;c<40;c++){ off[c]=prev?prev[c]-V[c]:0; vo[c]=prev&&pv?pv[c]-(V1[c]-V[c])/dt:0 }
    /* the side without the ball: a man is out of place by as much as the men he marks are, so the two of them keep the distance the real pair had; what is left of his own wears off by itself */
    of.set(off.subarray(o0,o0+20)); pull(); for(let c=0;c<20;c++)off[o1+c]-=T[c];
    /* he makes it up when he has little else to do: at a walk he drifts over, flat out he only runs where the run goes. The speed he brought with him dies away in a second */
    const oo=Float64Array.from(off), gv=vo.slice(), VL=new Float64Array(40);
    for(let t=i;t<end;t++){ put(t,V); if(t>i){ const kv=Math.exp(-dt/0.5); for(let a=0;a<20;a++){ const c=a*2, v=Math.hypot(V[c]-VL[c],V[c+1]-VL[c+1])/dt, x=oo[c]+gv[c]*dt, y=oo[c+1]+gv[c+1]*dt, r=Math.hypot(x,y), go=Math.min(r,Math.min(r/1.5,a*2>=o1&&a*2<o1+20?SCR.vd:SCR.vj)*Math.max(0.1,Math.min(1.25,1.4-v/4))*Math.min(1,(t-i)*dt/1.2)*dt), z=r>1e-6?1-go/r:1; oo[c]=x*z; oo[c+1]=y*z; gv[c]*=kv; gv[c+1]*=kv } } VL.set(V);
      of.set(oo.subarray(o0,o0+20)); pull(); for(let c=0;c<20;c++){ Z[o0+c]=V[o0+c]+of[c]; Z[o1+c]=V[o1+c]+T[c]+oo[o1+c] } if(t>i)for(let c=0;c<40;c++)pv[c]=(Z[c]-P[c>=20?1:0][(t-1)*22+2+c%20])/dt; for(let c=0;c<40;c++)P[c>=20?1:0][t*22+2+c%20]=Z[c] }
    prev=Array.from(Z); if(SCR.log)SCR.log.push([i*dt,m,k0,+pk[0].toFixed(2),+((end-i)*dt).toFixed(1),Math.sqrt(off.reduce((a,v)=>a+v*v,0)/20)]); i=end>i+1&&end<n?end-1:end } }
/* the man on the ball, before and after he has it: he leaves his place in time to be there at a run and goes back at a jog; the man marking him moves with him */
function scrBall(P,n,bx,by,hh,on,dead){ const dt=SCR.dt, add=[new Float64Array(n*22),new Float64Array(n*22)], tch=[]; let i=0;
  while(i<n){ if(on[i]<0){ i++; continue } const s=hh[i]>0.5?0:1, k=on[i]; let j=i; while(j+1<n&&on[j+1]===k&&(hh[j+1]>0.5?0:1)===s)j++; tch.push([s,k,i,j]); i=j+1 }
  const by2={}; tch.forEach(t=>{ (by2[t[0]*11+t[1]]=by2[t[0]*11+t[1]]||[]).push(t) });
  Object.keys(by2).forEach(q=>{ const L=by2[q], s=+q>=11?1:0, k=+q%11, D=new Float64Array(n*2), T=P[s]; const df=t=>[bx[t]-T[t*22+k*2],by[t]-T[t*22+k*2+1]];
    L.forEach((t,z)=>{ for(let u=t[2];u<=t[3];u++){ const d=df(u); D[u*2]=d[0]; D[u*2+1]=d[1] }
      const a=df(t[2]), e=df(t[3]), pz=z?L[z-1]:null, nz=L[z+1]; 
      const ta=Math.max(1.6,Math.hypot(a[0],a[1])*1.5/4.6)/dt, te=Math.max(2.2,Math.hypot(e[0],e[1])*1.5/3.2)/dt;
      for(let u=Math.max(pz?pz[3]+1:0,Math.floor(t[2]-ta));u<t[2];u++){ const w=1-(t[2]-u)/ta, v=w*w*(3-2*w); D[u*2]+=a[0]*v; D[u*2+1]+=a[1]*v }
      for(let u=t[3]+1;u<Math.min(nz?nz[2]:n,t[3]+te);u++){ const w=1-(u-t[3])/te, v=w*w*(3-2*w); D[u*2]+=e[0]*v; D[u*2+1]+=e[1]*v } });
    /* his marker, picked touch by touch: who stands nearest his own place, goal side */
    L.forEach((t,z)=>{ const m=t[2], o=1-s, O=P[o], g=s?-1:1; if(!k)return; let b=-1, bd=1e9; for(let j=1;j<11;j++){ const dx=(O[m*22+j*2]-T[m*22+k*2])*g, dy=O[m*22+j*2+1]-T[m*22+k*2+1], d=Math.hypot(dx,dy)+(dx<0?1.5:0); if(d<bd){ bd=d; b=j } } if(b<0||bd>13)return;
      const lo=z?Math.floor((L[z-1][3]+t[2])/2):0, hi=L[z+1]?Math.floor((L[z+1][2]+t[3])/2):n-1; for(let u=lo;u<=hi;u++){ const near=Math.max(0,Math.min(1,(bx[m]*g+10)/35)), w=0.5+0.3*near; add[o][u*22+b*2]+=D[u*2]*w; add[o][u*22+b*2+1]+=D[u*2+1]*w } });
    for(let u=0;u<n;u++){ add[s][u*22+k*2]+=D[u*2]; add[s][u*22+k*2+1]+=D[u*2+1] } });
  for(let s=0;s<2;s++)for(let u=0;u<n*22;u++)P[s][u]+=add[s][u] }
/* nobody stands on his own man */
function scrApart(P,n){ for(let s=0;s<2;s++)for(let i=0;i<n;i++)for(let a=1;a<10;a++)for(let b=a+1;b<11;b++){ const o=i*22, dx=P[s][o+b*2]-P[s][o+a*2], dy=P[s][o+b*2+1]-P[s][o+a*2+1], d=Math.hypot(dx,dy); if(d<4){ const m=(4-d)*0.35, ux=d>0.1?dx/d:0.6, uy=d>0.1?dy/d:0.8; P[s][o+b*2]+=ux*m; P[s][o+b*2+1]+=uy*m; P[s][o+a*2]-=ux*m; P[s][o+a*2+1]-=uy*m } }
}
/* where a stretch leaves the twenty, as scrMoves has them */
function scrEnd(Q){ const o=[]; for(let s=0;s<2;s++)for(let c=0;c<20;c++)o.push(Q.P[s][(Q.n-1)*22+2+c]); return o }
function scrAt(Q,t){ const f=Math.max(0,Math.min(Q.n-1.001,t/Q.dt)), i=Math.floor(f), e=f-i, a=Math.max(0,i-1), c=i+1, d=Math.min(Q.n-1,i+2); return Q.P.map(p=>{ const o=[]; for(let k=0;k<11;k++){ const v=[0,1].map(z=>{ const p0=p[a*22+k*2+z], p1=p[i*22+k*2+z], p2=p[c*22+k*2+z], p3=p[d*22+k*2+z]; return p1+0.5*e*(p2-p0+e*(2*p0-5*p1+4*p2-p3+e*(3*(p1-p2)+p3-p0))) }); o.push([v[0]/105+0.5,v[1]/68+0.5]) } return o }) }
