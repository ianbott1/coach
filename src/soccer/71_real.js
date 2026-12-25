/* 25 December 2026: where the men are in the 3D and full match, from real ones. A man's place used to be a formula of where the ball is, with a drift of his own: no defender ever looked at the man he had to mark,
   and against twenty real matches (tools/measure/sc-real.py) 27 of 35 measures were outside anything they showed. Now: the shape is fitted to those matches (SCRD.C: the ball as it has been and will be for a few
   seconds, and who has it), and each man's move about his place is a real man's, twelve seconds at a time and all twenty of them from the same moment (SCRD.R), so an attacker's run has its marker with it. The
   passage is picked for the ball's way over the next seconds. Then the play's own needs: the man who will have the ball is on his way to it in good time, and the man marking him goes too.
   One stretch at a time, five places a second, the same however it is reached. Drawing only: no result reads it. Frame: metres from the centre spot; the home side attacks +x, the away side is turned round. */
const SCR={dt:0.2,win:0.9,top:40,jw:9,tau:9,td:2.5,sg:5,w0:0.25};
function scrUn(){ if(SCR.C)return SCR; const un=s=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i); return u };
  SCR.C=new Float32Array(un(SCRD.C).buffer); SCR.B=new Int8Array(un(SCRD.B).buffer); SCR.H=un(SCRD.H); SCR.R=new Int8Array(un(SCRD.R).buffer); SCR.G=new Int8Array(un(SCRD.G).buffer); return SCR }
const SCR_MIR=[0,4,3,2,1,8,7,6,5,10,9];
function scrGauss(a,sg){ const n=a.length, r=Math.ceil(sg*2.6), w=[]; let t=0; for(let i=-r;i<=r;i++){ const v=Math.exp(-i*i/(2*sg*sg)); w.push(v); t+=v } const o=new Float64Array(n);
  for(let i=0;i<n;i++){ let s=0; for(let j=-r;j<=r;j++)s+=w[j+r]*a[Math.max(0,Math.min(n-1,i+j))]; o[i]=s/t } return o }
/* the fitted place of the eleven of one side: g is 1 for home, -1 for away; H how much it has the ball */
function scrShape(X,Y,b4x,b4y,vx,vy,b9x,b9y,H,out){ const C=SCR.C, N=SCRD.nf, x=X/52.5, y=Y/34, f=[1,x,x*x,x*x*x,y,x*y,y*y,x*y*y,y*y*y,x*x*y,b4x/52.5,b4y/34,vx/10,vy/10,b9x/52.5,b9y/34];
  for(let s=0;s<11;s++){ let px=0, py=0; for(let a=0;a<N;a++){ const u=f[a]*H, v=f[a]*(1-H), i=(a*11+s)*2, j=((a+N)*11+s)*2; px+=u*C[i]+v*C[j]; py+=u*C[i+1]+v*C[j+1] } out[s*2]=px; out[s*2+1]=py } return out }
/* sec: how long the stretch is; ballAt(t): [x m, y m, home has it 1/0, the slot on the ball or -1, dead 1/0]; sty(side): {up, wide, tD, tM, tA} */
function scrTrack(sec,ballAt,sty,seed){ scrUn(); const dt=SCR.dt, n=Math.ceil(sec/dt)+1, bx=new Float64Array(n), by=new Float64Array(n), hh=new Float64Array(n), on=new Int8Array(n), dead=new Uint8Array(n);
  for(let i=0;i<n;i++){ const b=ballAt(Math.min(sec,i*dt)); bx[i]=Math.max(-52.5,Math.min(52.5,b[0])); by[i]=Math.max(-34,Math.min(34,b[1])); hh[i]=b[2]; on[i]=b[3]; dead[i]=b[4] }
  const S=1/dt, sx=scrGauss(bx,1.6*S), sy=scrGauss(by,1.6*S), qx=scrGauss(bx,4*S), qy=scrGauss(by,4*S), nx=scrGauss(bx,9*S), ny=scrGauss(by,9*S), ux=scrGauss(bx,1.6*S), uy=scrGauss(by,1.6*S), sh=scrGauss(hh,2.2*S);
  const P=[new Float64Array(n*22),new Float64Array(n*22)], tmp=new Float64Array(22), ST=[sty(0),sty(1)];
  for(let i=0;i<n;i++){ const a=Math.max(0,i-1), c=Math.min(n-1,i+1), vx=(ux[c]-ux[a])/((c-a)*dt), vy=(uy[c]-uy[a])/((c-a)*dt);
    for(let s=0;s<2;s++){ const g=s?-1:1, H=s?1-sh[i]:sh[i]; scrShape(sx[i]*g,sy[i]*g,qx[i]*g,qy[i]*g,vx*g,vy*g,nx[i]*g,ny[i]*g,H,tmp);
      /* how the side plays it: up or back, wide or narrow, and tired legs (as the shape always had them) */
      const z=ST[s], my=(tmp[5]+tmp[7]+tmp[13]+tmp[15])/4; for(let k=1;k<11;k++){ const u=k<5?0:k<9?1:2; tmp[k*2]+=z.up*105+(u===0?-4*z.tD:u===1?1.5*z.tD-2*z.tM:-3.5*z.tA)+(u===2?z.dir:0); tmp[k*2+1]=my+(tmp[k*2+1]-my)*z.wide }
      tmp[0]=Math.max(-50.5,Math.min(-37,tmp[0])); for(let k=0;k<22;k++)P[s][i*22+k]=tmp[k]*g } }
  scrMoves(P,n,bx,by,hh,dead,ST); scrBall(P,n,bx,by,hh,on,dead); scrApart(P,n);
  for(let s=0;s<2;s++)for(let k=0;k<22;k++){ const a=new Float64Array(n); for(let i=0;i<n;i++)a[i]=P[s][i*22+k]; const o=scrGauss(a,2.2); for(let i=0;i<n;i++)P[s][i*22+k]=o[i] }
  return {n,dt,P} }
/* the real moves: passage after passage, each picked for the next seconds of the ball and for how near its men already are to where ours have got to */
function scrMoves(P,n,bx,by,hh,dead,ST){ const K=SCRD.k, N=SCRD.n, d2=SCRD.dt, dt=SCR.dt, QX=SCRD.qx, QY=SCRD.qy, G=SCR.G, B=SCR.B, Hs=SCR.H, R=SCR.R, r2=d2/dt, used={};
  const res=(m,k,out)=>{ /* passage m at sample k (whole or part): 40 numbers, the side on the ball at its start first */ const mi=m>=N, p=mi?m-N:m, k0=Math.max(0,Math.min(K-1,Math.floor(k))), k1=Math.min(K-1,k0+1), e=k-k0, o=p*K*40; for(let s=0;s<2;s++)for(let j=0;j<10;j++){ const jj=mi?SCR_MIR[j+1]-1:j, a=o+k0*40+(s*10+jj)*2, b=o+k1*40+(s*10+jj)*2; out[(s*10+j)*2]=(R[a]+(R[b]-R[a])*e)*QX; out[(s*10+j)*2+1]=(R[a+1]+(R[b+1]-R[a+1])*e)*QY*(mi?-1:1) } /* the middle of each side, as the fit has it for their ball */ for(let s=0;s<2;s++){ const a=(p*K+k0)*4+s*2, b=(p*K+k1)*4+s*2; out[40+s*2]=(G[a]+(G[b]-G[a])*e)*QX; out[41+s*2]=(G[a+1]+(G[b+1]-G[a+1])*e)*QY*(mi?-1:1) } return out };
  const A=new Float64Array(44), Z=new Float64Array(40), off=new Float64Array(40), S0=[P[0].slice(),P[1].slice()], TAU=SCR.tau; let i=0, prev=null;
  /* the middle of each side for our ball, and what the side's way of playing asks of each man beside it */
  const MD=[0,1].map(S2=>{ const o=new Float64Array(n*2); for(let t=0;t<n;t++){ let x=0, y=0; for(let k=1;k<11;k++){ x+=S0[S2][t*22+k*2]; y+=S0[S2][t*22+k*2+1] } o[t*2]=x/10; o[t*2+1]=y/10 } return o });
  /* where the ten of side S2 are at t if the passage's men are ours: its side s of the two, k samples in. The whole side slides together, by as much as the fit says our ball asks and theirs did not */
  const where=(S2,s,m,k,t,out)=>{ res(m,k,A); const f=S2?-1:1, dx=MD[S2][t*2]-A[40+s*2]*f, dy=MD[S2][t*2+1]-A[41+s*2]*f, wd=ST[S2].wide, my=A[41+s*2]*f; for(let j=0;j<10;j++){ const o=(s*10+j)*2; out[j*2]=A[o]*f+dx; out[j*2+1]=my+(A[o+1]*f-my)*wd+dy } return out };
  /* who takes whose job: each man the place nearest him, near enough to his own part of the side. [who has it, what it asks of them] */
  const jobs=(S2,W,now,t)=>{ const J=[0,1,2,3,4,5,6,7,8,9], c=[], own=S0[S2]; for(let a=0;a<10;a++)for(let b=0;b<10;b++){ const dx=W[b*2]-now[S2*20+a*2], dy=W[b*2+1]-now[S2*20+a*2+1], rx=own[t*22+2+a*2]-own[t*22+2+b*2], ry=own[t*22+3+a*2]-own[t*22+3+b*2]; c.push(Math.min(500,dx*dx+dy*dy)+0.45*(rx*rx+ry*ry)) }
    for(let go=1,z=0;go&&z<8;z++){ go=0; for(let a=0;a<9;a++)for(let b=a+1;b<10;b++)if(c[a*10+J[b]]+c[b*10+J[a]]<c[a*10+J[a]]+c[b*10+J[b]]-0.01){ const q=J[a]; J[a]=J[b]; J[b]=q; go=1 } } let t2=0; for(let a=0;a<10;a++)t2+=c[a*10+J[a]]; return [J,t2] };
  const W0=new Float64Array(20);
  while(i<n){ const s0=hh[i]>0.5?0:1, g=s0?-1:1; let best=[], bc=1e9;
    for(let m=0;m<N*2;m++){ const mi=m>=N, p=mi?m-N:m; for(let k0=0;k0<=8;k0+=4){ let c=0, w=0; for(let k=k0;k<K;k+=2){ const t=i+Math.round((k-k0)*r2); if(t>=n)break; const o=(p*K+k)*2, X=B[o]/2, Y=B[o+1]/2*(mi?-1:1), dx=(X-bx[t]*g)/9, dy=(Y-by[t]*g)/9, hp=Hs[p*K+k], hw=(hh[t]>0.5?0:1)===s0?1:0, z=(k-k0)/16, ww=1/(1+z); c+=ww*(Math.min(6,dx*dx+dy*dy)+(hp!==hw?2.6:0)); w+=ww } if(w<1.2)continue; c=c/w+(used[p]!=null?1.6*Math.exp(-(i-used[p])*dt/70):0)+(k0?0.1:0); if(c<bc+SCR.win){ best.push([c,m,k0]); if(c<bc)bc=c } } }
    best=best.filter(b=>b[0]<bc+SCR.win).sort((a,b)=>a[0]-b[0]).slice(0,SCR.top);
    /* of those that fit the ball, the one that asks least of the men where they are */
    let pk=best[0]||[0,0,0], jb=null; if(prev){ let lo=1e9; best.forEach(b=>{ let t=0; const q=[null,null]; for(let s=0;s<2;s++){ const S2=s?1-s0:s0, r=jobs(S2,where(S2,s,b[1],b[2],i,W0),prev,i); q[S2]=r[0]; t+=r[1] } const c=b[0]+t/20/SCR.jw; if(c<lo){ lo=c; pk=b; jb=q } }) }
    const m=pk[1], k0=pk[2], jo=jb||[[0,1,2,3,4,5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9]]; used[m%N]=i; /* the passage stays while it fits: until its end, or till the ball goes another way */
    let len=Math.floor((K-1-k0)*r2); for(let k=k0+8,bad=0;k<K;k+=2){ const t=i+Math.round((k-k0)*r2); if(t>=n)break; const mi=m>=N, p=mi?m-N:m, o=(p*K+k)*2, X=B[o]/2-bx[t]*g, Y=B[o+1]/2*(mi?-1:1)-by[t]*g; const hw=(hh[t]>0.5?0:1)===s0?1:0; bad=Math.hypot(X,Y)>21||Hs[p*K+k]!==hw?bad+1:0; if(bad>=2){ len=Math.floor((k-k0)*r2); break } }
    /* he goes on from where he is: the passage gives the movement, and what it leaves him out of place by wears off over some seconds */
    const end=Math.min(n,i+len+1), V=new Float64Array(40), put=t=>{ for(let s=0;s<2;s++){ const S2=s?1-s0:s0; where(S2,s,m,k0+(t-i)/r2,t,W0); for(let a=0;a<10;a++){ V[S2*20+a*2]=W0[jo[S2][a]*2]; V[S2*20+a*2+1]=W0[jo[S2][a]*2+1] } } };
    put(i); for(let c=0;c<40;c++)off[c]=prev?prev[c]-V[c]:0;
    /* the side without the ball: a man is out of place by as much as the men he marks are, so the two of them keep the distance the real pair had; what is left of his own wears off sooner */
    const o1=(1-s0)*20, o0=s0*20, T=new Float64Array(20), T0=new Float64Array(20), pull=e=>{ for(let a=0;a<10;a++){ let w=SCR.w0, x=0, y=0; for(let b=0;b<10;b++){ const dx=V[o1+a*2]-V[o0+b*2], dy=V[o1+a*2+1]-V[o0+b*2+1], q=Math.exp(-(dx*dx+dy*dy)/(2*SCR.sg*SCR.sg)); w+=q; x+=q*off[o0+b*2]; y+=q*off[o0+b*2+1] } T[a*2]=x/w*e; T[a*2+1]=y/w*e } };
    pull(1); T0.set(T);
    for(let t=i;t<end;t++){ put(t); const e=Math.exp(-(t-i)*dt/TAU), ed=Math.exp(-(t-i)*dt/SCR.td); pull(e); for(let c=0;c<20;c++){ Z[o0+c]=V[o0+c]+off[o0+c]*e; Z[o1+c]=V[o1+c]+T[c]+(off[o1+c]-T0[c])*ed } for(let c=0;c<40;c++)P[c>=20?1:0][t*22+2+c%20]=Z[c] }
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
function scrAt(Q,t){ const f=Math.max(0,Math.min(Q.n-1.001,t/Q.dt)), i=Math.floor(f), e=f-i, a=Math.max(0,i-1), c=i+1, d=Math.min(Q.n-1,i+2); return Q.P.map(p=>{ const o=[]; for(let k=0;k<11;k++){ const v=[0,1].map(z=>{ const p0=p[a*22+k*2+z], p1=p[i*22+k*2+z], p2=p[c*22+k*2+z], p3=p[d*22+k*2+z]; return p1+0.5*e*(p2-p0+e*(2*p0-5*p1+4*p2-p3+e*(3*(p1-p2)+p3-p0))) }); o.push([v[0]/105+0.5,v[1]/68+0.5]) } return o }) }
