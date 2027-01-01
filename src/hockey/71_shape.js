/* Where ten skaters stand (22 December 2026, night). Places are in the frame of the side with the puck: how far up the ice (0 its own boards, 1 theirs) and across it.
   Its own end: a breakout against a forecheck. Centre ice: three abreast with the defence behind and nobody over the blue line before the puck, against a pair backing
   off with the trackers inside. Their end: two at the points, one on the puck, one at the net and one on the half wall, against a man on the puck, one in front of the
   goalie, the centre low and the wingers out on the points. Places slide from one to the next as the puck moves; nothing snaps. The goalies are 0, the defence 1 and 2,
   the centre 3, the wingers 4 and 5; 1 and 4 keep the low side of the ice in this frame, 2 and 5 the high side. */
/* and how a side plays shows in where they stand (23 December 2026, Ian on NHL 27: "you can see how playstyles impact a game as they should for our games"; until then the three systems scaled the shots and every side was drawn alike).
   so is the system of the side with the puck, sd the other's. Without it a forecheck sends two in on the puck and pinches the line; a trap sends one, to steer and not to chase, with four across centre ice; a cycle side stands as before.
   With it a cycle works from below the goal line, a forechecking side sends its defence up with the rush, a trapping side keeps a third man back. No system given: as before. */
function hkShape0(a,y,so,sd,re){ const S=(v,p,q)=>{ const t=Math.max(0,Math.min(1,(v-p)/(q-p))); return t*t*(3-2*t) }, L=(P,Q,w)=>P.map((p,i)=>[p[0]+(Q[i][0]-p[0])*w,p[1]+(Q[i][1]-p[1])*w]), dy=y-0.5, ab=Math.abs(dy), st=dy<0?-1:1, Y=v=>0.5+st*v, m=S(ab,0.02,0.16);
  const put=(o)=>{ const ds=st<0?1:2, dw=3-ds, ws=st<0?4:5, ww=9-ws, r=[]; r[0]=o.g; r[ds]=o.ds; r[dw]=o.dw; r[3]=o.c; r[ws]=o.ws; r[ww]=o.ww; return r }, g1=[0.08,0.5+dy*0.1], g2=[0.918,0.5+dy*0.14];
  /* their end. re: as 642 real pictures have them (HockeyAI and HockeyRink, 25 December 2026; tools/hockey/rink_map.py): a man in the corner, two and three along the puck's own wall, somebody at the net whatever happens, and a high slot
     that is not crowded. For the picture alone: who is credited with a hit or a block is settled on the places as they were, so no finished game's box changes */
  const lo=S(a,0.8,0.9), hi=(p,q)=>[p[0]+(q[0]-p[0])*lo,p[1]+(q[1]-p[1])*lo];
  const zA=L([g1,[0.66,0.3],[0.66,0.7],[0.8,0.5],re?[0.84,0.22]:[0.87,0.3],re?[0.84,0.78]:[0.87,0.7]],put({g:g1,ds:hi([0.655,Y(Math.min(0.3,ab*0.7+0.08))],[0.665,Y(0.3)]),dw:hi([0.66,Y(-0.2)],[0.67,Y(-0.1)]),c:re?hi([0.805,Y(0.28)],[0.795,Y(0.34)]):hi([0.795,Y(0.05)],[0.815,Y(0.2)]),ws:re?hi([0.83,Y(0.39)],[0.9,Y(0.39)]):hi([0.865,Y(0.37)],[0.9,Y(0.38)]),ww:hi([0.885,Y(-0.06)],[0.888,Y(-0.04)])}),m);
  const zD=L([g2,[0.892,0.42],[0.892,0.58],[0.8,0.5],[0.745,re?0.27:0.33],[0.745,re?0.73:0.67]],put({g:g2,ds:re?hi([0.868,Y(0.3)],[0.91,Y(Math.max(0.24,ab*0.95))]):hi([0.875,Y(0.2)],[0.922,Y(Math.max(0.12,ab*0.8))]),dw:hi([0.895,Y(-0.055)],[0.897,Y(-0.01)]),c:re?hi([0.835,Y(0.09)],[0.86,Y(0.25)]):hi([0.825,Y(0.1)],[0.872,Y(0.17)]),ws:re?hi([0.745,Y(0.33)],[0.775,Y(0.34)]):hi([0.72,Y(0.24)],[0.735,Y(0.25)]),ww:re?hi([0.775,Y(-0.08)],[0.83,Y(0.04)]):hi([0.755,Y(-0.14)],[0.785,Y(-0.05)])}),m);
  /* centre ice: the lanes, and the line */
  const lead=Math.min(0.055,Math.max(0,0.612-a)), nA=[g1,[a-0.15,0.34+dy*0.15],[a-0.17,0.66+dy*0.15],[a-0.02,0.5-dy*0.3],[a+lead,0.15+Math.max(0,-dy)*0.1],[a+lead,0.85-Math.max(0,dy)*0.1]], bk=Math.max(a+0.1,Math.min(0.72,a+0.2));
  const nD=[g2,[bk,0.38+dy*0.35],[bk,0.62+dy*0.35],[a+0.055,0.5+dy*0.55],[a+0.09,0.23+dy*0.12],[a+0.09,0.77+dy*0.12]];
  /* their own end: up the boards and through the middle, against one on the puck, two behind him and a pair on the line */
  const oA=[g1,[Math.max(0.05,Math.min(a-0.03,0.14)),0.3+dy*0.1],[Math.max(0.05,Math.min(a-0.03,0.14)),0.7+dy*0.1],[a+0.09,0.5+dy*0.35],[a+0.17,0.1],[a+0.17,0.9]], oD=[g2,[Math.max(0.38,a+0.27),0.3+dy*0.15],[Math.max(0.38,a+0.27),0.7+dy*0.15],[a+0.07,0.5+dy*0.6],[a+0.16,0.24+dy*0.12],[a+0.16,0.76+dy*0.12]];
  const mv=(P,Q,w)=>{ Q.forEach((q,i)=>{ if(q)P[i]=[p2(P[i][0],q[0],w),p2(P[i][1],q[1],w)] }) }, p2=(u,v,w)=>u+(v-u)*w;
  const lowS=y<0.5?4:5, farS=9-lowS, dS=y<0.5?1:2, dF=3-dS, set=o=>{ const r=[]; for(const k in o)r[k]=o[k]; return r };
  if(sd==="forecheck"){ mv(oD,set({[lowS]:[Math.max(0.05,a-0.015),y<0.5?Math.max(0.1,y-0.03):Math.min(0.9,y+0.03)],[farS]:[a+0.13,0.5-dy*0.25],[dS]:[Math.max(0.3,a+0.19),0.5+(y<0.5?-0.3:0.3)],[dF]:[Math.max(0.36,a+0.26),0.5-(y<0.5?-0.12:0.12)]}),1); mv(nD,set({1:[Math.max(a+0.07,bk-0.06),nD[1][1]],2:[Math.max(a+0.07,bk-0.06),nD[2][1]],[lowS]:[a+0.03,nD[lowS][1]]}),0.8) }
  if(sd==="trap"){ const wall=Math.max(0.5,Math.min(0.6,a+0.16)); mv(oD,set({3:[Math.max(a+0.12,0.3),0.5+dy*0.45],4:[wall-0.02,0.2],5:[wall-0.02,0.8],1:[wall+0.1,0.37],2:[wall+0.1,0.63]}),1); mv(nD,set({3:[Math.max(a+0.07,0.44),0.5+dy*0.6],4:[Math.max(a+0.06,0.55),0.2+dy*0.1],5:[Math.max(a+0.06,0.55),0.8+dy*0.1],1:[Math.max(bk,0.665),0.38+dy*0.25],2:[Math.max(bk,0.665),0.62+dy*0.25]}),1) }
  if(so==="cycle"){ mv(zA,set({3:[0.958,0.5+dy*0.45],[farS]:[0.898,0.5-dy*0.12],[lowS]:[0.905,y<0.5?0.1:0.9]}),0.55+0.45*lo) }
  if(so==="forecheck"){ mv(nA,set({[dS]:[a-0.07,nA[dS][1]]}),1); mv(zA,set({[dF]:[0.74,0.5-dy*0.7]}),0.8) }
  if(so==="trap"){ mv(nA,set({1:[a-0.2,nA[1][1]],2:[a-0.2,nA[2][1]],3:[a-0.08,nA[3][1]]}),1); mv(zA,set({3:[0.715,0.5-dy*0.2]}),0.85) }
  const w0=S(a,0.2,0.4), w1=re?S(a,0.59,0.67):S(a,0.62,0.73) /* a puck back at the point does not bring everybody out with it */; let A=L(L(oA,nA,w0),zA,w1), D=L(L(oD,nD,w0),zD,w1);
  /* whoever is nearest goes to the puck, and stays between it and his goal: shared smoothly, so the job passes from man to man */
  const gx=0.933-a, gy=0.5-y, gl=Math.max(0.03,Math.hypot(gx,gy*0.43)), pr=[a+gx/gl*0.021,y+gy/gl*0.021], ws=D.map((p,i)=>i?Math.exp(-(((p[0]-pr[0])*60)**2+((p[1]-pr[1])*26)**2)/11):0), tw=ws.reduce((q,v)=>q+v,0)+1e-4; D=D.map((p,i)=>{ const w=ws[i]/tw*Math.min(1,tw*4)*0.85*(sd==="trap"?0.2+0.8*S(a,0.5,0.7):1); return i?[p[0]+(pr[0]-p[0])*w,p[1]+(pr[1]-p[1])*w]:p });
  const cl=(p,i)=>[Math.max(0.035,Math.min(0.965,p[0])),Math.max(0.05,Math.min(0.95,p[1]))]; return {A:A.map(cl),D:D.map(cl)} }
/* A skater's whole way through a passage of play, laid down at once (25 December 2026, Ian: hockey's men should move as real ones do). tx, ty: where he is wanted at each step (metres), w how much it matters he is there, mu how much
   his speed is held down at that step, lam how much a change of speed or direction costs, h the step in seconds. The way that costs least: he sets off before he is needed, carries his speed through, and never stops dead. */
function hkGlide(tx,ty,w,mu,lam,h,X,Y){ const n=tx.length, a=new Float64Array(n), b=new Float64Array(n), c=new Float64Array(n), k=lam/(h*h*h*h);
  for(let i=0;i<n;i++)a[i]=w[i];
  for(let i=0;i<n-1;i++){ const m=mu[i]/(h*h); a[i]+=m; a[i+1]+=m; b[i]-=m }
  for(let i=1;i<n-1;i++){ a[i-1]+=k; a[i]+=4*k; a[i+1]+=k; b[i-1]-=2*k; b[i]-=2*k; c[i-1]+=k }
  for(let i=0;i<n;i++){ X[i]=w[i]*tx[i]; Y[i]=w[i]*ty[i] }
  /* the band, factored and solved in place: a the diagonal, b and c the two beside it */
  for(let i=0;i<n;i++){ const d=a[i]; if(i+1<n){ const l=b[i]/d; a[i+1]-=l*b[i]; if(i+2<n)b[i+1]-=l*c[i]; X[i+1]-=l*X[i]; Y[i+1]-=l*Y[i]; b[i]=l } if(i+2<n){ const l=c[i]/d; a[i+2]-=l*c[i]; X[i+2]-=l*X[i]; Y[i+2]-=l*Y[i]; c[i]=l } }
  for(let i=n-1;i>=0;i--){ let x=X[i]/a[i], y=Y[i]/a[i]; if(i+1<n){ x-=b[i]*X[i+1]; y-=b[i]*Y[i+1] } if(i+2<n){ x-=c[i]*X[i+2]; y-=c[i]*Y[i+2] } X[i]=x; Y[i]=y } }

/* ============ as fourteen real games have it (1 January 2027) ============
   Ian: "this open source hockey vision from real games might be valuable in making the hockey movement more realistic". HKRD (71_realdata.js) is worked out from DeepHockeyVision's open tracking data. Two things come from it: where each of the ten
   is as the puck moves (hkReal), and how the puck itself goes from man to man (hkHop). For the picture alone: who is credited with a hit or a block is still settled on hkShape0's places, so no finished game's box changes. hkShape.old=1: as before. */
const HKR=(()=>{ let m=null, h=null; const un=t=>{ const q=atob(t), o=new Uint8Array(q.length); for(let i=0;i<q.length;i++)o[i]=q.charCodeAt(i); return o };
  return {men:()=>m||(m=un(HKRD.men)),hop:()=>h||(h=un(HKRD.hop))} })();
function hkReal(a,y){ const M=HKR.men(), X=HKRD.ax, Y=HKRD.yb, dy=y-0.5, st=dy<0?-1:1, ab=Math.min(0.5,Math.abs(dy)), nx=X.length, ny=Y.length; a=Math.max(X[0],Math.min(X[nx-1],a)); let i=0, j=0; while(i<nx-2&&a>X[i+1])i++; while(j<ny-2&&ab>Y[j+1])j++;
  const u=(a-X[i])/(X[i+1]-X[i]), v=(ab-Y[j])/(Y[j+1]-Y[j]), at=k=>((M[(i*ny+j)*20+k]*(1-v)+M[(i*ny+j+1)*20+k]*v)*(1-u)+(M[((i+1)*ny+j)*20+k]*(1-v)+M[((i+1)*ny+j+1)*20+k]*v)*u)/255;
  /* with the puck in the middle neither side of the ice is the near one: the pairs stand alike, and nobody changes jobs as it crosses */
  const t=Math.max(0,Math.min(1,(ab-0.01)/0.14)), w=0.5+0.5*t*t*(3-2*t), ds=st<0?1:2, ws=st<0?4:5, side=(o,g)=>{ const r=[g], pr=(n,f,k)=>{ const na=at(o+k), nY=at(o+k+1)-0.5, fa=at(o+k+2), fY=at(o+k+3)-0.5; r[n]=[na*w+fa*(1-w),0.5+st*(nY*w-fY*(1-w))]; r[f]=[fa*w+na*(1-w),0.5+st*(fY*w-nY*(1-w))] }; pr(ds,3-ds,0); r[3]=[at(o+4),0.5+st*(at(o+5)-0.5)*(2*w-1)]; pr(ws,9-ws,6); return r };
  return {A:side(0,[0.08,0.5+dy*0.1]),D:side(10,[0.918,0.5+dy*0.14])} }
function hkShape(a,y,so,sd,re){ if(!re||hkShape.old)return hkShape0(a,y,so,sd,re); const R=hkReal(a,y);
  /* how a side plays still shows: what its system moves a man by, on top of where real men are */
  if(so||sd){ const P=hkShape0(a,y,so,sd,re), Q=hkShape0(a,y,null,null,re), ad=(r,p,q)=>{ for(let i=1;i<6;i++){ r[i][0]+=(p[i][0]-q[i][0])*HKR_SYS; r[i][1]+=(p[i][1]-q[i][1])*HKR_SYS } }; ad(R.A,P.A,Q.A); ad(R.D,P.D,Q.D) }
  /* a mean place has nobody in front of the net, where there nearly always is somebody, and a man of theirs with him */
  const nz=Math.max(0,Math.min(1,(a-0.62)/0.08))*HKR_NET, fw=y<0.5?5:4, fd=y<0.5?2:1, to=(p,x,z,w)=>{ p[0]+=(x-p[0])*w; p[1]+=(z-p[1])*w }; to(R.A[fw],0.877,0.5+(0.5-y)*0.12,nz); to(R.D[fd],0.884,0.5+(0.5-y)*0.05,nz);
  const gx=0.933-a, gy=0.5-y, gl=Math.max(0.03,Math.hypot(gx,gy*0.43)), pr=[a+gx/gl*0.027,y+gy/gl*0.027], ws=R.D.map((p,i)=>i?Math.exp(-(((p[0]-pr[0])*60)**2+((p[1]-pr[1])*26)**2)/16):0), tw=ws.reduce((q,v)=>q+v,0)+1e-4;
  R.D.forEach((p,i)=>{ if(!i)return; const w=ws[i]/tw*Math.min(1,tw*4)*HKR_PRS; p[0]+=(pr[0]-p[0])*w; p[1]+=(pr[1]-p[1])*w }); [R.A,R.D].forEach(A=>A.forEach(p=>{ p[0]=Math.max(0.035,Math.min(0.965,p[0])); p[1]=Math.max(0.05,Math.min(0.95,p[1])) })); return R }
let HKR_SYS=1.45, HKR_PRS=0.5, HKR_NET=0.9;
/* one real touch for a man who gets the puck at (a, y): how long he keeps it, where he lets it go, where the next man has it. Of the real ones that began nearest to here (eighteen of them, the far side of the ice turned over), one that still leaves
   the puck able to be at (ta, ty) in the time there is after it. rf: the play's dice. ok: what the game will not have (a pass from in front of the net, back over the blue line) */
/* a man at (x, y) in metres who stands in a goal or its crease: the nearest place round it, or null */
function hkRound(x,y,m){ const v=x<0?-1:1, dx=x*v-24.9, a=1.9+m, b=1.8+m, r=Math.hypot(dx/a,y/b); if(r>=1)return null; if(r<0.02)return [(24.9-a)*v,y]; return [(24.9+dx/r)*v,y/r] }
/* how far up a man waits while the puck is still to come over their line: each at a depth of his own that changes as he goes, and never far ahead of the puck, so they come up with the play and not in a row along the line */
function hkWait(h,t,p){ const k=(h%97)/97*6.28, r=1.9+1.9*Math.sin(k+t*(0.45+(h>>>8)%50/100)); return Math.min(6.3-r,p+13-r) }
/* does the straight way from one place to the other go through a goal? */
function hkNetWay(a,y,c,z){ for(let k=0;k<=16;k++){ const u=k/16, p=a+(c-a)*u, q=Math.abs(y+(z-y)*u-0.5)*26; if(q<1.25&&(p>0.892&&p<0.934||p<0.108&&p>0.066))return true } return false }
function hkHop(a,y,ta,ty,left,rf,ok){ const H=HKR.hop(), n=H.length>>3, m=y<0.5, yy=m?1-y:y, B=[]; for(let i=0;i<n;i++){ const o=i*8, dx=(H[o]/255-a)*60, dz=(H[o+1]/255-yy)*26, d=dx*dx+dz*dz*1.6; if(B.length<18){ B.push([d,o]); if(B.length===18)B.sort((p,q)=>p[0]-q[0]) } else if(d<B[17][0]){ let k=17; while(k>0&&B[k-1][0]>d){ B[k]=B[k-1]; k-- } B[k]=[d,o] } }
  let best=null, bs=1e9; for(const [d,o] of B){ const fx=a-H[o]/255, fy=yy-H[o+1]/255, Y=v=>{ v=Math.max(0.03,Math.min(0.97,v)); return m?1-v:v }, X=v=>Math.max(0.03,Math.min(0.975,v)), q={ca:X(H[o+2]/255+fx),cy:Y(H[o+3]/255+fy),a:X(H[o+4]/255+fx*0.5),ay:Y(H[o+5]/255+fy*0.5),hold:Math.max(0.35,H[o+6]/50),fly:H[o+7]/100}; if(!ok(q))continue;
    const rm=left-q.hold-q.fly, D=Math.hypot((ta-q.a)*60,(ty-q.ay)*26); if(rm<0.8)continue; const s=Math.sqrt(d)*0.15+Math.max(0,D-3.5*rm-2)*0.6+Math.max(0,(ta>a?a-q.a:q.a-a)*60-4)*0.12+rf()*3; if(s<bs){ bs=s; best=q } } return best }
