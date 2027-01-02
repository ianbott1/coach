/* Football's highlights (round 51, core 97_highlights): a touchdown, played out from the snap. The engine plays whole
   drives, not plays, and names no scorer on the drive chart, so the scoring play is drawn by position, not name: a
   pass to a receiver or a run, from a distance the drive's draw picks, ending in the end zone the way the drive did.
   In "goals" mode, only touchdowns in the fourth quarter of a one-score game. The home side drives to the left, as
   the drive chart's field has it. */
const HL_SPORT=(function(){
  const FB_TD_F=3400/4800;   /* round 114: a touchdown clip's play takes the first 3.4 s as before; the rest is the celebration */
  const PADX=0.02, PADY=0.06, Y=v=>(v+10)/120;   // yards (0 own goal line .. 100 the one attacked) to the field's length with end zones
  // offense at the snap, relative to the line of scrimmage (yards back, across 0..1): QB, RB, WR, WR, TE, slot, then five linemen
  const OFF=[[-5,0.5],[-7,0.5],[-0.5,0.08],[-0.5,0.92],[-0.8,0.66],[-1,0.2],[-0.5,0.4],[-0.5,0.45],[-0.5,0.5],[-0.5,0.55],[-0.5,0.6]];
  const DEF=[[1,0.42],[1,0.47],[1,0.53],[1,0.58],[4.5,0.35],[4.5,0.5],[4.5,0.65],[6,0.1],[6,0.9],[12,0.32],[12,0.68]];
  /* round 121 (Ian: blocking on every play): the two lines a man's width apart across the ball, not drawn on top of each
     other (1.5 yards apart, the dots 2.4 across: the front four hid inside the five), and at the snap they meet and hold:
     on a run the five drive their men back a yard or two, on a pass they give ground as the four push, each lineman
     locked on the man across from him; once the runner is through, the four come off their blocks and chase */
  const DEF0=DEF;
  function fbTrench(off,def,los,pre,s,run,bx,by,D){ const DEF=D||DEF0; if(!(typeof ENGINE_V==="undefined"||ENGINE_V>=34))return;
    const olX=los-0.9+(pre?0:run?Math.min(1.6,s*2.6):-Math.min(1.4,s*2.2)), peel=run&&!pre?Math.max(0,Math.min(1,(bx-(olX+3))/4)):0;
    for(let k=6;k<11;k++)off[k]=[olX,OFF[k][1]];
    for(let k=0;k<4;k++){ const q=pre?[los+1.6,DEF[k][1]]:[olX+2.3,DEF[k][1]]; def[k]=peel?[hlLerp(q[0],bx-1.4,peel*0.8),hlLerp(q[1],by,peel*0.7)]:q }
    for(let k=4;k<7;k++)def[k]=[def[k][0]+(pre?0.9:0.9*Math.max(0,1-s*2)),def[k][1]] }   // the backers a step off the four
  /* ---- the passing play in the 3D view (22 December 2026; Ian: "receivers catching passes that aren't at their fingertips") ----
     The flat view slides a man from the line to where the play ended and drops the ball on him, stopped. Here the same play (its gain,
     its length, who it went to, how it ended: all the engine's) is run out in seconds: every eligible man has a route at the speed his
     legs give him, the ball leaves when it has to for his arm, it is thrown to where the hands will be, and what is left of the gain is
     run after the catch. The man covering plays the ball the same way whatever comes of it: what happened shows when it gets there.
     Distances in yards from the line of scrimmage, across from the near sideline; times in seconds from the snap */
  const FB_W=53.3, fb95=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95;
  function fbRt3(c,off,k){ let p=null; try{ const ri=(off?c.ori:c.dri)||[], i=ri[k]; p=i!=null&&i>=0&&typeof SEA!=="undefined"&&SEA.roster?(SEA.roster[off?c.tm:c.opp]||[])[i]:null }catch(e){ p=null } const f=typeof m3Attr==="function"?m3Attr(p):()=>0.5; return (...K)=>K.reduce((a,q)=>a+f(q,0.5),0)/K.length }
  /* z: {key, los, O, D, j (the man it goes to, 0 nobody), hk (the man who plays the ball), A (snap to whistle), g, how: catch|drop|pbu|off|int|none, at: where it is caught when that is fixed, td} */
  /* how deep it was thrown on a catch that went for g: the rest is what he ran after it */
  function fbAir(key,g,A,j){ const y=((strHash("p3|"+key+"|y")>>>0)%1000)/1000; let yac=g<=0?1.5+2*y:Math.min(g*[0.08,0.2,0.35,0.5,0.72][Math.floor(y*5)],(A-2.75)*6.2); if(j===1&&g>0)yac=Math.max(yac,Math.min(g*0.8,(A-2.55)*6.2)); return g-Math.max(0,yac) }
  function fbPass3(c,z){ if(z.hail)return fbHail3(c,z); let R=fbPass3b(c,z); if(z.sl)return R;
    /* 27 December 2026: one catch in twelve ended with the man who makes the tackle more than an arm's length away, because he ran at the catch and past it. Then he takes the angle instead */
    if(z.how==="catch"&&!z.td){ /* where his legs have him by then, not where the plan has him: a path that asks for a dead start to full speed in half a second got the better mark and he came in two yards late */
      const w9=fbRt3(c,0,z.hk==null?7:z.hk)("acl","agl"), far=R=>{ const a=R.offAt(R.j,R.A); let p=R.defAt(R.hk,0), v=[0,0]; for(let t=0;t<R.A;t+=0.05){ const q=R.defAt(R.hk,Math.min(R.A,t+0.12)); let wx=(q[0]-p[0])/0.17, wy=(q[1]-p[1])/0.17; const l=Math.hypot(wx,wy); if(l>9.8){ wx*=9.8/l; wy*=9.8/l } let ax=wx-v[0], ay=wy-v[1]; const m=Math.hypot(ax,ay), am=(7.6+2*w9)*0.05; if(m>am){ ax*=am/m; ay*=am/m } v=[v[0]+ax,v[1]+ay]; p=[p[0]+v[0]*0.05,p[1]+v[1]*0.05] } return Math.hypot(a[0]-p[0],a[1]-p[1]) }; const d=far(R), C1=R.offAt(R.j,R.A), h0=R.defAt(R.hk,R.tC-0.1), h1=R.defAt(R.hk,R.tC+0.05), wx=C1[0]-h1[0], wy=C1[1]-h1[1], wl=Math.hypot(wx,wy)||1, away=((h1[0]-h0[0])*wx+(h1[1]-h0[1])*wy)/wl/0.15<-2.4&&wl>2.2; /* or he is going hard the other way as it is caught */ if(d>1.15||away){ z.ld=1; const Q=fbPass3b(c,z); if(far(Q)<Math.max(d,0.9))R=Q }
      /* neither will do: he leaves for the spot sooner, at the last moment his legs still get him there */
      if(far(R)>1.1){ const d0=R.defAt, k9=R.hk, M=d0(k9,R.A), hy=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]), mk=t0=>{ const p=d0(k9,t0), b=d0(k9,Math.max(0,t0-0.1)), T=R.A-t0, v0=[(p[0]-b[0])/0.1*T,(p[1]-b[1])/0.1*T], v1=[(M[0]-p[0])*0.9,(M[1]-p[1])*0.9]; return (k,t)=>{ if(k!==k9||t<=t0||t>=R.A)return d0(k,t); const q=(t-t0)/T, q2=q*q, q3=q2*q; return [0,1].map(i=>(2*q3-3*q2+1)*p[i]+(q3-2*q2+q)*v0[i]+(3*q2-2*q3)*M[i]+(q3-q2)*v1[i]) } };
        let bs=far(R), bf=null; for(let t0=R.A-0.6;t0>0.4;t0-=0.15){ const f=mk(t0), e=far(Object.assign({},R,{defAt:f})); if(e<bs-0.05){ bs=e; bf=f } if(e<0.9)break } if(bf)R.defAt=bf } } if(typeof HL_SPORT!=="undefined"&&HL_SPORT&&HL_SPORT.p3log)HL_SPORT.p3log(z,R); return R }
  /* a scramble: once the passer tucks it the defense comes up. The man who can best get to where it ends makes the tackle, and was never so far off that he could not have; the others close to a few yards. In the plan's own terms: yards from the line, yards across, seconds */
  function fbScrD(R3,run,A,mk){ const fl=p=>[p[0],fbFlat(p[1])*FB_W], E=fl(run.at(A)), t0=Math.min(A-0.7,run.tS+0.22), hy=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), V=7.2, tw=(p,q,m)=>{ const d=hy(p,q); return d<=m?q:[p[0]+(q[0]-p[0])*m/d,p[1]+(q[1]-p[1])*m/d] }, P=(k,t)=>R3.defAt(k,Math.max(0,t));
    let tk=5, bd=1e9; for(let k=4;k<11;k++){ if(k===mk)continue; const d=hy(P(k,t0),E)+(k<7?0:k<9?2.5:1.5); if(d<bd){ bd=d; tk=k } }
    const at=(k,t)=>{ if(k===tk){ const p0=P(k,t0), sy=p0[1]<E[1]?-1:1, M=[E[0]+(p0[0]>=E[0]-0.5?0.55:-0.35),E[1]+sy*0.35], ln=u=>tw(M,P(k,u),0.3+V*Math.max(0,A-0.12-Math.max(u,t0))); if(t<=t0)return ln(t); const a=ln(t0), q=Math.min(1,(t-t0)/Math.max(0.3,A-0.05-t0)), w=q*(0.7+0.6*q-0.3*q*q); const m=[a[0]+(M[0]-a[0])*w,a[1]+(M[1]-a[1])*w]; if(t<=A)return m; const e=fl(run.at(t)); return [m[0]+e[0]-E[0],m[1]+e[1]-E[1]] }
      if(t<=t0)return P(k,t); const p=P(k,t0), r=fl(run.at(Math.min(A,t+0.3))), n=(k*2.4)%6.28, g=2.4+0.6*(k%3), u=t-t0; return tw(p,[r[0]+Math.cos(n)*g+0.8,Math.max(1,Math.min(FB_W-1,r[1]+Math.sin(n)*g))],(k<7?5.4:4.6)*(u-0.45*(1-Math.exp(-u/0.45)))) }; return {tk,at} }
  function fbPass3b(c,z){
    const H=n=>((strHash("p3|"+z.key+"|"+n)>>>0)%1000)/1000, ck=(v,a,b)=>v<a?a:v>b?b:v, hyp=Math.hypot, A=z.A, TAU=0.42, none=z.how==="none", O=z.O, D=z.D;
    const run=(v,t)=>t<=0?0:v*(t-TAU*(1-Math.exp(-t/TAU))), qr=fbRt3(c,1,0), R={}; const S=k=>[O[k][0],O[k][1]*FB_W];
    const top=(k,w)=>7+2.2*w("spd","acl");
    /* a route: from S, over t seconds, to a spot x deep. Its shape follows from how much ground there is to cover in the time */
    const con=z.con&&FB_CON[z.con.n]?z.con:null, rt9=k=>con?fbRteOf(con.n,k,O[k][0]<-3,con.fl):null;
    const route=(k,x,t,n,fix)=>{ const TY=con&&!fix&&n==="t"?rt9(k):null; if(TY&&TY[0]!=="block"){ const q=typed(k,x,t,n,TY[0]); if(q)return q } const s=S(k), w=fbRt3(c,1,k), dx=x-s[0], back=k===1||s[0]<-3, dl=0.12+(back?0.35*H(n+"d"):0), v=top(k,w), inn=s[1]<FB_W/2?1:-1; let L=run(v,t-dl);
      if(fix){ const b=[s[0]+dx*(0.55+0.25*H(n+"b")),s[1]], l1=Math.abs(b[0]-s[0]), l2=hyp(x-b[0],fix-s[1]); return mk([s,b,[x,fix]],l1+l2,t,dl) }
      if(dx<0.6*L&&dx>3&&!back&&t>1.9&&H(n+"c")<0.24){ const cb=1.4+1.4*H(n+"cb"), tb=t-0.75; if(1.35*(dx+cb)/tb<9.4)return {curl:1,at:q=>{ const d=q<tb?(dx+cb)*(u=>1.35*u-0.35*Math.pow(u,1.35/0.35))(ck(q/tb,0,1)):dx+cb-cb*Math.pow(ck((q-tb)/0.75,0,1.6),2); return [s[0]+d,s[1]+inn*0.5*ck(d/6,0,1)] }} }
      if(dx>=0.86*L){ const l=Math.max(L,dx*1.015), st=dx*(0.5+0.2*H(n+"v")), lat=Math.sqrt(Math.max(0,(l-st)*(l-st)-(dx-st)*(dx-st))), dir=H(n+"w")<0.45&&(inn>0?s[1]:FB_W-s[1])>9?-inn:inn, y=ck(s[1]+dir*Math.min(lat,9),2.5,FB_W-2.5); return mk([s,[s[0]+st,s[1]],[x,y]],0,t,dl) }
      const out=(inn>0?s[1]:FB_W-s[1])-2.5; let st=Math.max(0,dx)*(back?0.15:0.45+0.5*H(n+"s")), lat=Math.sqrt(Math.max(0,(L-st)*(L-st)-(dx-st)*(dx-st))); const wide=back?20:21; let dir=inn; if(back)dir=H(n+"w")<0.5?1:-1; else if(out>7&&H(n+"w")<0.5)dir=-inn; if(n==="t"&&z.how==="pbu"&&(back||out>7))dir=z.hk===7?-1:1; lat=Math.min(lat,dir===-inn&&!back?Math.min(out,wide):wide); if(back&&Math.abs(s[1]-FB_W/2)>4&&!(n==="t"&&z.how==="pbu"))dir=-inn;
      const y=ck(s[1]+dir*lat,2.5,FB_W-2.5); return mk([s,[s[0]+st,s[1]+dir*lat*0.05],[x,y]],0,t,dl) };
    /* the route the call gives him: straight for so much of it, then his break, and no more ground across than his legs have left */
    function typed(k,x,t,n,T){ const R=FB_RTE[T], s=S(k), back=k===1||s[0]<-3, w=fbRt3(c,1,k), dx=x-s[0], dl=0.12+(back?0.35*H(n+"d"):0), v=top(k,w), L=run(v,t-dl), inn=s[1]<FB_W/2?1:-1, mid=Math.abs(s[1]-FB_W/2)<1.2; let dir=back?(mid?(H(n+"w")<0.5?1:-1):R.dir<0?-inn:inn):inn*R.dir; const room=(dir>0?FB_W-s[1]:s[1])-2.5;
      if(R.sit){ const cb=T==="hitch"?0.9:T==="comeback"?2.6:1.7, tb=t-(T==="hitch"?0.5:0.72); if(!back&&dx>1.5&&tb>0.35&&1.35*(dx+cb)/tb<9.6)return {curl:1,at:q=>{ const d=q<tb?(dx+cb)*(u=>1.35*u-0.35*Math.pow(u,1.35/0.35))(ck(q/tb,0,1)):dx+cb-cb*Math.pow(ck((q-tb)/(t-tb),0,1.6),2); return [s[0]+d,ck(s[1]+(T==="comeback"?-inn*1.6*ck((q-tb)/(t-tb),0,1.4):inn*0.5*ck(d/6,0,1)),1,FB_W-1)] }}; if(dx>0&&dx>=0.8*L)return null; return mk([s,[x,s[1]+inn*0.4]],-1,t,dl) }
      if(dx>=0.93*L)return null; const st=Math.max(0,dx)*(R.st>=1&&!R.sit?0.55:R.st) /* a straight route leans to its spot from half way: the last yard used to be a square step to the side */, d2=R.st>=1?0:dx-st, legs=Math.sqrt(Math.max(0,(L-st)*(L-st)-d2*d2)), lat0=Math.max(0,Math.min(R.k>=9?legs:R.k*Math.max(d2,0)+1.2,legs,room,back?16:24)), P=l=>[s,[s[0]+st,s[1]+dir*l*(T==="wheel"?0.7:0.05)],[x,s[1]+dir*l]]; let lat=lat0;
        /* time to spare: he runs on across the field before he waits for it, as far as such a route goes */
        if(R.k>=0.5&&R.k<9){ const mx=Math.min(room,legs,lat0+(T==="slant"||T==="cross"||T==="angle"||T==="check"?9:5)); while(lat+0.5<=mx&&tempo(P(lat),t,dl,v*0.86)<5)lat+=0.5 } return mk(P(lat),v,t,dl,back) }
    /* and the men it does not go to run theirs at their own pace, to the end of it */
    function idle(k){ const r=rt9(k), s=S(k), P=con.n&&FB_CON[con.n].pa&&k===1&&s[0]<-3?[s,[O[0][0]-0.8,FB_W/2+(con.fl?-0.6:0.6)],[-2.2,FB_W/2+(con.fl?1.6:-1.6)],[-1.6,FB_W/2+(con.fl?2.2:-2.2)]]:fbRtePath(r[0],r[1]+2*(H("rd"+k)-0.5),s,FB_W), l=[]; let L=0; for(let i=1;i<P.length;i++){ L+=hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); l.push(L) } const v=r[0]==="block"?(k===1?6:2.5):top(k,fbRt3(c,1,k))*(0.9+0.06*H("rv"+k)), dl=0.1+0.12*H("rl"+k);
      return {at:q=>{ const D=run(v,q-dl), over=Math.max(0,D-L+1.2), d=Math.min(L,over>0?L-1.2*Math.exp(-over/1.2):D); let i=0; while(i<l.length-1&&d>l[i])i++; const a=P[i], b=P[i+1], d0=i?l[i-1]:0, u=(d-d0)/Math.max(0.01,l[i]-d0); const dr=r[0]==="block"||k===1?0:Math.min(3.2,0.22*Math.max(0,D-L-0.5)); return [a[0]+(b[0]-a[0])*u-dr*0.25,ck(a[1]+(b[1]-a[1])*u+(s[1]<FB_W/2?1:-1)*dr,1,FB_W-1)] }} }
    /* 26 December 2026 (Ian: receivers who stand still as the pass arrives): a route is timed so that he is running when the ball gets there. He used to get to his spot early and creep at a yard a second until it came:
       94% of slants were caught at under two meters a second. Now the time to spare is spent before the break (a back holds in first, a wide man works off the line), at one steady tempo, and he comes out of the break at full pace */
    function legs2(P){ const l=[]; for(let i=1;i<P.length;i++)l.push(hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const L=l.reduce((a,b)=>a+b,0); return [L,Math.max(Math.min(l[0],L-Math.min(9,Math.max(4,L*0.45))),L*0.3) /* a straight route has no break: he opens up over the last nine yards */] }
    function out2(v0,v,q){ return v*q-(v-v0)*0.36*(1-Math.exp(-q/0.36)) }   /* how far he is out of the break, from the tempo to his best */
    const root=(f,a,b)=>{ for(let i=0;i<26;i++){ const m=(a+b)/2; if(f(m)<0)a=m; else b=m } return (a+b)/2 };
    function when(L,s1,w,v,dl){ return dl+root(q=>run(w,q)-s1,0,12)+root(q=>out2(w,v,q)-(L-s1),0,12) }
    /* the tempo that gets him there on time (8 and more: he has none to spare) */
    function tempo(P,t,dl,v){ const [L,s1]=legs2(P); return when(L,s1,v,v,dl)>t?9:root(w=>t-when(L,s1,w,v,dl),1.2,v) }
    function burst(P,v,t,dl,back){ let [L,s1]=legs2(P); if(L<3)return null; v*=0.86; if(when(L,s1,v,v,dl)>t-0.12)return null; const lo=3.2; if(when(L,s1,lo,v,dl)<t){ dl=Math.min(dl+(back?1.7:0.08),dl+t-when(L,s1,lo,v,dl)); if(when(L,s1,lo,v,dl)<t&&L>5.5)s1=root(q=>when(L,q,lo,v,dl)-t,s1,L-3) }
      const w=root(w=>t-when(L,s1,w,v,dl),1.2,v), tb=dl+root(q=>run(w,q)-s1,0,12), l=[]; let c=0; for(let i=1;i<P.length;i++){ c+=hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); l.push(c) }
      return {v,at:q=>{ const d=q<=tb?Math.max(0,run(w,q-dl)):s1+out2(w,v,q-tb); let i=0; while(i<l.length-1&&d>l[i])i++; const a=P[i], b=P[i+1], d0=i?l[i-1]:0, u=(d-d0)/Math.max(0.01,l[i]-d0); return [a[0]+(b[0]-a[0])*u,ck(a[1]+(b[1]-a[1])*u,1,FB_W-1)] }} }
    function mk(P,vt,t,dl,back){ if(vt>=0){ const B=burst(P,vt||8.2,t,dl,back); if(B)return B }  const l=[], N=P.length; let L=0; for(let i=1;i<N;i++){ L+=hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); l.push(L) } let v=L/Math.max(0.2,run(1,t-dl)); const st=v<5.6&&t>1.2&&L>1.2, v1=6.1, ve=st?Math.min(2.4,L/(t-dl)*0.5):0, sm=(a,b)=>{ const k=1.6, m=Math.min(a,b); return m-Math.log(Math.exp(-k*(a-m))+Math.exp(-k*(b-m)))/k }, e0=st?L-sm(run(v1,t-dl),L):0;
      return {v,at:q=>{ let d=st?(q<=dl?0:q>t?L+ve*(q-t):Math.max(0,sm(run(v1,q-dl),L+e0-ve*(t-q))*Math.min(1,(q-dl)/0.3))):run(v,q-dl), i=0; while(i<l.length-1&&d>l[i])i++; const a=P[i], b=P[i+1], d0=i?l[i-1]:0, u=(d-d0)/Math.max(0.01,l[i]-d0); return [a[0]+(b[0]-a[0])*u,ck(a[1]+(b[1]-a[1])*u,1,FB_W-1)] }} }
    const vel=(f,t)=>{ const a=f(t-0.05), b=f(t+0.02); return [(b[0]-a[0])/0.07,(b[1]-a[1])/0.07] };
    // when it is caught, how deep, and when it had to leave his hand
    /* he feels the man coming off the edge and makes him miss: up into the pocket and across, and the man goes by behind him (Ian, 31 December 2026: "Does the quarterback ever like evade potential sackers in the pocket?"). More often the better his feet and his eye for it; not on a quick throw or a rollout, and the end of the play is the record's */
    const EV=z.how!=="bat"&&!none&&A>2.9&&!(z.con&&FB_CON[z.con.n]&&FB_CON[z.con.n].roll)&&H("ev")<0.3*fbRt3(c,1,0)("poc","agl","elu")-0.05?{t:1.75+0.5*H("ev1"),x:1.5+0.7*H("ev2"),y:(H("ev3")<0.5?-1:1)*(1+0.8*H("ev4"))}:null;
    const arm=qr("arm"), g=z.g, drop=t=>{ const q0=O[0][0], q1=q0<-3?-7.4:-7.2, tb=q0<-3?1.25:1.7; return [hlLerp(q0,q1,hlEase(ck(t/tb,0,1)))+0.8*hlEase(ck((t-tb)/0.6,0,1))+(EV?EV.x*hlEase(ck((t-EV.t-0.05)/0.55,0,1)):0),FB_W/2+0.5*Math.sin(t*1.7+H("q")*6)*ck(t-0.6,0,1)+(roll?roll*hlEase(ck((t-0.9)/2.1,0,1)):0)+(EV?EV.y*hlEase(ck((t-EV.t)/0.5,0,1)):0)] }, roll=z.con&&FB_CON[z.con.n]&&FB_CON[z.con.n].roll&&A>2.2?Math.min(6.5,(A-2)*4)*(z.j>0?(O[z.j][1]<0.5?-1:1):z.con.fl?-1:1):0;
    /* and after it he cannot stop: his pace takes him over the line and a yard and a half past it, less and less of it */
    const slAt=t=>{ const o=C[1]<FB_W/2?-1:1, room=(o<0?C[1]:FB_W-C[1])+z.sl.past, vy=Math.max(3.2,V[1]*o), k=vy/room, q=t-tC, w=(1-Math.exp(-k*q))/k; return [C[0]+V[0]*w*0.8,C[1]+o*vy*w] };
    let OB=0, tC=A, tT=A, air=0, yac=0, tg=null, C=null, V=[6,0], E=null, tf=0.5; const j=z.j;
    if(!none){ const caught=z.how==="catch";
      if(z.at){ tC=z.sl?A-z.sl.T:A; air=z.at[0] } else if(caught){ air=z.lat?ck(g*0.4,4,14):fbAir(z.key,g,A,j); yac=g-air; { /* with grass in front of him he sprints. Half a second and then six metres a second was a jog all the way to the end zone (31 December 2026, Ian: "my receiver just jogged to the endzone rather than sprinted even though a man was by him") */ const r9=fbPass3b.oldYac||z.oy?0:ck((yac-3)/6,0,1), v9=8.7+1.1*fbRt3(c,1,j)("spd"); tC=ck(A-hlLerp(0.45,0.24,r9)-Math.max(0,yac)/hlLerp(6.6,v9,r9),Math.min(1.5,A*0.6),A-0.3) } /* nobody holds it four seconds on a clean pocket: deep or short, it is out by then and the run after it takes the rest */ tC=Math.min(tC,3.7+(Math.max(0,air)+7)/22) } else { air=z.g; tC=A-0.62; if(z.how!=="int"){ /* no route is faster than his legs: it gets there later, or not as deep */ const v=top(j,fbRt3(c,1,j)), x0=S(j)[0], d0=0.12+(j===1||x0<-3?0.35*H("td"):0); tC=ck((air-x0)/v+TAU+d0,tC,Math.max(tC,A-0.45)); air=Math.min(air,x0+run(v,tC-d0)) } }
      if(z.sl){ /* 60.9: caught at the sideline. He takes his man in off his line, breaks and comes out to it flat, so that he is there to be reached with room for a step or two and no more */
        const s=S(j), o=s[1]<FB_W/2?-1:1, v=top(j,fbRt3(c,1,j)), dx=air-s[0], lat=Math.min(5.5,Math.max(3.5,dx*0.42)); tg=mk([s,[s[0]+dx*0.5,s[1]-o*lat*0.45],[s[0]+dx*0.86,s[1]-o*lat],[air,z.at[1]]],v,tC,0.12) }
      else tg=route(j,air,tC,"t",z.at?z.at[1]:null);
      /* and nobody covers the last of it faster than a man can run: where the route left him seventeen yards short with half a second to go he sets off sooner (27 December 2026) */
      { const N=Math.max(2,Math.round(tC/0.05)), T=Array.from({length:N+1},(_,i)=>tg.at(tC*i/N)), D=[0], VM=10.6; let top9=0; for(let i=1;i<=N;i++){ const e=hyp(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]); top9=Math.max(top9,e*N/tC); D.push(D[i-1]+e) }
        if(top9>VM+0.6){ const at0=tg.at, L=D[N]; tg=Object.assign({},tg,{at:t=>{ if(t>=tC)return at0(t); const u=ck(t/tC,0,1)*N, i=Math.min(N-1,Math.floor(u)), d=Math.max(D[i]+(D[i+1]-D[i])*(u-i),L-VM*(tC-t)); let k=0; while(k<N-1&&D[k+1]<d)k++; const w=ck((d-D[k])/Math.max(0.001,D[k+1]-D[k]),0,1); return [T[k][0]+(T[k+1][0]-T[k][0])*w,T[k][1]+(T[k+1][1]-T[k][1])*w] }}) } }
      C=tg.at(tC); V=vel(tg.at,tC); const q=drop(tC-0.6), dist=hyp(C[0]-q[0],C[1]-q[1]); tf=ck(dist/(18.5+6.5*arm-(dist<12?2:0)),0.32,3); tT=Math.max(0.7,tC-tf); tf=tC-tT;
      if(caught){ const T=A-tC; if(z.sl&&z.sl.o)OB=1; E=z.sl?slAt(A):z.lat?[g,C[1]<FB_W/2?FB_W*0.66:FB_W*0.34]:[z.td?Math.max(g,air+1):g,ck(C[1]+V[1]*T*0.5,2,FB_W-2)];
        /* over the sideline (30 December 2026): one play in seven of a real game ends there, and here none did: the clock said "out of bounds" and he was brought down in the field. A man who catches it going that way, or by the paint, takes it out if his legs get him there */
        if(z.oob&&!z.sl&&!z.td&&(yac>=1.5||z.oob>1)){ const o=C[1]<FB_W/2?-1:1, room=(o<0?C[1]:FB_W-C[1])+0.8, L=hyp(E[0]-C[0],room); if(L/T<(z.oob>1?9.8:8.4)&&(z.oob>1||room<15&&V[1]*o>-1.5&&H("oob")<(room<8?0.85:0.55))){ E=[E[0],o<0?-0.8:FB_W+0.8]; OB=1 } } } }
    const YDZ=0.9144, sp=hyp(V[0],V[1])||1, hd=[V[0]/sp,V[1]/sp], left=[-hd[1],hd[0]];
    /* where the hands will be: out in front, over his head, at his knees, a little behind him. The better the passer, the more of them out in front */
    const ac=qr("sac","mac","dac"), u=H("aim")-0.25*(ac-0.5), deep=air>18, qb=(q=>{ const x=q[0]-(C?C[0]:0), y=q[1]-(C?C[1]:0), l=hyp(x,y)||1; return [(x*hd[0]+y*hd[1])/l,(x*left[0]+y*left[1])/l] })(drop(tT)), sd=Math.abs(qb[1])<0.06?(H("sd")<0.5?1:-1):Math.sign(qb[1]);
    /* the ball never goes through him to get to his hands: running away from the passer it comes over the near shoulder, across him it is taken on the passer's side with the chest turned to it */
    const f0=qb[0]>0.5?0.46:qb[0]>-0.4?0.3:0.42, l0=qb[0]>0.5?0.05:qb[0]>-0.4?0.38:0.3, hc=qb[0]<-0.4?(deep?1.62:1.5):1.32;
    let aim=u<(deep?0.62:0.42)?[f0,l0,hc]:u<0.62?[f0*0.8,l0*0.7,2.12]:u<0.76?[f0*0.7,l0*0.6,2.4]:u<0.88&&qb[0]>-0.4?[f0,l0,0.72]:[f0*0.45,l0+0.1,1.45]; aim=[aim[0],aim[1]*sd,aim[2]+0.1*(H("ah")-0.5)]; let AW=false;
    if(z.how==="off"||z.how==="bat"){ const m=0.75+0.9*H("ms"); aim=[[aim[0]+m*1.5,aim[1],aim[2]+0.3],[aim[0]+0.2,aim[1],2.75+m*0.35],[aim[0]+0.4,sd*(0.8+m*0.5),1.2],[aim[0]+m*0.9,aim[1],0.25],null][z.how==="off"?fbMk(z.key):Math.floor(H("mk")*4)]; if(!aim){ /* thrown away: over the paint, by the man it is nominally for */ const o=C[1]<FB_W/2?-1:1, room=(o<0?C[1]:FB_W-C[1])+2.2; aim=[1+hd[1]*o*room*YDZ,left[1]*o*room*YDZ,2.7]; AW=!fbPass3b.oldAw } }
    const YD=YDZ, B1=C?[C[0]+(hd[0]*aim[0]+left[0]*aim[1])/YD,C[1]+(hd[1]*aim[0]+left[1]*aim[1])/YD]:null, h0=2.05, h1=aim[2];
    const toward=(p,q,m)=>{ const d=hyp(q[0]-p[0],q[1]-p[1]); return d<=m?q:[p[0]+(q[0]-p[0])*m/d,p[1]+(q[1]-p[1])*m/d] };
    // the men who are not thrown to run their routes too, and turn back to the ball once it is gone
    for(let k=1;k<6;k++)if(k!==j||none)R[k]=con?idle(k):route(k,[0,1.5+4*H("x1"),5+14*H("x2"),5+14*H("x3"),4+9*H("x4"),3+8*H("x5")][k],2.2+1.1*H("rt"+k),"r"+k);
    const offAt=(k,t)=>{ if(k===0)return drop(Math.min(t,none?t:tT+0.2)); if(k===j&&!none){ if(t<=tC)return tg.at(t); if(z.sl)return slAt(t); if(E&&t>A){ const T=Math.max(0.05,A-tC), cr=z.td?1.4:OB?3:5.5, w=(1-Math.exp(-(t-A)*cr))/cr/T; return [E[0]+Math.max(0.5,E[0]-C[0])*0.7*w,ck(E[1]+(E[1]-C[1])*0.5*w,OB?-1.9:1,OB?FB_W+1.9:FB_W-1)] } if(!E){ const w=1-Math.exp(-(t-tC)*2.2); return [C[0]+V[0]*w/2.2,ck(C[1]+V[1]*w/2.2,1,FB_W-1)] }
        const T=Math.max(0.05,A-tC), q=ck((t-tC)/T,0,1), m0=[V[0]*T,V[1]*T], m1=[Math.max(0.5,E[0]-C[0])*0.7,(E[1]-C[1])*0.5], a=2*q*q*q-3*q*q+1, b=q*q*q-2*q*q+q, d=-2*q*q*q+3*q*q, e=q*q*q-q*q; return [0,1].map(i=>a*C[i]+b*m0[i]+d*E[i]+e*m1[i]) }
      if(k>5)return null; const t0=tT+0.3; if(t<=t0)return R[k].at(t); const p=R[k].at(t0), v=vel(R[k].at,t0), w=(1-Math.exp(-(t-t0)*2.4))/2.4, to=E||B1||p, l=hyp(to[0]-p[0],to[1]-p[1])||1, m=Math.min(l*0.5,3.6*Math.max(0,t-t0-0.3)); return [p[0]+v[0]*w+(to[0]-p[0])/l*m,ck(p[1]+v[1]*w+(to[1]-p[1])/l*m,1,FB_W-1)] };
    /* coverage: man or zone by the call. The corners have the two wide men, the backers and the nickel the inside ones, the safeties are deep */
    let hk=z.hk; const wideT=j===2||j===3, zone=!none&&!wideT?true:H("zn")<(z.zn==null?0.4:z.zn), mine={7:2,8:3}, sD=k=>[D[k][0]+(k<7?0.9:0),D[k][1]*FB_W]; { const L=[4,5,1], B=[4,5,6]; L.forEach(m=>{ let bk=null, bd=99; B.forEach(b=>{ if(mine[b]!=null)return; const d=Math.abs(sD(b)[1]-S(m)[1]); if(d<bd){ bd=d; bk=b } }); if(bk!=null)mine[bk]=m }) }
    /* who plays the ball: the man named for it when he broke it up or picked it; else the one who can get there */
    if(!none&&z.how!=="pbu"&&z.how!=="int"){ let bd=99; [4,5,6,7,8,9,10].forEach(k=>{ const p=sD(k), d=hyp(p[0]-C[0],p[1]-C[1])-(k===z.hk?(fbRotOn()?FB99.wide*(wideT?1:0):4.5):0)+(fbRotOn()&&!wideT&&(k===7||k===8)?FB99.in:0)-(mine[k]===j&&!zone?(fbRotOn()&&k>6?FB99.man:7):0)-(k>8&&C[0]>4?3.5:0)+(k<7?C[0]>8?3.5:1:0); /* the safeties have the middle past the backers */ if(d<bd){ bd=d; hk=k } }); if(z.hkF!=null)hk=z.hkF }
    const tr=fbRt3(c,1,none?2:j), dr=fbRt3(c,0,hk), adv=tr("sep","rte","rls","spd")-dr("mcv","cls","rrc","spd"), ty=C&&C[1]<FB_W/2?1:-1; const gu=H("gap"); /* the league's own numbers: 4.2 yards of room less 0.13 for every yard of depth, and one throw in six into a tight window */ let gap=ck((4.4-0.127*Math.max(0,air))*(0.36+1.22*gu)+4*adv,0.62,7.5); if(z.how==="catch")gap=Math.min(gap,0.9+5.2*(A-tC)); if(z.how==="pbu"||z.how==="int")gap=0.78+0.15*H("gp"); if(z.sl)gap=1.0+0.7*H("gp"); /* tight enough that it had to be put out there */
    /* he comes at it from the passer's side when he has read it, else from behind the man or beyond him */
    const own2=z.how==="pbu"||z.how==="int"||H("ga")<0.5, cs=C?(()=>{ const a=own2?[qb[0]*0.75+0.25,qb[1]*0.9+sd*0.35]:[-0.75*H("gb"),(H("gc")<0.5?1:-1)*0.8], x=a[0]*hd[0]+a[1]*left[0], y=a[0]*hd[1]+a[1]*left[1], l=hyp(x,y)||1; return [x/l,y/l] })():[0,0];
    const cover=(k,t)=>{ const s=sD(k), w=fbRt3(c,0,k), m=mine[k], lag=0.14+0.26*(1-w("mcv","agl","spd"))+0.12*H("lg"+k);
      if(k>8){ const b=s[1]<FB_W/2?-1:1, d=ck(t/2.4,0,1), q=[s[0]+4.5*hlEase(d),s[1]+b*2*hlEase(d)]; return q }
      if(m==null||zone){ const deep=k>6?7:k===5?9:6.5, yy=k>6?hlLerp(s[1],FB_W/2,0.3):hlLerp(s[1],FB_W/2,0.05), d=hlEase(ck(t/1.7,0,1)); return [hlLerp(s[0],deep+H("zd"+k)*2,d),yy===s[1]?s[1]:hlLerp(s[1],yy,d)] }
      const p=offAt(m,Math.max(0,t-lag)), e=hlEase(ck((t-0.2)/1.5,0,1)), on=[p[0]+0.5,p[1]+(p[1]<FB_W/2?1:-1)*0.9]; return [hlLerp(Math.max(s[0]+1.4*ck(t,0,1),on[0]),on[0],e),hlLerp(s[1],on[1],e)] };
    /* the man on the ball: where he will be when it gets there, as near as his legs allow, and the way there. He reads it and drives on it; before
       that he is in his coverage, never so far off that he could not have made it */
    const VD=7.4+1.3*dr("spd","acl"), M0=C?[C[0]+cs[0]*gap,C[1]+cs[1]*gap]:null, s0=none?null:sD(hk), MK=C?(()=>{ const d=hyp(M0[0]-s0[0],M0[1]-s0[1]), mx=VD*0.94*(tC-0.15); return d>mx&&z.how!=="pbu"&&z.how!=="int"?toward(s0,M0,mx):M0 })():null, inMan=!none&&mine[hk]===j&&!zone;
    const ld=z.how==="pbu"||z.how==="int"?0.36:0.12, lean=t=>toward(MK,cover(hk,t),0.4+VD*Math.max(0,tC+0.12-ld-t)), rd=0.28-0.2*dr("rrc","prc","ins"), t0k=ck(tT+rd-(inMan?0.1:0.55)-(ld-0.12),0.25,tC-0.28-ld);
    const hkAt=t=>{ if(t<t0k)return lean(t); const q=ck((t-t0k)/Math.max(0.2,tC-ld-t0k),0,1); if(inMan){ const a=lean(t), p=offAt(j,t), b=[p[0]+MK[0]-C[0],p[1]+MK[1]-C[1]], w=hlEase(q); return toward(MK,[hlLerp(a[0],b[0],w),hlLerp(a[1],b[1],w)],0.05+VD*1.1*Math.max(0,tC+0.12-ld-t)) } const a=lean(t0k), w=q*(0.75+0.5*q-0.25*q*q); return [hlLerp(a[0],MK[0],w),hlLerp(a[1],MK[1],w)] };
    /* the angle: coming from depth he does not run at the catch, which he would overrun, but at where the man with the ball is going to be, from the moment he reads it to the tackle, slowing to meet him */
    const AN=z.ld&&E&&!z.td?(()=>{ const s0=sD(hk), l0=hyp(E[0]-C[0],E[1]-C[1])||1, V9=VD*0.8, bk=t=>toward(E,cover(hk,t),0.5+V9*Math.max(0,A-0.1-Math.max(t,t0k))), P0=bk(t0k), pv=bk(t0k-0.1), v0=[(P0[0]-pv[0])/0.1,(P0[1]-pv[1])/0.1], T=Math.max(0.35,A-0.03-t0k), dx=P0[0]-E[0], dy=P0[1]-E[1], dl=hyp(dx,dy)||1, P1=[E[0]+dx/dl*0.42,E[1]+dy/dl*0.42], v1=[-dx/dl*Math.min(3.2,dl/T),-dy/dl*Math.min(3.2,dl/T)];
      return t=>{ if(t<t0k)return bk(t); if(t>A){ const p=offAt(j,t); return [P1[0]+p[0]-E[0],P1[1]+p[1]-E[1]] } const q=Math.min(1,(t-t0k)/T), a=2*q*q*q-3*q*q+1, b=(q*q*q-2*q*q+q)*T, d=1-a, e=(q*q*q-q*q)*T; let x=a*P0[0]+b*v0[0]+d*P1[0]+e*v1[0], y=a*P0[1]+b*v0[1]+d*P1[1]+e*v1[1]; const p=offAt(j,t), g=hyp(x-p[0],y-p[1]); if(g<0.62&&t<A-0.15){ const w=(0.62-g)/(g||1); x+=(x-p[0])*w; y+=(y-p[1])*w } return [x,y] } })():null;
    const def0=(k,t)=>{ if(AN&&k===hk)return AN(t); if(!none&&k===hk&&t<=tC)return hkAt(t); if(none||t<=tT-0.05)return cover(k,t); const react=0.28-0.2*fbRt3(c,0,k)("rrc","prc","ins");
      if(k===hk){ if(t<=tC)return hkAt(t);
        const p=offAt(j,t), o=[MK[0]-C[0],MK[1]-C[1]]; if(!E)return [p[0]+o[0],p[1]+o[1]]; const w=z.td?0:hlEase(ck((t-tC)/Math.max(0.2,A-tC),0,1)); return [p[0]+hlLerp(o[0],0.45,w)-(z.td?0.9*ck(t-tC,0,1.6):0),p[1]+hlLerp(o[1],0.25*(o[1]<0?-1:1),w)] }
      const t0=tT+react+0.1, a=cover(k,Math.min(t,t0)); if(t<t0)return a; const q=(E&&t>tC?offAt(j,Math.min(A,t+0.35)):B1), n=(k*2.4)%6.28, rg=2.2+0.5*(k%3); return toward(a,[q[0]+Math.cos(n)*rg,q[1]+Math.sin(n)*rg],(air>=18?8.8:7.4)*(t-t0)*ck((t-t0)/0.5,0.2,1)+(E&&t>tC?(z.td?fbPass3b.oldYac?5:8:3)*(t-tC):0)) };
    /* and his legs are his own: he goes where that asks as fast as he can run and no faster (a man sent to break it up or pick it gets there) */
    let DT=null; const DL={}; const defAt=(k,t)=>{ if(k!==hk&&t>0){ /* the rest broke on the ball at 24 miles an hour */ let Q=DL[k]; if(!Q){ const w=fbRt3(c,0,k)("spd","acl"), far=z.g>=15||z.td, lng=!none&&air>=18, bs=lng?tT+0.2:z.td&&!fbPass3b.oldYac?tT+0.35:tC+0.2 /* (31 December 2026: and on a catch that scores, where he sprints now) */ /* a deep ball hangs two seconds and they are all at a sprint from the throw, caught or not */, cp=far||lng?7+1.5*w:(k<7?6.6:7.1)+1.4*w, ac=9+3*w; /* and at full pace only when there is a long way to go: a linebacker is over sixteen miles an hour for half a second five times a game (docs/REAL-MOVEMENT-DATA.md), and here all of them were on one pass in three */ let p=def0(k,0), v=[0,0]; Q=DL[k]=[p]; for(let i=1;i<=(A+2)/0.05;i++){ const q=def0(k,i*0.05), dx=q[0]-p[0], dy=q[1]-p[1], d=hyp(dx,dy), sp=Math.min(cp+(i*0.05>tC&&z.td?(fbPass3b.oldYac?2.2:3.4):far||lng?1.3:0.2)*ck((i*0.05-bs)/0.6,0,1),d/0.12,Math.sqrt(2*ac*d)+0.4), wx=d>1e-6?dx/d*sp:0, wy=d>1e-6?dy/d*sp:0; let ax=wx-v[0], ay=wy-v[1]; const a=hyp(ax,ay), m=ac*0.05; if(a>m){ ax*=m/a; ay*=m/a } v=[v[0]+ax,v[1]+ay]; p=[p[0]+v[0]*0.05,p[1]+v[1]*0.05]; Q.push(p) } }
        const q=Math.min(Q.length-1.001,t/0.05), i=Math.floor(q), u=q-i; return [Q[i][0]+(Q[i+1][0]-Q[i][0])*u,Q[i][1]+(Q[i+1][1]-Q[i][1])*u] } if(none||t<=0)return def0(k,t); if(!DT){ const p0=def0(k,0), need=z.how==="pbu"||z.how==="int"?hyp(M0[0]-p0[0],M0[1]-p0[1])/Math.max(0.3,tC-0.1-ld):0, st=Math.max(VD*1.04,need)*0.05; DT=[p0]; if(z.how==="catch"){ /* he has weight: he cannot stop and turn in one step */ const w=fbRt3(c,0,k)("agl","acl"), ac=8.4+3*w; let p=p0, v=[0,0]; for(let i=1;i<=(A+2)/0.05;i++){ const t9=i*0.05; if(t9<=tC-0.05){ const n=toward(p,def0(k,t9),st*ck(t9/0.45,0.25,1)); v=[(n[0]-p[0])/0.05,(n[1]-p[1])/0.05]; p=n; DT.push(p); continue } const q=def0(k,t9+0.1), dx=q[0]-p[0], dy=q[1]-p[1], d=hyp(dx,dy), sp=Math.min(VD*1.04*ck(t9/0.45,0.25,1),d/0.1,Math.sqrt(2*ac*d)+1.2); let ax=(d>1e-6?dx/d*sp:0)-v[0], ay=(d>1e-6?dy/d*sp:0)-v[1]; const a=hyp(ax,ay), m=ac*0.05; if(a>m){ ax*=m/a; ay*=m/a } v=[v[0]+ax,v[1]+ay]; p=[p[0]+v[0]*0.05,p[1]+v[1]*0.05]; DT.push(p) } } else for(let i=1;i<=(A+2)/0.05;i++)DT.push(toward(DT[i-1],def0(k,i*0.05),st*ck((i*0.05)/0.45,0.25,1))); if(z.how==="catch"){ /* a man coming up at the catch cannot turn and go the other way in one step: he bends into it over half a second */ const D0=DT, N=D0.length-1; DT=D0.map((p,i)=>{ const m=Math.min(6,i,N-i); let x=0,y=0; for(let q=i-m;q<=i+m;q++){ x+=D0[q][0]; y+=D0[q][1] } return [x/(2*m+1),y/(2*m+1)] }) } }
      const q=Math.min(DT.length-1.001,t/0.05), i=Math.floor(q), a=DT[i], b=DT[i+1], u=q-i; return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u] };
    /* the ball: [down the field, across, its height in metres]; after it is missed it falls, bounces and lies there */
    const gy=5, fall=(h,vy,t)=>{ let y=h, v=vy, q=t; for(let n=0;n<4;n++){ const T=(v+Math.sqrt(v*v+4*4.9*Math.max(0,y-0.12)))/9.8; if(q<=T)return y+v*q-4.9*q*q; q-=T; y=0.12; v=Math.abs(v-9.8*T)*0.42; if(v<0.8)return 0.12 } return 0.12 };
    /* thrown away (31 December 2026, play test): over the paint is up to twenty-five yards past the man it is nominally for, and it was given his flight time to get there: 96 miles an hour, where the hardest throw ever timed is about 60. It takes the time a throw of its own length takes */
    const tf9=AW?Math.max(tf,hyp(B1[0]-drop(tT)[0],B1[1]-drop(tT)[1])/24):tf, tC9=tT+tf9;
    const apex=tf9<0.9?gy*tf9*tf9/4:4.9*tf9*tf9/4*0.92;
    /* one pick in four or so comes off somebody's hands: it is on him, goes up in the air off his fingers, and the other man is under it (30 December 2026) */
    const TP=z.how==="int"&&!none&&H("tip")<0.26&&tf>0.75?(()=>{ const t=tC-0.6, p=offAt(j,t), hd9=hyp(B1[0]-p[0],B1[1]-p[1]); return hd9<7&&t-tT>0.3?{t,p:[p[0]+(B1[0]-p[0])*0.12,p[1]+(B1[1]-p[1])*0.12,2.05]}:null })():null;
    /* he doesn't get it cleanly: up off his hands, half a yard of air, and he has it at the second try (30 December 2026) */
    const JG=z.how==="catch"&&!none&&!z.hail&&A-tC>0.95&&h1<1.75&&H("jug")<0.08*(1.6-fbRt3(c,1,j)("rrc"))?tC+0.5:0;
    /* a thrown ball goes in a straight line across the field. It was straight on the flat chart, which spaces the men by the ball wider than they stand, so over the middle of the real field it bent, by up to fifteen degrees (31 December 2026, Ian: throws "swerving in weird ways") */
    const acr=(a,b,k)=>typeof M3!=="undefined"&&M3.rec&&!fbPass3b.bent?FB_W*fbFlat(hlLerp(fbTrue(a/FB_W),fbTrue(b/FB_W),k)):hlLerp(a,b,k), l3=(a,b,k,i)=>i===1?acr(a[1],b[1],k):hlLerp(a[i],b[i],k);
    let BT=null; const ballAt=t=>{ const q=drop(tT); if(TP&&t>tT&&t<=tC){ if(t<=TP.t){ const k=(t-tT)/(TP.t-tT), a=[q[0]+0.5,q[1]+0.2,h0], f1=TP.t-tT; return [0,1,2].map(i=>l3(a,TP.p,k,i)+(i===2?4.9*f1*f1*0.92*k*(1-k):0)) } const k=(t-TP.t)/(tC-TP.t); return [hlLerp(TP.p[0],B1[0],k),acr(TP.p[1],B1[1],k),hlLerp(TP.p[2],h1,k)+4*1.15*k*(1-k)] } if(BT&&t>tT){ const b=BT, s=t-b.t, a=[q[0]+0.5,q[1]+0.2,h0]; if(s<=0){ const k=ck((t-tT)/(b.t-tT),0,1); return [0,1,2].map(i=>l3(a,b.p,k,i)) } const e=(1-Math.exp(-s*1.1))/1.1; return [b.p[0]+(H("bx")*3.4-1.2)*e,ck(b.p[1]+(H("by")<0.5?-1:1)*(0.8+1.8*H("bz"))*e,0,FB_W),fall(b.p[2],1.6+3*H("bv"),s)] } if(t<=tC9){ const k=ck((t-tT)/tf9,0,1); return [hlLerp(q[0]+0.5,B1[0],k),acr(q[1]+0.2,B1[1],k),hlLerp(h0,h1,k)+4*apex*k*(1-k)] }
      if(z.how==="catch"){ const p=offAt(j,t), w=1-hlEase(ck((t-tC-0.06)/0.34,0,1)), y9=JG&&t<JG?4*0.62*((t-tC)/0.5)*(1-(t-tC)/0.5):0, x9=JG?[H("jx")*0.5,(H("jy")-0.5)*0.9].map(v=>v*Math.sin(Math.PI*ck((t-tC)/0.5,0,1))):[0,0]; return [p[0]+(B1[0]-C[0])*w+x9[0],p[1]+(B1[1]-C[1])*w+x9[1],h1+y9-(JG?0.25*hlEase(ck((t-tC)/0.5,0,1)):0)] } const s=t-tC9, f=[(B1[0]-q[0])/tf9,(B1[1]-q[1])/tf9], fl=hyp(f[0],f[1])||1, sl=(v,d)=>v*(1-Math.exp(-s*d))/d; if(z.how==="off"){ /* it runs down as it nears the benches: it hit a wall a yard over the line and slid along it */ const vy=f[1]*0.8, rm=Math.max(1,(vy<0?B1[1]:FB_W-B1[1])+8), k9=fbPass3b.oldAw?1.7:Math.max(1.7,Math.abs(vy)/rm), y9=B1[1]+sl(vy,k9); return [B1[0]+sl(f[0]*0.8,k9),fbPass3b.oldAw?ck(y9,-1,FB_W+1):y9,fall(h1,(h1-h0)/tf9-4*apex/tf9,s)] }
      if(z.how==="pbu"){ const sx=cs[0]*-1, sy=cs[1]*-1; return [B1[0]+sl(sx*3.2+f[0]/fl*1.6,1.3),ck(B1[1]+sl(sy*3.2+f[1]/fl*1.6,1.3),0,FB_W),fall(h1,1.2+1.8*H("pp"),s)] }
      return [B1[0]+sl(V[0]*0.45+f[0]/fl*0.8,1.6),B1[1]+sl(V[1]*0.45+sd*0.8,1.6),fall(h1,0.9*H("pp"),s)] };
    const R9={ev:EV&&tT>EV.t+0.35?EV:null,ob:OB,ff:con&&con.ff?1:0,pa:con&&FB_CON[con.n].pa&&O[1][0]<-3&&tT>1.15?1:0,con:con&&con.n,A,tT,tC,tf,air,C,V,gap,none,hk,j,how:z.how,bat:b=>{ BT=b },offAt,defAt,ballAt,tp:TP?TP.t:0,jg:JG,aim,adv,VD,rat:[ac,fbRt3(c,1,j||2)("spd"),fbRt3(c,0,hk)("mcv")]}; return R9 }
  /* ---- the trench in the 3D view (22 December 2026) ----
     The flat view holds the two lines 2.3 yards apart so its dots can be told from each other, so in 3D nobody ever touched the man he was
     blocking. Here every rusher has his blocker, they meet a body's width apart and stay locked till one of them wins: on a pass the blocker
     keeps himself between his man and the passer and gives ground as he is pushed; on a run he turns his man away from where the runner is
     going. The fifth man helps, or climbs to a backer. Who wins, by how much and when is the two men's ratings; how far the pile moves is also the
     play's own gain. Nobody comes free in time to touch a passer who got the ball away. On a run the receivers, the end and the lead back block too.
     Yards from the line of scrimmage; across, TRUE yards from the middle (the picture's splits, fbTrue), seconds from the snap */
  const FB_WM=48.8, fbTrue=p=>m3Split((p-0.5)*FB_WM)/0.9144, fbFlat=y=>{ const z=y*0.9144, s=z<0?-1:1, a=Math.abs(z); let lo=a, hi=a/0.56+0.01; for(let i=0;i<16;i++){ const m=(lo+hi)/2; if(m3Split(m)<a)lo=m; else hi=m } return s*(lo+hi)/2/FB_WM+0.5 };
  /* the runner: to the back's meeting with the passer, to the hole, and up the field, at one man's running pace */
  /* who brings the runner down: a backer near the line, a safety once he is well clear of it, and on a long one a man coming across on an angle, the far safety or the corner (the middle backer made every one) */
  const fbTk=(key,g,yL)=>{ const h=(strHash("tk|"+key)>>>0)%100; if(g<=5&&h>=48)return yL<-1.5?h%2:yL>1.5?2+h%2:1+h%2; /* a lineman comes off his block and has him */ return g>=14?(h<55?(yL<0?10:9):(yL<0?7:8)):g>=10?(yL<0?9:10):g>=4&&h%10<5?(yL<0?9:10):yL<-1.5?(h%20<13?4:5):yL>1.5?(h%20<13?6:5):h%20<9?5:h%20<15?4:6 };
  function fbRun3(z){ const A=z.A, g=z.g, y0=fbTrue(z.st[1]), yL=fbTrue(z.lane), q0=z.q0, k=z.keep, P=[[z.st[0],y0]], snk=k&&z.snk, sd=yL<0?-1:1, tH=k&&!snk&&!fbRun3.old&&A>1.5?0.62:0; /* the passer who keeps it: he holds it in the back's belly, pulls it out and goes for the edge; a sneak goes straight in behind the centre */
    const CN=!k&&FB_RUN[z.con]||{}, behind=z.st[0]<q0-1, JT=CN.jet, D9=JT&&JT>1; if(CN.jab&&g<25)P.push([z.st[0]+(behind?0.7:0.2),y0-sd*0.9]);
    if(JT){ if(D9)P.push([Math.min(-6.4,q0-1.6),y0*0.62]); P.push(JT===3?[Math.min(-5.6,q0-0.8),-sd*4.2]:[q0<-3?q0+(D9?-1.1:0.8):q0-1.2,-sd*0.3]); P.push([Math.max(-4.6,q0-1.5),sd*4.6]) } else if(!k)P.push(CN.toss?[z.st[0]+1,y0+sd*3.4]:[q0-(behind?0.9:0.2),(y0<0?-1:1)*(Math.abs(y0)<0.4?0:0.55)]); if(tH){ P.push([Math.max(q0-0.7,-5.5),sd*2.2]); if(g<=0.4)P.push([g,sd*(5.6+Math.min(1.5,-g*0.2))]); else P.push([0.4,sd*6.6]) } else if(snk)P.push([Math.min(0.2,g-0.2),0.35*sd]); else P.push([Math.min(0.4,g-0.2),yL]); const out=(yL<0?-1:1)*Math.min(5,Math.max(0,g-3)*0.18); if(g>0.5)P.push([g,(tH?sd*6.6:snk?0.35*sd:yL)+out]);
    /* round the end and out: he has the corner, and the sideline takes him */ let ob=0; if(z.oob&&!z.td&&!snk&&P.length>1&&(z.oob>1||g>=3)){ const e=P[P.length-1], b=P[P.length-2], w=Math.abs(e[1]), room=27.4-w; if(z.oob>1||w>5.5&&((strHash("rob|"+z.g+"|"+z.lane+"|"+A)>>>0)%100)<80){ let l0=0; for(let i=1;i<P.length-1;i++)l0+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); if((l0+Math.hypot(e[0]-b[0],27.4-Math.abs(b[1])))/Math.max(0.5,A-0.5)<(z.oob>1?9.6:8.6)){ e[1]=(e[1]<0?-1:1)*27.4; ob=1 } } }
    const l=[]; let L=0; for(let i=1;i<P.length;i++){ L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); l.push(L) } const TAU=JT===1?0.06:0.4, dl=JT===1?0:tH||(CN.dl&&A>2.3?CN.dl:0.08), mI=D9||CN.jab&&g<25?1:0, run=t=>t<=0?0:t-TAU*(1-Math.exp(-t/TAU)), v=L/Math.max(0.3,run(A-dl));
    const n=P.length, ex=P[n-1][0]-P[n-2][0], ey=P[n-1][1]-P[n-2][1], el=Math.hypot(ex,ey)||1, cr=z.td?1.4:ob?4:5.5;
    let LX=0, TL=0, v1=v, v2=v; const B=!k&&!JT&&g>0.6&&!fbRun3.old; if(B){ TL=A-fbRunL(g); for(let i=1;i<n;i++){ const a=P[i-1], b=P[i], m=Math.hypot(b[0]-a[0],b[1]-a[1]); if(b[0]>=0){ LX+=m*Math.max(0,-a[0])/Math.max(0.01,b[0]-a[0]); break } LX+=m } v1=LX/Math.max(0.3,run(TL-dl)); const E=0.3*(1-Math.exp(-(A-TL)/0.3)); v2=Math.max(1.5,(L-LX-v1*E)/Math.max(0.05,A-TL-E)) }
    const gone=t=>{ if(!B||t<=TL)return v1*run(t-dl); const q=t-TL, E=0.3*(1-Math.exp(-q/0.3)); return LX+v2*(q-E)+v1*E }, vE=B?v2+(v1-v2)*Math.exp(-(A-TL)/0.3):v;
    const at=t=>{ if(t>A){ const w=vE*(1-Math.exp(-(t-A)*cr))/cr; return [P[n-1][0]+ex/el*w,P[n-1][1]+ey/el*w] } const d=Math.min(L,gone(Math.min(t,A))); let i=0; while(i<l.length-1&&d>l[i])i++; const d0=i?l[i-1]:0, u=(d-d0)/Math.max(0.01,l[i]-d0); return [P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u] };
    let tG=0; if(!k)while(tG<A*(D9?0.75:0.5)&&gone(tG)<l[mI]-0.35)tG+=0.02; return {ob,at,tG,toss:CN.toss?[Math.max(0.12,tG-0.42),tG]:null,rev:JT===3?1:0,b1:JT?(s1=>t=>{ /* the back: into the line as if he had it, or, on the reverse, he does have it and brings it to the receiver */ const Q=JT===3?[[0,s1],[0.55,[q0-0.9,-sd*0.5]],[Math.max(0.9,tG),[P[mI+1][0]+0.5,P[mI+1][1]+sd*0.5]],[Math.max(0.9,tG)+0.9,[P[mI+1][0]+1.4,-sd*8]]]:[[0,s1],[0.7,[q0-1,-sd*0.9]],[1.5,[-1.3,-sd*1.7]]]; let i=0; while(i<Q.length-2&&t>Q[i+1][0])i++; const u=Math.max(0,Math.min(1,(t-Q[i][0])/(Q[i+1][0]-Q[i][0]))), a=Q[i][1], b=Q[i+1][1]; return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u] }):null,yL:tH?-sd*1.1:snk?0:yL,v,tH} }
  /* the passer who takes off: he drops, sees nothing, and goes round the end */
  /* A man misses him (28 December 2026, Ian: "going around players instead of just running straight for a touchdown? Maybe someone dives for him but misses?"). The play names the man who missed; here is where and when. The meeting is
     put where that man can get to at a run, level with the runner and a yard to one side, and the runner's way round is a real cut, five feet and more, and back on to his line after it. Which side is where the man comes from.
     car, man: where each is by time, [yards up the field, TRUE yards across]; a, b: the seconds it may happen between. The gain, the clock and the man are the record's; only the picture moves */
  const FB_MW=1.5;
  function fbMeet(car,man,a,b){ if(!(b>a+0.15))return null; let r=null; for(let t=a;t<=b;t+=0.08){ const p=car(t), q=man(Math.max(0,t-FB_MW)), v=Math.hypot(p[0]-q[0],p[1]-q[1])/FB_MW, z=Math.max(0,v-5.5)+Math.abs(t-a-(b-a)*0.55)*0.4+Math.max(0,9-p[0])*0.45; /* out in the open if he can get there */ if(!r||z<r.z){ const m=man(Math.max(0,t-0.5)); r={z,v,t,p,sd:(m[1]>=p[1]?1:-1)} } } if(!r||r.v>9.6)return null; r.to=[r.p[0]+0.9,r.p[1]+r.sd*0.75]; return r }
  const fbWide=m=>m.to[1]+(typeof M3!=="undefined"&&M3.rec?m.sd*1.1:0);   // where there is a body to be seen he comes at him from a step farther out: he has to have room to leave his feet
  const fbMeetW=(m,t)=>t>=m.t?1-hlEase(Math.max(0,Math.min(1,(t-m.t-0.6)/2.2))):hlEase(Math.max(0,(t-m.t+FB_MW)/FB_MW)), fbCutW=(m,t)=>{ const u=t-m.t+0.3; return u<=0?0:u<0.55?hlEase(u/0.55):Math.max(0,1-hlEase(Math.min(1,(u-0.55)/1.5))) }, FB_CUT=1.75;
  function fbScr3(z){ const A=z.A, g=z.g, tS=A*0.46, p0=z.q(tS), sd=z.lane<0.5?-1:1, P=[p0,[Math.min(-2.2,g-1),sd*5.4],[Math.max(0.2,Math.min(g,1)),sd*7]]; if(g<=0.2)P.splice(1,2,[g,sd*(4+g*0.2)]); else if(g>1.2)P.push([g,sd*Math.min(17,7.4+g*0.2)]);
    const l=[]; let L=0; for(let i=1;i<P.length;i++){ L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); l.push(L) } const TAU=0.35, run=t=>t<=0?0:t-TAU*(1-Math.exp(-t/TAU)), v=L/Math.max(0.3,run(A-tS)), n=P.length, ex=P[n-1][0]-P[n-2][0], ey=P[n-1][1]-P[n-2][1], el=Math.hypot(ex,ey)||1, cr=z.td?1.4:5.5;
    return {tS,v,at:t=>{ if(t<=tS)return z.q(t); if(t>A){ const w=v*(1-Math.exp(-(t-A)*cr))/cr; return [P[n-1][0]+ex/el*w,P[n-1][1]+ey/el*w] } const d=Math.min(L,v*run(t-tS)); let i=0; while(i<l.length-1&&d>l[i])i++; const d0=i?l[i-1]:0, u=(d-d0)/Math.max(0.01,l[i]-d0); return [P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u] }} }
  /* z: {key, run, A, O, D, g, q (the passer, by time), car (the runner, by time), yL (the hole), tT (when the ball leaves), by (who gets the sack), tk (who makes the tackle), mk (who misses one), full (the rest of the run too)} */
  /* the man who gets the sack (Ian, 31 December 2026: "there is like a delay and the person sacking kind of freezes before the quarterback"): measured, he was beside the passer 0.4 to 0.8 of a second before the sack and stood there. He comes free that much later now, so that he hits him at a run */
  function fbLine3(c,z){ let L=fbLine3a(c,z); if(z.run||z.by==null||fbLine3.oldSk)return L; const id="d"+z.by; for(let n=0;n<6;n++){ const D=t=>{ const a=L.sync(id,t), b=z.q(t); return Math.hypot(a[0]-b[0],a[1]-b[1]) }; let t=z.A; while(t>0.4&&D(t-0.02)<1.15)t-=0.02; const e=D(z.A)>1.3?-0.12:z.A-0.1-t; if(Math.abs(e)<0.07&&D(z.A)<=1.3)break; z.dl=Math.max(-0.5,(z.dl||0)+e*0.85); z.bz=null; L=fbLine3a(c,z) } return L }
  function fbLine3a(c,z){
    const H=n=>((strHash("l3|"+z.key+"|"+n)>>>0)%1000)/1000, ck=(v,a,b)=>v<a?a:v>b?b:v, hyp=Math.hypot, A=z.A, run=z.run, DT=0.04, N=Math.ceil((A+1.7)/DT), D0=run?1.16:1.24, ease=hlEase;
    const S={}, V={}, X={}, B={}; for(let k=0;k<11;k++){ S["o"+k]=k>=6?[-0.9,fbTrue(OFF[k][1])]:[z.O[k][0],fbTrue(z.O[k][1])]; S["d"+k]=k<4?[1.6,fbTrue(z.D[k][1])]:[z.D[k][0]+(k<7?0.9:0),fbTrue(z.D[k][1])] }
    const go=(id,to,cap,acc)=>{ const p=X[id], v=V[id]; let wx=(to[0]-p[0])/0.22, wy=(to[1]-p[1])/0.22; const l=hyp(wx,wy); if(l>cap){ wx*=cap/l; wy*=cap/l } let ax=wx-v[0], ay=wy-v[1]; const a=hyp(ax,ay), m=(acc||13)*DT; if(a>m){ ax*=m/a; ay*=m/a } v[0]+=ax; v[1]+=ay; X[id]=[p[0]+v[0]*DT,p[1]+v[1]*DT] };
    const put=(id,p)=>{ const o=X[id]; V[id]=[(p[0]-o[0])/DT,(p[1]-o[1])/DT]; X[id]=p }, coast=id=>{ const v=V[id], e=Math.exp(-DT*3.2); v[0]*=e; v[1]*=e; X[id]=[X[id][0]+v[0]*DT,X[id][1]+v[1]*DT] };
    // who has whom: the four in order across, each to the blocker nearest him; one of the five is left over
    const dl=[0,1,2,3].sort((a,b)=>S["d"+a][1]-S["d"+b][1]), ol=[6,7,8,9,10].sort((a,b)=>S["o"+a][1]-S["o"+b][1]); let best=9e9, skip=run?0:2; for(let q=run?0:1;q<(run?5:4);q++){ /* on a pass the spare man is one of the middle three: a tackle is always out on the edge */ const L=ol.filter((_,i)=>i!==q), e=L.reduce((s,o,i)=>s+Math.abs(S["o"+o][1]-S["d"+dl[i]][1]),0); if(e<best-0.01){ best=e; skip=q } } if(z.pull&&run)skip=z.yL>0?1:3;
    const line=ol.filter((_,i)=>i!==skip), free=ol[skip], pr=dl.map((d,i)=>{ const o=line[i], w=fbRt3(c,1,o), r=fbRt3(c,0,d), adv=run?w("rbk","dri","str")-r("rdf","shd","str"):w("pbk","anc","lat")-r("rsh","bul","acl"); return {i,o,d,adv,edge:i===0||i===3?1:0,sd:S["d"+d][1]<0?-1:1,shd:r(run?"shd":"rsh"),tc:0,tw:99} });
    const rt=t=>z.car?z.car(t):null, yL=z.yL||0;
    if(run){ // the pile moves with the play, and with who is the stronger; the hole is cut where the runner is going
      const P=ck(z.g<=0?-0.9:z.g<3?0.1+z.g*0.25:z.g<9?0.9+z.g*0.1:2,-1,2.2), hole=z.g<=0?0.55:z.g<3?0.95:1.45; pr.forEach(q=>{ q.tc=0.3+0.06*H("c"+q.i); const y=S["o"+q.o][1]*0.5+S["d"+q.d][1]*0.5; q.y0=y; q.sd=Math.abs(y-yL)<0.1?(H("s"+q.i)<0.5?-1:1):Math.sign(y-yL); q.x1=0.35+P+1.5*q.adv });
      [-1,1].forEach(s=>{ let e=yL+s*hole; pr.filter(q=>q.sd===s).sort((a,b)=>s*(a.y0-b.y0)).forEach(q=>{ q.y1=s*(q.y0-e)>0?q.y0+s*0.2:e; e=q.y1+s*1.3 }) });
      pr.forEach(q=>{ q.M=t=>{ const w=ease(ck((t-q.tc)/1.15,0,1)); return [0.3+(q.x1-0.3)*w,q.y0+(q.y1-q.y0)*w] }; q.u=t=>{ const w=ease(ck((t-q.tc)/0.9,0,1))*(Math.abs(q.y1-yL)<3?0.75:0.35), l=hyp(1,w); return [1/l,q.sd*w/l] };
        let tp=q.tc+0.5; while(tp<A&&rt(tp)[0]<q.M(tp)[0]+(z.g<=1?-1.6:0.7))tp+=0.04; q.tw=tp+0.1+0.55*(1-q.shd)*(q.adv>0?1.3:1);
        if(q.d===z.tk){ const m=q.M(A-0.4), e=rt(A); q.stop=1; q.tw=Math.max(q.tc+0.2,Math.min(q.tw,A-0.3-hyp(m[0]-e[0],m[1]-e[1])/5.2)) } }) }
    else { const tT=z.tT==null?A:z.tT;
      /* a stunt, one pass in five: the tackle goes first, out across the end's man, and the end comes round behind him to the inside (30 December 2026, the realism audit: the four of them always went straight ahead) */
      if(tT>1.9&&!(z.bat>=0)&&H("stn")<0.2){ const e=H("st2")<0.5?0:3, n=e?2:1, a=pr[e], b=pr[n], d9=a.d; a.d=b.d; b.d=d9; a.st=1; b.st=2; [a,b].forEach(q=>{ q.adv=fbRt3(c,1,q.o)("pbk","anc","lat")-fbRt3(c,0,q.d)("rsh","bul","acl") }) }
      pr.forEach(q=>{ const base=S["o"+q.o][1]*0.6+S[(q.st?"o"+q.o:"d"+q.d)][1]*0.4, lose=ck(0.5-q.adv*0.7,0,1); q.tc=q.st===2?1.5:q.st?1.45:q.edge?1.1+0.15*H("c"+q.i):0.5+0.1*H("c"+q.i); /* a horseshoe (27 December 2026; three testers saw a clump): a tackle sets back and out and meets his man three to four yards deep and wider than he lined up (StatsBomb, 2022 pro season), and by the throw he has
           ridden him back level with the passer; the middle three give ground slowly. It was four and a half yards at the tackles against three in the middle, and squeezed from 6.7 yards across to 4.6. A quick throw has a shorter set */
        const qk=ck(tT/2.5,0.7,1), wy=Math.max(3.6,Math.abs(base)+0.95), m0=q.edge?[-(2.05+1.7*lose)*(0.5+0.5*qk),q.sd*wy]:[-0.5,base], m1=q.edge?[-(5.4+1.6*lose)*qk,q.sd*Math.max(3.4,wy-0.1-0.5*lose)]:[-(1.9+2*lose),base];
        if(z.by===q.d&&!fbLine3.oldSk&&q.edge){ /* he is held up in front of the passer, and then gets off it */ m1[0]=Math.max(m1[0],Math.min(-2.6,z.q(A)[0]+3.2)); m1[1]=q.sd*3.3 } if(z.bat===q.d&&q.edge){ /* the end who gets a hand to it has stopped short, in the lane, not run round the passer */ m0[0]=-1.7; m0[1]=q.sd*3.1; m1[0]=-3.1; m1[1]=q.sd*2.6 } q.M=t=>{ const w=(1-Math.exp(-Math.max(0,t-q.tc)/1.25)); return [m0[0]+(m1[0]-m0[0])*w,m0[1]+(m1[1]-m0[1])*w] }; q.u=t=>{ const m=q.M(t), b=z.q(Math.min(t,A)), w=ease(ck((t-0.2)/1.1,0,1)), dx=m[0]-b[0], dy=m[1]-b[1], l=hyp(dx,dy)||1, ux=1+(dx/l-1)*w, uy=dy/l*w, n=hyp(ux,uy)||1; return [ux/n,uy/n] };
        q.tw=tT+0.35+0.3*H("r"+q.i);
        /* 22 December 2026 (Ian: "you never really see defensive linemen go around their guys or get past them"): a rusher beats his man about three
           times in ten, more on the edge and more the better he is. Some go round the outside and are ridden past the passer, deeper than he stands;
           the rest come through and are a step from him as it is thrown. The play still ends as the engine had it */
        if(z.by!==q.d&&H("w"+q.i)<ck((q.edge?0.4:0.26)-q.adv*0.7,0.06,0.75)){ if(q.edge&&H("wd"+q.i)<0.5){ q.wide=1; q.tw=q.tc+0.45+0.45*H("w2"+q.i) } else { const m=q.M(tT-0.6), b=z.q(Math.min(tT,A)); q.tw=Math.max(q.tc+0.4,tT-Math.max(0.3,(hyp(m[0]-b[0],m[1]-b[1])-1.1)/5.4+0.3)+0.25*H("w2"+q.i)) } }
        if(z.ev&&q.edge&&q.sd===-Math.sign(z.ev.y)){ const b=z.q(z.ev.t), m=q.M(z.ev.t-0.5); q.wide=0; q.ev=[b[0]-0.9,b[1]]; q.tw=Math.max(q.tc+0.25,z.ev.t+0.3-Math.max(0.4,(hyp(m[0]-q.ev[0],m[1]-q.ev[1]))/5.6+0.25)) }
        if(z.bat===q.d){ q.tw=tT+0.75; q.wide=0 } if(z.by===q.d){ const m=q.M(A-0.5), b=z.q(A); q.tw=Math.max(q.tc+0.4,A-Math.max(0.55,(hyp(m[0]-b[0],m[1]-b[1])-0.6)/5.4+0.42)+(z.dl||0)); q.sack=1 } }) }
    // the fifth man: he helps where the trouble is, next to him
    const fy=S["o"+free][1], hp=pr.slice().sort((a,b)=>Math.abs(a.y0==null?S["o"+a.o][1]-fy:a.y0-fy)+a.adv-Math.abs(b.y0==null?S["o"+b.o][1]-fy:b.y0-fy)-b.adv)[0], hs=S["o"+hp.o][1]<fy?1:-1, climb=run?0.75+0.25*H("cl"):99;
    /* a pancake: the stronger man finishes him on a good run */
    const pk=run&&z.g>=4?pr.filter(q=>q.adv>0.22&&H("pk"+q.i)<0.25+q.adv)[0]:null; if(pk)pk.pk=Math.min(pk.tw-0.1,1.15);
    // the second level of a run: who has whom
    const two=[]; if(run&&z.full){ const T=[4,5,6].filter(k=>k!==z.tk&&k!==z.mk), take=(o,d)=>{ if(d!=null&&d!==z.tk&&d!==z.mk){ two.push({o,d,on:-1,off:-1}); const i=T.indexOf(d); if(i>=0)T.splice(i,1) } }, near=o=>T.slice().sort((a,b)=>hyp(S["d"+a][0]-S[o][0],S["d"+a][1]-S[o][1])-hyp(S["d"+b][0]-S[o][0],S["d"+b][1]-S[o][1]))[0];
      take("o"+free,z.pull?T.slice().sort((a,b)=>hyp(S["d"+a][0]-2,S["d"+a][1]-yL)-hyp(S["d"+b][0]-2,S["d"+b][1]-yL))[0]:near("o"+free)); [4,5].forEach(k=>{ if(k!==z.j)take("o"+k,near("o"+k)) }); [[2,7],[3,8]].forEach(([o,d])=>{ if(o!==z.j)take("o"+o,d) }) }
    const TR={}, ST={}; Object.keys(S).forEach(id=>{ X[id]=S[id].slice(); V[id]=[0,0]; TR[id]=[S[id].slice()]; ST[id]=[null] });
    const tkEnd=z.car?rt(A):null; let E=null;
    for(let i=1;i<=N;i++){ const t=i*DT, on={}, live=t<=A, tt=live?t:A+(1-Math.exp(-(t-A)*3))/3, r=rt(t), qb=z.q?z.q(t):null;
      pr.forEach(q=>{ const o="o"+q.o, d="d"+q.d; if(t<q.tw&&t<A+0.3&&!(q.pk&&t>q.pk)){ const m=q.M(tt), u=q.u(tt), a=[m[0]-u[0]*D0/2,m[1]-u[1]*D0/2], b=[m[0]+u[0]*D0/2,m[1]+u[1]*D0/2], w=ease(ck(t/q.tc,0,1)), wd=run||!q.edge?w:ease(ck((t-0.2)/(q.tc-0.2),0,1)); /* he goes when he sees the ball go */ put(o,[S[o][0]+(a[0]-S[o][0])*w,S[o][1]+(a[1]-S[o][1])*w]); put(d,[S[d][0]+(b[0]-S[d][0])*wd+(q.st===2?1.7*Math.sin(Math.PI*Math.min(1,wd)):0),S[d][1]+(b[1]-S[d][1])*wd]);
            if(t>q.tc-0.06){ on[o]=["bo"+q.i,q.adv]; on[d]=["bd"+q.i,-q.adv] } else { on[o]=["ao"+q.i,q.adv]; on[d]=["ad"+q.i,-q.adv] } if(q===hp&&t<climb&&!z.pull){ const sx=-u[1]*0.8*hs, sy=u[0]*0.8*hs, h=[a[0]+sx-u[0]*0.05,a[1]+sy-u[1]*0.05], f="o"+free, w2=ease(ck(t/(q.tc+0.25),0,1)); put(f,[S[f][0]+(h[0]-S[f][0])*w2,S[f][1]+(h[1]-S[f][1])*w2]); on[f]=t>q.tc+0.2?["bh"+q.i,q.adv]:["ah"+q.i,q.adv]; E=t } return }
        if(q.pk&&t>q.pk){ const v=V[d]; if(t<q.pk+0.3){ coast(d) } else V[d]=[0,0]; on[d]=["pk",q.pk]; if(!live)coast(o); else go(o,[Math.max(X[o][0],r[0]-3),X[o][1]+(r[1]-X[o][1])*0.2],4.5); return }
        if(!live){ if(q.sack||q.stop){ const b=q.stop?r:z.q(t); go(d,[b[0]+0.45,b[1]],7,18) } else coast(d); coast(o); return }
        if(run){ // off him and after the runner; the blocker goes with the play
          const bh=r[0]-X[d][0]; if(q.stop){ const w=ck((A-t)/0.7,0,1), e=[tkEnd[0]+0.55,tkEnd[1]+(X[d][1]<tkEnd[1]?-0.15:0.15)]; go(d,[e[0]+w*0.3,e[1]],7.4,22) } else go(d,[r[0]-(z.g<=1?0.2:1.2)-(q.i%2)*0.7,r[1]+q.sd*(z.g<=1?1.1:1.3)],5.2+1.2*fbRt3(c,0,q.d)("pur","acl"),9); go(o,bh>1?[r[0]-3.5-q.i*0.6,X[o][1]+(r[1]-X[o][1])*0.35]:X[o],4.6,7); if(t<q.tw+0.5)on[d]=["x",q.tw] }
        else { const gone=t>(z.tT==null?99:z.tT)+0.05; if(q.ev&&!gone){ /* made to miss: he was going for where the passer stood, runs on by, and has to turn */ const past=q.ps||t>z.ev.t+0.3; q.ps=past; const e=q.ev; go(d,past?(t>z.ev.t+0.75?[qb[0]-1.6,qb[1]-q.sd*-1.2]:[e[0]-1.2,e[1]-q.sd*2.2]):[e[0]-0.3,e[1]-q.sd*0.6],past?4.8:6.6,past?10:15); go(o,[X[d][0]+0.6,X[d][1]-q.sd*0.3],4.8,11) } else if(q.wide&&!gone){ const bk=q.bk||X[d][0]<qb[0]-1.2; q.bk=bk; const to=bk?[qb[0]-1.5,qb[1]+q.sd*1.5]:[qb[0]-2.6,qb[1]+q.sd*2.4]; go(d,to,bk?4.6:6.1,12); go(o,[X[d][0]+0.45,X[d][1]-q.sd*0.55],5.6,12) } else if(!gone||q.sack){ const l=hyp(X[d][0]-qb[0],X[d][1]-qb[1])||1, k=q.sack?(fbLine3.oldSk?0.75:-0.6):1.15; /* the sack: through him, not up to him */ go(d,[qb[0]+(X[d][0]-qb[0])/l*k,qb[1]+(X[d][1]-qb[1])/l*k],7,16); go(o,[X[d][0]-0.3,X[d][1]],4.6) } else { const b=z.ball?z.ball(t):[4,0], w=ck((t-z.tT-0.35)/0.6,0,1); go(d,[X[d][0]+(b[0]-X[d][0])*w,X[d][1]+(b[1]-X[d][1])*w],3.4,6); go(o,[X[o][0]+(b[0]-X[o][0])*w,X[o][1]+(b[1]-X[o][1])*w],3,5) } if(t<q.tw+0.45)on[d]=["x",q.tw] } });
      /* a man who gets there as it leaves is beside the passer, never in him */ if(!run&&live)pr.forEach(q=>{ if(q.sack)return; const d="d"+q.d, x=X[d][0]-qb[0], y=X[d][1]-qb[1], l=hyp(x,y), m=z.tT!=null&&t<z.tT?1:0.85; if(l<m){ const u=l>0.01?[x/l,y/l]:[1,0]; X[d]=[qb[0]+u[0]*m,qb[1]+u[1]*m] } });
      { const f="o"+free; if(E!==t){ if(!live)coast(f); else if(!run){ const b=z.ball&&z.tT!=null&&t>z.tT+0.4?z.ball(t):null; go(f,b?[X[f][0]+(b[0]-X[f][0])*0.5,X[f][1]+(b[1]-X[f][1])*0.5]:[Math.min(X[f][0],-1.6),X[f][1]],2.6,6) } else if(!two.length||two[0].o!==f)go(f,[r[0]-2.5,X[f][1]+(r[1]-X[f][1])*0.3],5,8) } }
      if(!run&&z.by>3&&z.by<11){ const d="d"+z.by, b=z.q(t); if(!live)go(d,[b[0]+0.45,b[1]],7,18); else { const bz=z.bz||(z.bz=(()=>{ const m=pr.map(q=>q.M(1.4)[1]).sort((a,c)=>a-c), G=[m[0]-1.7]; for(let i=1;i<4;i++)if(m[i]-m[i-1]>1.9)G.push((m[i]+m[i-1])/2); G.push(m[3]+1.7); const s=S[d], y=G.sort((a,c)=>Math.abs(a-s[1])-Math.abs(c-s[1]))[0], e=z.q(A), l1=hyp(s[0]+0.6,s[1]-y), l2=hyp(e[0]+0.6,e[1]-y); const t0=Math.max(0.08,A-0.55-(l1+l2)/6.2+(z.dl||0)); return {y,t0,v:Math.min(9.4,Math.max(6.6,(l1+l2)/Math.max(0.5,A-0.75-t0)))} })());
          const near=X[d][0]>-0.2; if(t>bz.t0)go(d,near?[-0.9,bz.y]:fbLine3.oldSk?[b[0]+(z.by>6?0.2:0.6),b[1]]:(l=>[b[0]-(X[d][0]-b[0])/l*0.6,b[1]-(X[d][1]-b[1])/l*0.6])(hyp(X[d][0]-b[0],X[d][1]-b[1])||1),bz.v,z.by>6?22:18); else go(d,[S[d][0]-0.4,S[d][1]],2,5) } }
      if(run&&z.full){ const fr={}; two.forEach(q=>{ const d="d"+q.d, o=q.o; if(q.off>0||q.o==="o"+free&&E===t)return; if(q.on<0){ const lead=[X[d][0]+V[d][0]*0.15-0.8,X[d][1]+V[d][1]*0.15]; if(!live)coast(o); else if(z.pull&&o==="o"+free&&X[o][0]<0.2){ /* the guard who pulls: a step back, along the line behind his own men, and up through the hole */ const dy=yL-X[o][1]; go(o,t<0.28?[-2.3,X[o][1]+Math.sign(dy)*0.6]:Math.abs(dy)>0.9?[-2.2,yL]:[1,yL],6.6,15) } else go(o,o==="o5"&&S.o5[0]<-3&&X.o5[0]<0?[0.3,yL]:lead,S[o][0]<-3||o==="o2"||o==="o3"?7.4:6.2,12); if(hyp(X[o][0]-X[d][0],X[o][1]-X[d][1])<1.25&&live){ q.on=t; const l=hyp(X[d][0]-X[o][0],X[d][1]-X[o][1])||1; q.u=[(X[d][0]-X[o][0])/l,(X[d][1]-X[o][1])/l]; q.m=[(X[d][0]+X[o][0])/2,(X[d][1]+X[o][1])/2]; q.w=[(V[o][0]*1.1+V[d][0]*0.9)/2,(V[o][1]*1.1+V[d][1]*0.9)/2]; q.hold=0.9+0.9*H("h"+q.d)+(z.g>8?0.5:0) } fr[o]=1; return }
          if(!live&&t>A+0.3||t>q.on+q.hold){ q.off=t; return } const sd=Math.sign(q.m[1]-r[1])||1, wu=[0.75,sd*0.66]; q.u=[q.u[0]+(wu[0]-q.u[0])*DT*1.6,q.u[1]+(wu[1]-q.u[1])*DT*1.6]; const n=hyp(...q.u)||1; q.u=[q.u[0]/n,q.u[1]/n]; const sp=live?1.1*ck((t-q.on)/0.3,0.3,1):0; const mo=Math.exp(-(t-q.on)*4.5); q.m=[q.m[0]+(q.u[0]*sp+q.w[0]*mo)*DT,q.m[1]+(q.u[1]*sp+q.w[1]*mo)*DT];
          const w=ck((t-q.on)/0.2,0,1), a=[q.m[0]-q.u[0]*D0/2,q.m[1]-q.u[1]*D0/2], b=[q.m[0]+q.u[0]*D0/2,q.m[1]+q.u[1]*D0/2]; put(o,[X[o][0]+(a[0]-X[o][0])*w,X[o][1]+(a[1]-X[o][1])*w]); put(d,[X[d][0]+(b[0]-X[d][0])*w,X[d][1]+(b[1]-X[d][1])*w]); on[o]=["bo"+(10+q.d),0]; on[d]=["bd"+(10+q.d),0]; fr[o]=fr[d]=1 });
        if(z.j===0){ /* the back without it: the fake, through the hole as if he had it; on a sneak he piles in behind */ const y=S.o1[1]<0?-1:1, in1=t>0.12; if(!live&&t>A+0.35)coast("o1"); else if(in1)go("o1",z.keep?(X.o1[0]<S.o0[0]-0.6?[S.o0[0]+0.2,Math.abs(S.o1[1])<0.4?0.75*y:0.65*y]:[Math.max(2.2,X.o1[0]+0.8),yL]):[r[0]-1.3,r[1]*0.8],z.keep?(X.o1[0]>1.5?2.6:6.6):4.6,14) }
        for(let k=2;k<6;k++){ const o="o"+k; if(k===z.j||fr[o])continue; if(!live)coast(o); else if(z.push&&k>3){ /* and they shove him from behind */ go(o,[r[0]-1.2,r[1]+(k===4?0.62:-0.62)],5.2,14) } else go(o,[Math.max(X[o][0],r[0]-2)+1,X[o][1]],5.4,8) }
        const f=rt(Math.min(A,t+0.45)); for(let k=4;k<11;k++){ const d="d"+k; if(fr[d])continue; if(!live){ if(k===z.tk){ go(d,[r[0]+0.45,r[1]],7,18) } else coast(d); continue } const rd=(k<7?0.22:k<9?0.45:0.5)+0.2*(1-fbRt3(c,0,k)("prc","awr")), cap=6.6+2*fbRt3(c,0,k)("spd","pur"); if(t<rd){ go(d,k<7?S[d]:[S[d][0]+0.6,S[d][1]],3,8); continue }
          let tv=0, to=[Math.max(f[0]+(k<7?1.6:k<9?3:5),k<7?1.9:3.4),f[1]+(k<7?0:(S[d][1]<0?-1:1)*(k<9?3.4:1.6))]; if(r[0]>X[d][0]+0.5||z.tk<0&&z.pst&&z.pst[k]){ if(z.tk<0){ /* nobody catches a man who scores: beaten, he is a few yards back and stays there */ (z.pst=z.pst||{})[k]=1; const bk=(k===z.mk?4:2.4)+3*H("bk"+k); to=[r[0]-bk,r[1]+(X[d][1]<r[1]?-1:1)*(1+2.2*H("bw"+k))]; const vr=(p=>hyp(r[0]-p[0],r[1]-p[1])/0.1)(rt(Math.max(0,t-0.1))); to[0]+=vr*0.22; /* a man steering at a moving spot trails it by 0.22 of a second: two yards at a sprint, on top of the gap he was given */ tv=X[d][0]>r[0]-bk?Math.max(2.5,Math.min(cap+1.3,vr*0.88)):Math.min(10.4,Math.max(cap+1.3,vr*(1.08+0.09*fbRt3(c,0,k)("spd","pur")))) /* he sprints, and stays with him by his Speed and Pursuit, 21 miles an hour at most. At the pace of a man closing on a runner the nearest was ten yards behind and losing ground (26 December 2026) */ } else to=[f[0]-1.6,f[1]+(X[d][1]<f[1]?-1.2:1.2)] }
          /* 23 December 2026 (Ian: "sometimes defenders are actually running away from a player with the ball rather than towards him"): once he was through, every free man kept three to five
             yards in front of him, so on a long run they all ran for the goal line ahead of him (88% of the time on runs of ten and more). Now each goes for where he can meet him. The
             man who makes the tackle is on that spot, coming up at him; the others are a stride wide or late, turn as he goes by and give chase */
          else if(r[0]>0.8){ const hv=k===z.tk&&tkEnd; let tau=0.05, P=r; for(;tau<2.6;tau+=0.1){ P=rt(Math.min(A,t+tau)); if(hyp(P[0]-X[d][0],P[1]-X[d][1])<=cap*0.95*tau+0.6)break } const sy=X[d][1]<P[1]?-1:1, off=hv?1.2:k===z.mk?0.6:1.5+1.3*H("po"+k);
            if(z.tk<0&&X[d][0]-r[0]<4.2+1.2*fbRt3(c,0,k)("awr","agl")){ /* 27 December 2026: a man who is about to be run past gathers himself and opens his hips to go with him, sooner for Awareness and Agility. They sprinted at him until he was level, then had to stop and turn, and he was eight yards gone */
              to=[X[d][0]+2.5,P[1]+sy*off]; tv=5.2 }
            else if(hv){ /* he holds his ground and closes on the runner's line until it is time to go, then drives on the spot */ const T=Math.max(0.12,A-t), L=hyp(tkEnd[0]+0.65-X[d][0],tkEnd[1]-X[d][1]), nv=L/Math.max(0.1,T-0.28); if(nv<cap*0.96&&T>0.45){ const y=r[1]+(X[d][1]<r[1]?-1:1)*2.5; to=[X[d][0]-0.4,X[d][1]+ck(y-X[d][1],-1.4,1.4)]; tv=4.6 } else { to=[tkEnd[0]+0.65,tkEnd[1]]; tv=ck(nv*1.05,4,cap*1.18) } } else to=[P[0]-0.9,P[1]+sy*off] }
          else if(k>8)to[0]=Math.max(to[0],Math.min(S[d][0],7.5));
          /* 31 December 2026 (Ian, again: "the defenders shouldn't be running away from the QB runner"): on runs of ten and more the men in front of him gave ground 40 pictures in 100. The man who makes the tackle came up too far too soon
             and had to go back to where it happens: he comes no nearer than two yards past that spot until he drives on it. The others, close in front and in his way, stand and come across at him; they do not go back with him */
          if(!fbLine3.old&&z.tk>=0&&X[d][0]>r[0]+0.5){ if(k===z.tk&&tkEnd){ const lo=Math.min(S[d][0],tkEnd[0]+2.2); if(A-t>0.75&&to[0]<lo)to[0]=lo } else if(r[0]>0.2&&Math.abs(X[d][1]-r[1])<6&&to[0]>X[d][0]-0.3)to[0]=X[d][0]-0.3 }
          if(k===z.tk&&tkEnd){ const mk=[tkEnd[0]+0.65,tkEnd[1]+(X[d][1]<tkEnd[1]?-0.12:0.12)], l=hyp(to[0]-mk[0],to[1]-mk[1]), m=0.05+cap*(r[0]>0.8?0.92:0.52)*Math.max(0,A-(r[0]>0.8?0.34:0.46)-t); if(l>m)to=[mk[0]+(to[0]-mk[0])*m/l,mk[1]+(to[1]-mk[1])*m/l] }
          else { const l=hyp(to[0]-r[0],to[1]-r[1]), mn=k===z.mk?0.7:t>A-0.4?1.3:2; if(l<mn)to=[r[0]+(X[d][0]-r[0])/(hyp(X[d][0]-r[0],X[d][1]-r[1])||1)*mn,r[1]+(X[d][1]-r[1])/(hyp(X[d][0]-r[0],X[d][1]-r[1])||1)*mn] } go(d,to,k===z.tk&&t>A-0.55?Math.min(10.4,cap*1.3):tv||(k===z.tk?cap*1.08:cap),k===z.tk&&t>A-0.6?26:14) } }
      Object.keys(S).forEach(id=>{ TR[id].push(X[id].slice()); ST[id].push(on[id]||null) }) }
    const ix=t=>ck(t/DT,0,N-0.001);
    return {A,pr,free,two,pk,tk:z.tk,run:z.run,full:!!z.full,at:(id,t)=>{ const q=ix(t), i=Math.floor(q), a=TR[id][i], b=TR[id][i+1]||a, u=q-i; return [a[0]+(b[0]-a[0])*u,fbFlat(a[1]+(b[1]-a[1])*u)] },st:(id,t)=>ST[id][Math.floor(ix(t))],sync:(id,t)=>TR[id][Math.floor(ix(t))]} }
  /* how a man in the trench holds himself: who has hold of him, or what he is doing about it */
  function pose3L(L,c,off,k,t,pw){ if(!M3.rec)return; const s=L.st((off?"o":"d")+k,t); if(!s)return; if(pw>=0){ if(s[0]==="pk")m3Pose("pancake",t+pw-s[1]); return } if(s[0]==="x")m3Pose("shed",t-s[1]); else if(s[0]==="pk")m3Pose("pancake",t-s[1]); else { m3Pose("block",Math.atan2(Math.sin(face3(c,off)),Math.cos(face3(c,off)))); m3Lock(s[0],s[1]) } }
  /* one frame of it, in the flat view's own terms (yards of the field, the share of its width) */
  const fbUn=(los,p)=>[los+p[0],p[1]/FB_W];
  /* 27 December 2026 (Ian, 43: "How about hail mary?"): the last heave. Three to one side who run for one spot just over the goal line, a defense that has dropped to meet them, the passer buying time till they are
     nearly there, and the ball coming down in the middle of it. It goes in the place of the ordinary pass plan and answers to the same names; whether it is caught is the engine's */
  const fbHailO=j=>{ const S0=FB_SHAPE["Trips right"], S=j===2?[S0[0],S0[1],S0[3],S0[2],S0[4],S0[5]]:S0, y=S[j]?S[j][1]:0.9, n=S.filter((p,k)=>k>1&&(p[1]-0.5)*(y-0.5)>0).length; return (n>=3?S:S.map(p=>[p[0],1-p[1]])).concat(OFF.slice(6)) };
  const fbHailD=(O,room)=>{ const sd=O.filter((p,k)=>k>1&&k<6&&p[1]>0.5).length>=3?1:-1, y=v=>0.5+v*sd, d=v=>Math.min(v,room*0.72), w=O.map((p,k)=>[p,k]).filter(q=>q[1]>1&&q[1]<6&&(q[0][1]-0.5)*sd>0).sort((a,b)=>(b[0][1]-a[0][1])*sd)[0][0], b=O.slice(2,6).find(p=>(p[1]-0.5)*sd<0)||O[2], z=DEF.map(p=>p.slice());
    z[4]=[d(15),y(sd>0?-0.12:0.27)]; z[5]=[d(22),y(0.05)]; z[6]=[d(15),y(sd>0?0.27:-0.12)]; z[sd>0?8:7]=[d(12),w[1]]; z[sd>0?7:8]=[d(10),b[1]]; z[sd>0?10:9]=[d(31),y(0.3)]; z[sd>0?9:10]=[d(33),y(0.02)]; return z };
  const fbHailT=los=>Math.max(6.1,Math.min(8.4,(103-los)/8.9+0.7));   /* from the snap till it comes down: as long as it takes them to get there */
  function fbHail3(c,z){ const ck=(v,a,b)=>v<a?a:v>b?b:v, H=n=>((strHash("hm|"+z.key+"|"+n)>>>0)%1000)/1000, O=z.O, D=z.D, A=z.A, j=z.j, hit=z.how==="catch", sd=O[j][1]>0.5?1:-1, room=100-z.los, X=hit?room+1.6+1.6*H("x"):Math.min(room+1.6+1.6*H("x"),z.g), Y=FB_W*(0.5+sd*(0.17+0.11*H("y"))), tC=hit?A-0.55:A-1.15, qx=-8.6, qy=FB_W/2+sd*1.6, fl=ck(Math.hypot(X-qx,Y-qy)/17.8,1.8,3.35), tT=Math.max(1.6,tC-fl), tf=tC-tT, YD=0.9144;
    const go=(s,e,ta,t,dl)=>{ const T=ta-dl, q=t-dl, L=Math.hypot(e[0]-s[0],e[1]-s[1])||1, v=L/Math.max(0.5,T-0.42-0.24), a=Math.max(0,T-0.6); let d=q<=0?0:v*(Math.min(q,a)-0.42*(1-Math.exp(-Math.min(q,a)/0.42))); if(q>a){ const u=Math.min(1,(q-a)/0.6); d+=v*0.6*(u-0.4*u*u)+(q>T?0.2*v*0.3*(1-Math.exp(-(q-T)/0.3)):0) } const u=d/L, b=Math.sin(Math.PI*ck(u,0,1))*(Math.abs(e[1]-s[1])>6?-0.06:0); return [s[0]+(e[0]-s[0])*u,ck(s[1]+(e[1]-s[1])*ck(u+b,0,1.05),1,FB_W-1)] };
    const pk=[2,3,4,5].filter(k=>(O[k][1]-0.5)*sd>0&&k!==j), at={}, st=(P,k)=>[P[k][0],P[k][1]*FB_W]; at[j]=[X,Y]; pk.forEach((k,i)=>at[k]=[X+[-1.7,0.9][i%2],Y+[1.35,-1.75][i%2]*sd]); [2,3,4,5].forEach(k=>{ if(!at[k])at[k]=[X-7,Y-sd*17] });
    const cb=sd>0?8:7, sf=sd>0?10:9, fs=sd>0?9:10, hk=z.hk>3&&z.hk<11?z.hk:cb, dt={}; dt[cb]=[X-0.5,Y+sd*1.25]; dt[sf]=[X+1.7,Y+sd*0.5]; dt[fs]=[X+0.6,Y-sd*2.9]; dt[5]=[X-2.2,Y-sd*1]; dt[sd>0?6:4]=[X-2.6,Y+sd*2.2]; dt[sd>0?4:6]=[ck(X*0.5,8,26),FB_W/2-sd*3]; dt[sd>0?7:8]=[X-5.4,Y-sd*16]; { const mine=[X+0.72,Y-sd*0.35]; if(dt[hk])dt[hk]=mine }
    const h0=2.05, h1=2.72, qb=t=>{ const q0=O[0][0]; t=Math.min(t,tT); return [hlLerp(q0,-7.6,hlEase(ck(t/1.3,0,1)))+(qx+7.6)*hlEase(ck((t-1.5)/1.2,0,1)),FB_W/2+(qy-FB_W/2)*hlEase(ck((t-1.7)/1.4,0,1))] };
    const offAt=(k,t)=>{ if(k===0)return qb(t); if(k===1)return go(st(O,1),[-4.6,FB_W/2-sd*2.6],1.5,t,0.1); if(k>5)return null; const p=go(st(O,k),at[k],k===j?tC:tC-0.25-0.2*H("o"+k),t,0.12); return k===j&&hit&&t>tC?[p[0]+0.5*(1-Math.exp(-(t-tC)*2)),p[1]]:p };
    const defAt=(k,t)=>go(st(D,k),dt[k],k===hk?tC-0.05:tC-0.3-0.25*H("d"+k),t,0.35);
    const ballAt=t=>{ const u=ck((t-tT)/tf,0,1), p=qb(tT), e=[X+0.25,Y]; if(t<=tC)return [p[0]+(e[0]-p[0])*u,p[1]+(e[1]-p[1])*u,h0+(h1-h0)*u+4.9*tf*tf*u*(1-u)]; const q=t-tC; if(hit){ const m=offAt(j,t); return [m[0]+0.25,m[1],hlLerp(h1,1.15,hlEase(ck(q/0.4,0,1)))] } const h=h1+1.1*q-4.9*q*q; return [e[0]+1.3*Math.min(q,0.95),e[1]-sd*1.5*Math.min(q,0.95),Math.max(0.12,h)] };
    return {A,tT,tC,tf,air:X,aim:[0.25/YD,0,h1],how:z.how,hk,j,pa:false,hail:1,lp:[sf,cb],offAt,defAt,ballAt} }
  /* the men of the 2D view run the 3D view's plays (26 December 2026, Ian: "3D first, then 2D"): on average they stood five and a half yards from where the 3D view had them. fbFlat2: this picture is the flat one.
     fbLift: how high the ball is drawn on its way. fbApart: two men who have hold of one another are a dot's width apart, or neither can be seen; the man with the ball stays where he is */
  const fbMv=()=>typeof M3!=="undefined"&&(M3.rec||!M3.oldF2), fbFlat2=()=>typeof M3!=="undefined"&&!M3.rec&&!M3.oldF2;
  /* and nobody runs off the edge of the drawing */
  const fbIn=A=>A.forEach((p,i)=>{ if(p[0]<-9||p[0]>109||p[1]<-0.03||p[1]>1.03)A[i]=[Math.max(-9,Math.min(109,p[0])),Math.max(-0.03,Math.min(1.03,p[1]))] });
  /* the short clips run quicker than life, but nobody hops: at most a yard and a half between two pictures twenty to the second. The man with the ball goes where it goes */
  function fbCap(off,def,c,T,bx,by,own){ const Q=fbCap.st, dt=Q&&Q.c===c&&Q.rk===hlRk()?T-Q.T:-1; if(dt>=0&&dt<0.5){ const lim=38*dt, go=(A,B)=>A.forEach((p,i)=>{ if(A===off&&i===own||Math.hypot(p[0]-bx,(p[1]-by)*FB_W)<0.4)return; const dx=p[0]-B[i][0], dy=(p[1]-B[i][1])*FB_W, d=Math.hypot(dx,dy); if(d>lim)A[i]=[B[i][0]+dx*lim/d,B[i][1]+dy*lim/d/FB_W] }); go(off,Q.off); go(def,Q.def) }
    fbCap.st={c,T,rk:hlRk(),off:off.map(p=>p.slice()),def:def.map(p=>p.slice())} }
  const fbLift=(R,t)=>{ const k=1+(t-R.tC)/Math.max(0.1,R.tf); return k>0&&k<1?Math.sin(k*Math.PI)*(0.012+0.038*Math.min(1,Math.abs(R.air||10)/25)):0 };
  function fbApart(off,def,own,c,T){ const D=2.15, m0=off.map(()=>[0,0]), m1=def.map(()=>[0,0]); for(let n=0;n<4;n++)off.forEach((a,i)=>def.forEach((b,j)=>{ const need=i===own?1.3:D, dx=b[0]+m1[j][0]-a[0]-m0[i][0], dy=(b[1]+m1[j][1]-a[1]-m0[i][1])*FB_W, d=Math.hypot(dx,dy); if(d>=need)return;
      const e=(need-d)*(i===own?1:0.5), ux=d>0.05?dx/d:1, uy=d>0.05?dy/d:0; if(i!==own){ m0[i][0]-=ux*e; m0[i][1]-=uy*e/FB_W } m1[j][0]+=ux*e; m1[j][1]+=uy*e/FB_W }));
    /* eased in and out, so nobody hops as he meets a man or leaves him. T: seconds of the play */ const Q=fbApart.st, dt=Q&&Q.c===c&&Q.rk===hlRk()?T-Q.T:-1; if(dt>=0&&dt<0.5){ const lim=3.2*dt, go=(m,o)=>m.forEach((v,i)=>{ const dx=v[0]-o[i][0], dy=(v[1]-o[i][1])*FB_W, d=Math.hypot(dx,dy); if(d>lim)m[i]=[o[i][0]+dx*lim/d,o[i][1]+dy*lim/d/FB_W] }); go(m0,Q.m0); go(m1,Q.m1) }
    fbApart.st={c,T,rk:hlRk(),m0,m1}; off.forEach((a,i)=>{ off[i]=[a[0]+m0[i][0],a[1]+m0[i][1]] }); def.forEach((b,j)=>{ def[j]=[b[0]+m1[j][0],b[1]+m1[j][1]] }) }
  function fbHint3(R,t,b){ if(t>=R.tT)m3Hint({jg:R.jg&&t>R.tC-0.05&&t<R.jg-0.02?1:0,ps:[t-(R.tp&&t<R.tp+0.16?R.tp:R.jg&&t>=R.tC+0.17?R.jg:R.tB||R.tC),R.tf,b&&b[2]!=null?b[2]:R.aim[2],R.how==="catch"?0:R.how==="int"?2:R.how==="pbu"?1:3,R.aim[2],R.one?1:0]}) }
  /* round 67: field goals (made and missed) and interceptions too, so a clip isn't always a touchdown (Ian) */
  // round 72: the header names the drive a clip shows (it named the drive before it until the clip was over)
  /* 60.95: a kick or a turnover brought all the way back is a possession with no plays in it (57_returns.js). What scored is on the clip before it, or, for a kickoff, is the clip; then the try, and the kick after */
  function clipsRt(L,d,mode){ let out=[]; const n=(L.drives||[]).indexOf(d); if(d.rt==="ko"&&d.kind==="TD")out.push(mkOpen(L,d)); if(d.kind!=="TD"||mode==="goals")return out;
    if(mode==="full"||mode==="all"){ out=out.concat(mkTry(L,d,out)); const nx=n>=0?L.drives[n+1]:null; if(d.q<5&&!koNext(L,n+1)&&nx&&nx.start!=null)out.push(Object.assign(mkOpen(L,nx),{open:0,d})) } return out }
  function clips(L,d,mode){ if(mode!=="full"&&mode!=="off"&&Array.isArray(d.tp)&&d.tp.some(p=>p[9])&&typeof live!=="undefined"&&live&&L===live){ const z=leadFor(L,d); if(d.tp.slice(z?z.k:0).some(p=>p[9])){ const o=clipsIn(L,d,"full"); o.forEach(c=>c.own=1); return o } } return clipsIn(L,d,mode) }
  function clipsIn(L,d,mode){ let out=d.rt?clipsRt(L,d,mode):clips0(L,d,mode), afterCall=false; const tp=Array.isArray(d.tp); if(tp&&mode==="full")out=out.filter(c=>c.kind!=="downs"&&c.kind!=="conv"); /* its last down is among its plays */ const n=(L.drives||[]).indexOf(d);
    if(mode==="full"&&!d.rt){ const dc=mkDrive(L,d,d.rv&&d.start!=null&&fbcLost(d.rv)?out.filter(c=>c.kind!=="fum"):out);   // round 99: the drive itself, play by play
      if(dc){ if(dc.conv)out=out.filter(c=>c.kind!=="conv");
        // round 101: what the lead-up to a call already showed (leadUp) isn't shown again: the plays to the fourth down,
        // or the whole drive and its touchdown before the two-point call
        const sk=leadFor(L,d);
        const RV=dc.rvi!=null&&!(sk&&sk.all)?rvParts(L,d,dc,dc.rvi,sk?sk.k:0,!!(sk&&sk.rvd)):null; if(RV&&d.rv&&fbcLost(d.rv))out=out.filter(c=>c.kind!=="fum");
        if(sk){ dc.plays=dc.plays.slice(sk.k); dc.base=Math.max(1,dc.plays.length)*1100; fbTimes(dc); /* the plays that are left are timed again: on the old times the clip ran on past its last play, and the 3D picture stopped for good (22 December) */ if(sk.all)out=[]; afterCall=true }
        if(RV)out=RV.concat(out); else if(tp?!(sk&&sk.all)&&dc.plays.length:!sk||(!sk.all&&dc.plays.length))out=[dc].concat(out); out.rec=dc.rec;
        if(d.kind==="TD"&&d.q<5&&ENGINE_V>=34){ const rc=out.rec; out=out.concat(mkTry(L,d,out)); out.rec=rc }
        // round 101: the live game keeps what the screen showed of this drive, from its first clip, for the box score
        if(typeof live!=="undefined"&&live&&L===live){ const rec=dc.rec; if(sk){ d.pbShown=true; d._pb=rec } else if(out.length)out[0].onStart=()=>{ d.pbShown=true; d._pb=rec } } } }
    // round 107: the clip's header carries the game clock at the drive's start, as the header between drives does (the
    // clock went missing while plays ran: Muse)
    // round 110: what's left of a drive after a call goes on from the call's clock (the call reads the drive 0.7 of the way
    // through: 75_screens), not the drive's start (the clock stepped back about two minutes after every call: Muse, 10 of 10)
    const di=n>=0?n:Math.max(0,(L.drives||[]).length-1), ck=typeof fbClock==="function"&&ENGINE_V>=7&&d.q<5?" "+fbClock(d.q,di+(afterCall?0.7:0),DRIVES_PER_TEAM*2):"";
    // round 121 (Ian: "I don't think kickoffs are built in"): the engine has them (a scoring drive's next drive starts where
    // the kickoff left it: nextStart), and now they're shown: after a touchdown or a field goal in Every chance and the Full
    // game, the kick from the 35 and the return to where the next drive starts, or the touchback
    if((mode==="full"||mode==="all")&&!d.rt&&(d.kind==="TD"||d.kind==="FG")&&ENGINE_V>=34&&n>=0&&!koNext(L,n+1)){ const i=(L.drives||[]).indexOf(d), nx=i>=0?L.drives[i+1]:null;
      if(nx&&nx.start!=null&&!(nx.q===5&&d.q<5)){ const r=mulberry32(((d.n||1)*7919+nx.start*131+(d.home?61:67))>>>0), end=100-nx.start, tb=koTb(nx.start), sq=koSq(d.left,nx.start,tb), land=tb?104:sq?Math.min(88,end+6+Math.floor(r()*7)):Math.min(100,96+Math.floor(r()*5));
        out.push(pk3(base(L,d),{kind:"punt",ko:true,sq,los:35,land:land,end:end,ret:tb?0:Math.max(0,land-end),tb:tb,fair:false,lane:0.22+r()*0.56,who:"",base:3600+Math.max(0,land-end)*35,reveal:0.95})) } }
    /* round 154 (engine 54): a pro overtime BEGINS with a kickoff, which is the rule's own first line, so the kick
       is the first thing the overtime shows. fbOTPlay marks that possession `ko`. The clip belongs to the side
       KICKING, which is the side without the ball, hence the flipped copy. */
    if((mode==="full"||mode==="all")&&d.ko&&(d.ot||d.q>=5)&&ENGINE_V>=54&&d.start!=null&&!(mode==="full"&&d.tp&&leadFor(L,d))){
      const r=mulberry32(((d.n||1)*7919+d.start*131+(d.home?71:73))>>>0), end=100-d.start, tb=koTb(d.start),
            land=tb?104:Math.min(100,96+Math.floor(r()*5));
      out.unshift(pk3(base(L,Object.assign({},d,{home:!d.home,of:d})),{kind:"punt",ko:true,los:35,land:land,end:end,
        ret:tb?0:Math.max(0,land-end),tb:tb,fair:false,lane:0.22+r()*0.56,who:"",base:3600+Math.max(0,land-end)*35,reveal:0.95})) }
    /* the match opens with a kickoff, as the engine starts it (its first drive starts where a kickoff leaves it); the film
       cut from the introductions to first and ten. Shown with the lead-up instead when a call comes on that drive */
    if((mode==="full"||mode==="all")&&!d.rt&&(n===0||koNext(L,n))&&ENGINE_V>=34&&!koSeen(L,d)&&!(mode==="full"&&leadFor(L,d))){ const o=mkOpen(L,d); if(o)out.unshift(o) }
    out.forEach(c=>{ c.dst0=d.start; c.hd=d.q>=5?"OT":"Q"+d.q+ck+" \u00b7 drive "+(di+1); c.scores=!c.open&&(d.kind==="TD"||d.kind==="FG"||((d.kind==="TWO"||d.kind==="SAF")&&(d.pts>0||d.saf>0)));   /* round 154 */ if(c.kind==="drive"&&d.q<5){ c.ck={q:d.q,x0:di+(afterCall?0.7:0),n:di+1} } }); { const LS=afterCall?leadFor(L,d):null; fbStamp(out,d,di+(afterCall?0.7:0),di+1,L.drives&&L.drives[di-1],LS&&LS.sec!=null?LS.sec:null) } /* what comes after the drive (its touchdown, the try, the kick) is timed at its end: the header used to go back to the time the drive began */ if(d.q<5&&ENGINE_V>=7&&typeof fbClock==="function"){ let sn=out.some(c=>c.kind==="drive")?0:1; out.forEach(c=>{ if(c.kind==="drive"){ sn=1; return } if(sn&&c.bk&&!c.open&&!(c.ko&&!out.some(z=>z.kind==="drive")))c.hd="Q"+fbQAt(c.bk,di+1,d.q)+" "+fbClkAt(c.bk,di+1)+" \u00b7 drive "+(di+1) }) } return out }
  /* the kickoff after a score (22 December 2026): the clip above waits for the next drive, and a live game has none yet, so a match watched
     as it was played showed the opening kickoff and no other. There it comes first in the drive of the side that takes it */
  function koNext(L,i){ const p=(L.drives||[])[i-1], live1=typeof live!=="undefined"&&live&&(L===live||L.g===live.g)&&!live.done; return !!(live1&&p&&(p.kind==="TD"||p.kind==="FG")&&p.q<5) }
  /* and the try after every touchdown: six go up as he crosses the line, then the kick from the 15 (college's from the 3) or the play for two */
  function mkTry(L,d,out){ const p=d.pts; if(d.notry||p!==6&&p!==7&&p!==8)return []; const two=p===8||(p===6&&(d.two===false||/two-point|went for two/.test(d.note||""))), col=LEAGUE.id==="cfb";
    const td=out.filter(c=>c.kind==="td").pop(); if(td)td.after=[(d.h||0)-(d.home?p-6:0),(d.a||0)-(d.home?0:p-6)];
    if(two)return [Object.assign(mkTwo(L,Object.assign({},d,{pts:p===8?2:0,of:d})),{xp:1,d})];
    return [Object.assign(mkKick(L,Object.assign({},d,{kind:p===7?"FG":"MISS",stall:col?97:85,of:d})),on3()?{xp:1,d,base:4000,reveal:rev3(col?97:85,4000)}:{xp:1,d,base:3000})] }   /* d: the drive itself, not the copy it was drawn from, or the live numbers count that drive twice while the kick is on */
  /* 25 December 2026: the pros' kickoff as it has been since 2024: ten of the kicking side on the other side's 40, the blockers five yards in front of
     them, two men deep, and nobody but the kicker and those two moves until the ball comes down; a ball into the end zone on the fly starts them at
     the 35. The colleges line up on the old way, and start at the 25. A touchback is one only where the next drive starts on that very yard */
  /* the kicks of a match for the box score: each side's punts and what its man brought back, off the same figures the pictures are drawn from */
  function kickStats(L){ if(!L.g)L={g:L,drives:L.drives}; const D=L.drives||[], N=()=>({p:0,py:0,pl:0,p20:0,kr:0,kry:0,krl:0,pr:0,pry:0,prl:0,rtd:0,rtk:0,rtp:0}), o={home:N(),away:N()}; D.forEach((d,i)=>{ const me=o[d.home?"home":"away"], op=o[d.home?"away":"home"], p=D[i-1];
      try{ if(d.kind==="PUNT"&&!d.blk&&(d.stall!=null||d.lost!=null)){ const c=mkPunt(L,d), y=Math.round((c.tb?100:Math.min(100,c.po||c.pd?c.end:c.land))-c.los); me.p++; me.py+=y; me.pl=Math.max(me.pl,y); if(!c.tb&&c.end>80)me.p20++; if(!c.tb&&!c.fair&&!d.muff&&(c.ret>0||c.rtd)){ const r=Math.round(c.ret); op.pr++; op.pry+=r; op.prl=Math.max(op.prl,r); if(c.rtd){ op.rtd++; op.rtp++ } } }
        if(d.q<5&&(d.rt==="ko"||!d.rt&&d.kind!=="ONSIDE"&&(!i||p&&(p.kind==="TD"||p.kind==="FG"||p.q===2&&d.q===3)))){ const c=mkOpen(L,d); if(c&&!c.tb&&!c.sq){ const r=Math.round(c.ret); me.kr++; me.kry+=r; me.krl=Math.max(me.krl,r); if(c.rtd){ me.rtd++; me.rtk++ } } } }catch(e){} }); return o }
  const koAt=()=>LEAGUE.id==="nfl"?35:25, koTb=s=>s===koAt();
  function mkOpen(L,d){ if(d.start==null&&d.rt!=="ko"||d.ot||d.q>=5)return null; const td=d.rt==="ko"?1:0, r=mulberry32(((d.n||1)*7919+(d.start||0)*131+(d.home?71:73))>>>0), end=td?0:100-d.start, tb=!td&&koTb(d.start), sq=!td&&koSq(((L.drives||[])[(L.drives||[]).indexOf(d)-1]||{}).left,d.start,tb), land=tb?104:sq?Math.min(88,end+6+Math.floor(r()*7)):td?Math.max(60,Math.min(102,d.ry)):Math.min(100,96+Math.floor(r()*5));
    if(td){ const m=/^(.*?) (returns|takes) the kickoff/.exec(rowText(L,d)); return pk3(base(L,Object.assign({},d,{home:!d.home,of:d})),{kind:"punt",ko:true,rtd:1,los:35,land,end:0,ret:land,tb:false,fair:false,lane:0.22+r()*0.56,who:m?surname(m[1]):"",base:7600+land*50,reveal:0.95}) }
    return pk3(base(L,Object.assign({},d,{home:!d.home,of:d})),{kind:"punt",ko:true,sq,open:1,los:35,land:land,end:end,ret:tb?0:Math.max(0,land-end),tb:tb,fair:false,lane:0.22+r()*0.56,who:"",base:(L.drives||[]).indexOf(d)>0?3900+Math.max(0,land-end)*40:tb?5700:7600+Math.max(0,land-end)*50,reveal:0.95}) }
  function clips0(L,d,mode){
    const k=d.kind; if(d.q===5&&!d.pts&&k==="TD")return [];
    const close=Math.abs((d.h||0)-(d.a||0))<=8;
    // round 80: a fourth down they went for and made plays too, before what the drive came to (Ian: "fourth-down plays
    // always shown"; round 79 showed only the failed ones)
    /* the last heave, for whoever watches only the big moments (60.5) */
    if(k==="END"){ const z=d.tp&&d.tp[d.tp.length-1]; if(mode!=="full"&&z&&z[1]==="h"&&z[0]==="inc"){ const c=mkDrive(L,d,[]); if(c){ c.plays=c.plays.slice(-1); fbTimes(c); c.base=1100; return [c] } } return [] }
    const conv=mode!=="goals"&&d.converted===true&&/converted on fourth and (\d+)/.test(d.note||"")?[mkConv(L,d)]:[];
    if(k==="TD"){ if(mode==="goals"&&!(d.q>=4&&close))return []; return conv.concat([mk(L,d)]) }
    if((d.rtd||d.dbl)&&k==="INT")return conv.concat([mkPick(L,d)]); if((d.rtd||d.dbl)&&k==="FUM")return conv.concat([mkFum(L,d)]); if((d.rtd||d.blk||d.muff)&&k==="PUNT")return conv.concat([mkPunt(L,d)]);
    if(mode==="goals")return [];
    if(conv.length&&k!=="FG"&&k!=="MISS"&&k!=="INT"&&k!=="FUM"&&k!=="DOWNS"&&k!=="PUNT")return conv;
    const all=mode==="all"||mode==="full";   // round 68: every kick and every pick
    if(k==="FG"||k==="MISS"&&(all||(d.stall||0)>=62))return conv.concat([mkKick(L,d)]);
    if(k==="INT")return conv.concat([mkPick(L,d)]);   // round 70: every turnover (Ian: "I didn't see any turnovers")
    if(k==="FUM")return conv.concat([mkFum(L,d)]);
    if(k==="DOWNS"&&ENGINE_V>=7)return conv.concat([mkDowns(L,d)]);
    // round 81: punts and their returns (Ian), from where it was kicked to where they took over (d.retTo, read ahead):
    // every punt in "every chance" and the full game, a long return (15+) in key moments
    if(k==="PUNT"&&retTo(L,d)!=null&&(d.lost!=null||d.stall!=null)){ const c=mkPunt(L,d); if(all||c.ret>=15)return conv.concat([c]) }
    if(k==="TWO"&&ENGINE_V>=54)return conv.concat([mkTwo(L,d)]);     // round 154: college, from the third overtime
    if(k==="SAF"&&ENGINE_V>=54)return conv.concat([mkSaf(L,d)]);     // round 154: a pro overtime's one exception   // round 79: a fourth-down try that fails is shown (Ian: "fourth-down plays always shown")
    return conv;
  }
  // round 67: numbers. The tracked man at each position wears his own (QB, RB, both WRs, a lineman; edge, tackle,
  // linebacker, corner, safety); the rest of the eleven take free numbers in their position's range. Key below.
  const OFF_SL={0:0,1:1,2:2,3:3,8:4}, DEF_SL={0:5,1:6,5:7,7:8,9:9};
  const FILL_O=[null,null,null,null,85,11,72,64,null,61,77], FILL_D=[null,null,97,94,52,null,45,null,24,null,31];
  /* thirteen wide every man stands at his own place: tackle, guard, centre, guard, tackle from left to right, and the tight end (before, the centre stood at right tackle and a tackle at centre) */
  const OFF13={0:0,1:1,2:2,3:3,8:12}, FB13_OF=[[5,2],[4,10],[6,4],[7,11],[9,11],[10,4]];
  const FB44_OF=[[5,2],[4,3],[6,4],[7,4],[9,4],[10,4]], FB44_DF=[[2,6],[3,5],[4,7],[6,7],[8,8],[10,9]];
  /* round 151 (Ian: the missed tackle should be one fact, not three). Round 114 draws MISSED TACKLE on the pitch,
     the play feed named a man from its own draw and the box score counted from a third. They could not agree,
     and two of them were not even about the same play. This is the one fact: WHETHER a tackle was missed is
     round 114's own rule, unchanged (a run or pass gaining 15+, two plays in three, chosen by the play's index
     and its spot); WHO missed it is new, because round 114 left it as a fixed clip slot, 4 on every run and 6 on
     every pass, and FB44_DF maps both to roster spot 7, so every missed tackle a club conceded all season fell
     on the same two linebackers. The man now follows the play: inside runs find the front and the backers, long
     passes the corner and the safety. Stamped where the plays are built, read by the pitch, the feed and the box.
       slot: 2 DT, 3 EDGE, 4 LB, 6 LB, 8 CB, 10 S (FB44_DF above, against POS in 10_players.js) */
  /* MEASURED (defMap on a live pro game), the eleven defensive clip slots and who stands in each:
       0 EDGE(1st)  1 DT(1st)  2 DT(2nd)  3 EDGE(2nd)  4 LB(2nd)  5 LB(1st)  6 LB(3rd)
       7 CB(1st)    8 CB(2nd)  9 S(1st)  10 S(2nd)
     All eleven are real roster men. The first table here listed only FB44_DF's six (2,3,4,6,8,10), which are
     every second and third choice and NOT ONE first-choice man: Benitez, Padilla, Shepherd, Winter and Dupont
     could never miss a tackle all season. So the table covers all eleven, leaning the way the play does: the
     backers and the front on a run, the corners and the safeties on a long pass, and a first-choice man a
     little more often than his running mate because he plays more. */
  /* round 151, and the measurement that deleted a whole rule: the man the clip stands at slot 4 IS the tight end
     (11_deep: FB_XI_TE picks the receiver spot's second man, the one FB44_OF seats there), and he was ALREADY
     catching his share all along. Measured with my own rule switched off: 18 of 78 catches, 23%, which is where a
     real tight end sits. The "slot 4 never catches" I measured first was an artifact of my own change, which had
     cleared that slot's roster place. So nothing is reassigned, no dice move, and no stat moves: the whole of the
     tight end is that the eleven and the pitch now call him what he is. */
  const FB_MISS_W={run: [[5,16],[4,12],[6,10],[0,11],[3,9],[1,9],[2,7],[9,9],[10,7],[7,5],[8,5]],
                   pass:[[7,16],[8,14],[9,14],[10,12],[5,10],[4,8],[6,8],[0,6],[3,5],[1,4],[2,3]]};
  function fbMissSlot(t,i,from,g){
    if(!(t==="run"||t==="pass"))return -1;
    if(!((g||0)>=15))return -1;
    if(((i*13+Math.round(from||0))%3)===0)return -1;          /* round 114's own two-in-three, by the play */
    /* a career on an older engine keeps round 114's own fixed slot: the broken tackle it has always drawn must
       not vanish from the pitch because a newer career picks the man differently. Gating the WHOLE rule on 51
       did exactly that, and the testers are on 50. */
    if(typeof ENGINE_V==="undefined"||ENGINE_V<51)return t==="run"?4:6;
    const W=FB_MISS_W[t], tot=W.reduce((a,b)=>a+b[1],0);
    let z=Math.abs(Math.round((i*7919+(from||0)*131+(g||0)*37)))%tot;
    for(let k=0;k<W.length;k++){ if(z<W[k][1])return W[k][0]; z-=W[k][1] }
    return W[0][0] }   // engine 44: [clip spot, roster spot] for the rest of the eleven
  /* round 99 (Muse: after "rest your starters" the clips still named the starters): from the drive after you rest them,
     your side's tracked men are their backups */
  let REST=false;
  /* round 113 (Ian: "intended for receiver 11. Every player always needs to have a name"): the men the roster doesn't
     carry get a name of their own, the same for a club all season, never a surname already on the roster, and
     (round 120, testers: "Chicago's quarterback was named after my backup") never one anyone in the league carries.
     Round 137: a function now, because engine 44's branch returns before the old pass and so skipped it. */
  function fillNames(team,nums,nm,R){ if(typeof playerName!=="function")return;
    const lg=fbLeagueSurnames() /* a Set, made once a week: made for every play, it was a quarter of the time a college week takes */, have=new Set(R.filter(Boolean).map(p=>String(p.n).split(" ").slice(-1)[0]));
    nums.forEach((v,k)=>{ if(nm[k]||v==null)return; const g=new RNG(strHash("fill|"+team+"|"+((SEA&&SEA.year)||0)+"|"+k));
      let l="", alt=""; for(let t=0;t<40;t++){ l=String(playerName(g)).split(" ").slice(-1)[0]; if(have.has(l))continue; if(!alt)alt=l; if(!lg.has(l))break; l="" }   // free of the league if it can be (college carries ~5,000 men: free of your own roster at least)
      if(!l)l=alt||l; have.add(l); nm[k]=l }) }
  function numbers(team,SL,fill,rot){ const R=(SEA.roster&&SEA.roster[team])||[], nums=fill.slice(), list=[], used={}, nm=[], ri=[];
    /* round 137 (Ian, still seeing men on the field with no number; measured: the first clip of a college game drew
       offN=[...,70,null], an eleventh man with no number and no name). Engine 44 fills the rest of the eleven from
       the club's own men and left a spot blank where the roster runs out (it carries four linemen and the formation
       draws five). Round 113 was Ian's rule for exactly this and the pre-44 path below still keeps it. So a spot
       with nobody left takes a number no one on the roster wears, in that spot's own range, and a filler surname:
       a man in the line gets a lineman's number, and nobody is drawn as a rostered man who isn't one (Muse's
       "#85 on no roster"). */
    const freeNo=(sp,k)=>{ const pos=(typeof POS!=="undefined"&&POS[sp%POS.length])?POS[sp%POS.length].p:null,
        rg=pos&&typeof SHIRT_RANGE!=="undefined"?(SHIRT_RANGE.football||{})[pos]:null,
        lo=rg?rg[0]:50, hi=rg?rg[1]:79, span=Math.max(1,hi-lo+1), h=strHash("nofill|"+team+"|"+((SEA&&SEA.year)||0)+"|"+k);
      for(let j=0;j<span;j++){ const v=lo+((h+j*7)%span); if(!used[v]){ used[v]=1; return v } } return lo };
    Object.keys(SL).forEach(k=>{ let i=hlFit(team,SL[k]); if(REST&&team===S.myTeam&&typeof BK==="function"&&R[BK(SL[k])])i=hlFit(team,BK(SL[k])); if(R[i]){ const n=shirtNo(team,i); nums[k]=n; used[n]=1; nm[k]=String(R[i].n).split(" ").slice(-1)[0]; ri[k]=i; list.push([n,nm[k]]) } });
    /* round 136 (engine 44, Muse: "a #85 on no roster", receivers and kickers who aren't the club's): the rest of the eleven
       are the club's own men, each spot's next fit men (a rested side's starters sit): the slot the first receiver's
       backup, the tight-end spot the second's, the line the line's, the front, the backers, the corner and the safety
       theirs. A spot with no one left stays unnamed and unnumbered (the roster carries four linemen: the fifth) */
    if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=44&&typeof fbFit==="function"){ const F44=fill===FILL_O?(POS.length>10?FB13_OF:FB44_OF):FB44_DF, H=HL_CUR_L&&HL_CUR_L.hurt0&&HL_CUR_L.hurt0[team]?HL_CUR_L.hurt0[team]:new Set(SEA.talent.active(team).map(x=>x.idx));
      const taken=new Set(ri.filter(x=>x!=null)), rest=REST&&team===S.myTeam;
      /* the club's own men first, each marking his number used, and only then the spots with nobody left: a filler
         picked inside the loop could otherwise take a number a real man is about to be given (round 137) */
      const holes=[], W9=rot&&!rest&&fill===FILL_D&&fbRotOn()?fbRotMen(team,rot[1],rot[0],sp=>fbFit(R,sp,H)):null;
      F44.forEach(([k,sp])=>{ const F=fbFit(R,sp,H), j=F.find(x=>!taken.has(x)&&!(rest&&x===F[0])); if(j==null){ holes.push([k,sp]); nm[k]=""; return }
        taken.add(j); nums[k]=shirtNo(team,j); used[nums[k]]=1; nm[k]=String(R[j].n).split(" ").slice(-1)[0]; ri[k]=j; if(fill===FILL_O&&(k===4||k===5))list.push([nums[k],nm[k]]) });
      holes.forEach(([k,sp])=>{ nums[k]=freeNo(sp,k) });
      if(W9)W9.forEach(([k,j])=>{ const e=list.find(z=>z[0]===nums[k]); nums[k]=shirtNo(team,j); nm[k]=String(R[j].n).split(" ").slice(-1)[0]; ri[k]=j; if(e){ e[0]=nums[k]; e[1]=nm[k] } });
      /* round 151: the tight end and the centre are the club's own NAMED men now (fbOff51), the two the roster
         screen shows, so the pitch draws the same eleven that screen does. Before this the eleventh man was
         invented by fillNames (round 113) and the tight-end slot held a fourth receiver, so the screen named two
         men the player never saw on the field. Slot 4 is the tight end's spot (see the note above) and the hole
         the roster leaves is the fifth lineman, the centre. Their ri is cleared: nobody is credited for a dot that
         is not a roster man, which is the fault this round has already fixed once on the defensive side. */
      if(fill===FILL_O&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=51&&typeof fbOff51==="function"){
        const X51=fbOff51(team);
        if(X51&&X51.C){
          const seat=(k,man)=>{ if(k==null||!man)return; const sn=String(man.n).split(" ").slice(-1)[0];
            nm[k]=sn; ri[k]=null; const e=list.find(z=>z[0]===nums[k]); if(e)e[1]=sn };
          const hole=holes.length?(holes.find(h=>h[0]===10)||holes[0])[0]:null;
          seat(hole,X51.C); } }
      fillNames(team,nums,nm,R);                  /* he has a number; round 113 says he has a name too */
      return {nums,list,nm,ri} }
    nums.forEach((v,k)=>{ if(SL[k]===undefined&&v!=null){ let w=v; while(used[w])w++; nums[k]=w; used[w]=1 } });
    // round 113 (Ian: "intended for receiver 11. Every player always needs to have a name"): the men the roster doesn't
    // carry (the tight end, the slot, the rest of the line and the defense) get a name of their own, the same for a club
    // all season, never a surname already on the roster
    // round 120 (testers: "Chicago's quarterback was named after my backup"): never a surname anyone in the league carries
    fillNames(team,nums,nm,R);
    return {nums,list,nm,ri} }
  /* round 99 (Ian: "still can't see players numbers on field goal kicks"): the kicking unit wears numbers. The roster
     carries no kicker, holder or snapper, so they take numbers no one on the roster wears (the kicker the one named by
     kickerName, a single digit or teens; the holder a backup's number in the teens; the line from the 50s-70s), the same
     every time for a club; the rush is the defense's numbers. */
  function stNums(team){ const R=(SEA.roster&&SEA.roster[team])||[], used={}; R.forEach((p,i)=>{ if(p){ const n=shirtNo(team,i); if(n!=null)used[n]=1 } });
    const h=strHash("st|"+team), pick=(lo,hi,k)=>{ const span=hi-lo+1; for(let j=0;j<span;j++){ const v=lo+((h+k*31+j*7)%span); if(!used[v]){ used[v]=1; return v } } return lo };
    const k=pick(1,19,1), hh=pick(10,19,2);
    // round 136 (engine 44): the line is the club's line and front (numbers its men wear), not numbers no one wears
    if(ENGINE_V>=44&&typeof fbFit==="function"){ const H=new Set(SEA.talent.active(team).map(x=>x.idx)), big=(POS.length>10?[12,11,4,10,6,5]:[4,6,5]).flatMap(sp=>fbFit(R,sp,H)).slice(0,9).map(j=>shirtNo(team,j)); while(big.length<9)big.push(pick(50,79,20+big.length)); return {k:k,h:hh,line:big} }   /* round 137: was null, so the kicking unit's line could be drawn a man short of numbers */
    return {k:k, h:hh, line:[0,1,2,3,4,5,6,7,8].map(j=>pick(50,79,3+j))} }
  /* the man who scores wears his own number (29 December 2026): a backup's touchdown was drawn on the starter, so Downs, who is 16, danced in King's 14. If 16 is on the field already the two change over */
  function fbTdNums(c){ if(!c.offN||c.kind!=="td"||!c.who)return c.offN; if(c._oN)return c._oN; const N=c.offN.slice(), k=c.pass?c.rcv:c.qbRun?0:1, R=(SEA.roster&&SEA.roster[c.tm])||[], A=R.map((p,j)=>p&&String(p.n).split(" ").slice(-1)[0]===c.who?j:-1).filter(j=>j>=0); if(A.length&&!A.some(j=>shirtNo(c.tm,j)===N[k])){ const no=shirtNo(c.tm,A[0]); if(no!=null){ const i=N.indexOf(no); if(i>=0)N[i]=N[k]; N[k]=no } } return c._oN=N }
  function base(L,d){ if(typeof PH_FB!=="undefined")PH_FB=d.phx||d.of&&d.of.phx||0; /* d.of: a kickoff and an extra point are drawn from a copy of their drive, which is in no list, so a rested starter took the kick back */ if(typeof HL_CUR_L!=="undefined")HL_CUR_L=L; REST=!!(L&&L.restAt!=null&&L.drives&&L.drives.indexOf(d.of||d)>=L.restAt); const g=L.g, tm=d.home?g.home:g.away, opp=d.home?g.away:g.home, K=hlKits(g.home,g.away), O=numbers(tm,POS.length>10?OFF13:OFF_SL,FILL_O), D=numbers(opp,DEF_SL,FILL_D,[d.of||d,tm]);
    return {offN:O.nums,defN:D.nums,onm:O.nm,ori:O.ri,dnm:D.nm,dri:D.ri,legend:[{team:tm,kit:K[d.home?0:1],list:O.list},{team:opp,kit:K[d.home?1:0],list:D.list}],d,tm:d.home?g.home:g.away,opp:d.home?g.away:g.home,home:!!d.home,q:d.q,inks:hlKits(g.home,g.away).map(k=>k.fill),kits:hlKits(g.home,g.away),hm:g.home,aw:g.away,ot:d.q>=5} }
  /* the 3D view's kicks are longer: the ball has to be seen to go through, and the officials to say so */
  const on3=()=>typeof M3!=="undefined"&&M3.ok!==false&&!m3Flat();
  /* struck at three tenths of the clip, it goes at 22 metres a second, as a real one does */
  /* a punt or a kickoff on life's own timetable, in the 3D view: the snap through the air, two steps, a ball that hangs four seconds, a return
     at the speed a man runs (it was a snap along the grass kicked as it arrived, and a kickoff that came down in two seconds) */
  /* the kicking game has its own men. The first eleven used to play it: an edge rusher fielded every kick, and the starting receivers and linemen ran under it
     (26 December 2026). The returner is the quickest of the club's reserve receivers, backs and defensive backs, by his ratings; the rest are reserves at the
     spots that cover and block. Drawing only: nothing is recorded for a kick */
  function fbUnits(c){ if(c._st)return c; c._st=1; if(typeof ENGINE_V==="undefined"||ENGINE_V<44||typeof fbFit!=="function"||!c.offN||!c.defN)return c;
    const unit=(tm,want,ret)=>{ const R=SEA.roster&&SEA.roster[tm]; if(!R)return null; const H=HL_CUR_L&&HL_CUR_L.hurt0&&HL_CUR_L.hurt0[tm]?HL_CUR_L.hurt0[tm]:new Set(SEA.talent.active(tm).map(x=>x.idx));
        const F=POS.map((_,sp)=>fbFit(R,sp,H)), used=new Set(F.map(f=>f[0])), num=[], nm=[], ri=[], q=j=>fbRt3({dri:[j],opp:tm},0,0)("spd","acl","agl"), quick=L=>L.sort((a,b)=>q(b)-q(a)||a-b)[0];
        const seat=(k,j)=>{ if(j==null)return; used.add(j); num[k]=shirtNo(tm,j); nm[k]=String(R[j].n).split(" ").slice(-1)[0]; ri[k]=j }, from=L=>[...new Set(L.flatMap(sp=>F[sp]))].filter(j=>!used.has(j));
        if(ret)seat(0,quick(from([1,2,3,8,9])));
        want.forEach(([k,...L])=>{ for(const G of L){ const A=from(G); if(A.length){ seat(k,quick(A)); return } } }); return {num,nm,ri} };
    const put=(U,a,b,d)=>{ if(!U)return; [[a,U.num],[b,U.nm],[d,U.ri]].forEach(([k,V])=>{ const A=(c[k]||[]).slice(); V.forEach((v,i)=>{ if(v!=null)A[i]=v }); c[k]=A }) };
    const fast=[8,9,3,2,1], mid=[7,9,1], big=[7,5], any=[8,9,7,3,2,1,5,6,4];
    const cov=c.ko?[[1,fast,any],[10,fast,any],[2,fast,any],[9,fast,any],...[3,4,5,6,7,8].map(k=>[k,mid,any])]:[[1,fast,any],[2,fast,any],...[3,4,9,10].map(k=>[k,mid,any]),...[5,6,7,8].map(k=>[k,big,any])];
    const blk=c.ko?[[1,fast,any],[10,fast,any],...[2,3,4,5,6,7,8,9].map(k=>[k,mid,any])]:[...[2,7,8,9,10].map(k=>[k,fast,any]) /* the man at two goes with a gunner */,...[1,3,4,5,6].map(k=>[k,big,any])];
    put(unit(c.tm,cov,0),"offN","onm","ori"); const U=unit(c.opp,blk,1); put(U,"defN","dnm","dri");
    if(U&&U.num[0]!=null&&c.legend&&c.legend[1])c.legend=[c.legend[0],Object.assign({},c.legend[1],{list:[[U.num[0],U.nm[0]]]})]; return c }
  /* how long he takes over it: 16 to 20 miles an hour at his best by his Speed and Acceleration, and no short run reaches that */
  const fbRetT=c=>{ const v=7.8+2*fbRt3(c,0,0)("spd","acl"); return Math.max(0.9,c.ret/(0.85*v),Math.sqrt(c.ret/2),c.ko&&koAt()===35?(c.end-60)/8+0.85:0/* the cover men wait on the 40 till it comes down: nobody can be on him before they have run there */) };
  /* the squib (30 December 2026): with the half all but gone, a kick along the ground that takes the return men out of it and a few seconds with it. Only where the next side did start well up; the start is the engine's own */
  const koSq=(left,start,tb)=>{ const h=left>=1800?left-1800:left; return left!=null&&!tb&&h>3&&h<=45&&start>=28&&start<=48 };
  const pk3=(b,o)=>{ const c=Object.assign(b,o); if(!on3())return c; fbUnits(c); const yd=Math.max(0,Math.min(104,c.land)-c.los), sn=c.ko?0.4:0.9, kc=c.ko?sn:sn+0.78, kk=c.ko?2.5:kc+1.15, hang=c.sq?3.3:c.ko?3.95:Math.max(3.1,Math.min(4.6,3.5+(yd-32)*0.04)),
      ld=kk+hang, te=ld+(c.ko&&c.tb?1.3:c.tb?1.1:c.pd===2?3.1:c.fair||!(c.ret>0)?0.7:fbRetT(c)), tot=te+1.3; c.k3={snap:sn/tot,kc:kc/tot,kick:kk/tot,land:ld/tot,end:te/tot,hang}; c.base=tot*1000/1.6; c.reveal=Math.min(0.97,(te+0.15)/tot); return c };
  const rev3=(los,base)=>0.3+Math.max(20,(118-los)*0.9144)/22/(base*1.6/1000);
  /* 60.5: the drives whose plays the engine called itself (53_finish.js, d.tp): the row that ended one, and the rest of them as this file's plays */
  /* 60.97: the play somebody called (football/58_snaps.js): its formation, who it goes to, and what the defense was in. The man is one whose way through it could have come out like this, the first the passer looks for more often */
  function fbkRow(p,e,B,i){ p._cl=e; p._uc=e.fam; if(!p._fm)p._fm=e.sub; if(FB_RUN[e.o]){ const w=FB_RUN[e.o].w, qb=FB_RUN[e.o].qb; if(qb){ p.rc=0; delete p.alt } else { if(!(p.rc===1))p.rc=1; p._ln=w.indexOf(Math.max(...w))*((i+p.from)%2?1:-1) } return p }
    if(p.t==="sack"||p.t==="pen"||p.t==="fum"||p.t==="run")return p; const C=FB_CON[e.o], O=FB_SHAPE[e.sub]||FB_SHAPE.Spread, a=p.t==="inc"?null:Math.max(-3,p.g-(p.g>12?4:p.g>5?2:0)), L=[1,2,3,4,5].filter(k=>C.r[k]&&(!C.only||C.only.indexOf(k)>=0)), W=L.map(k=>{ const r=fbRteOf(e.o,k,O[k][0]<-3,0); return !r||r[0]==="block"?0:(a==null?1:fbRteFit(r[0],a)+0.002)*(k===C.p?2.6:1) }), t=W.reduce((x,y)=>x+y,0); if(!(t>0)){ p.rc=C.p; return p }
    let u=((strHash("rc|"+B.tm+"|"+p.from+"|"+p.sec+"|"+i)>>>0)%9973)/9973*t, j=0; while(j<L.length-1&&(u-=W[j])>0)j++; p.rc=L[j]; delete p.alt; return p }
  /* the touchdown or the interception on a play that was called: his way through that play, where it can have ended there */
  const fbkFits=(c,O)=>{ if(!c._cl||!FB_CON[c._cl.o])return false; const r=fbRteOf(c._cl.o,c.rcv,O[c.rcv]&&O[c.rcv][0]<-3,0); return !!r&&r[0]!=="block"&&fbRteFit(r[0],c.catchY-c.los)>0.02 };
  const tpLast=d=>Array.isArray(d.tp)&&d.tp.length?d.tp[d.tp.length-1]:null;
  function tpPlays(d,B){ const R=d.tp, n=R.length, z=R[n-1], cut=n&&(d.kind==="TD"||d.kind==="INT"||d.kind==="FUM"||z[0]==="fg")?1:0, off=d.q<=2?1800:0, fin=d.left!=null?Math.max(0,d.left-off):0;
    const own=d.home?0:1, use=[0,0]; R.forEach(q=>{ if(q[7]===2)use[own]++; else if(q[7]===3)use[1-own]++ }); const to=[(d.toH||0)+use[0],(d.toA||0)+use[1]];
    const out=R.slice(0,n-cut).map((q,i)=>{ const [t,x,g,down,togo,from,sec,stop,live]=q, p={t,g,down,togo,from,sec,live,stop,end:R[i+1]?R[i+1][6]:d.kind==="PUNT"?Math.min(sec-live,fin+9):fin,to:to.slice()};
      if(stop===2)to[own]--; else if(stop===3)to[1-own]--; p.to2=to.slice();
      if(t==="pen"){ p.fd=g>=togo||fbpAuto(x); p.auto=fbpAuto(x)?1:0; p.own=g<0?1:0; p.flag=x; p.pre=fbpDead(x)?1:0 } else if(t!=="inc"&&g>=togo){ p.fd=true; if(down===4)p.fourth=true } else if(down===4)p.no4=1;
      if(x==="k"){ p.knee=1; p._uc=1; p._fm="Singleback" } else if(x==="s"){ p.spk=1; p._uc=1; p._fm="Singleback" } else if(x==="q"){ p.snk=1; p._uc=1; p._fm="I-form" } else if(x==="h"){ p.hail=1; p._uc=0; p._fm="Trips right" } else if(x==="o")p.oob=1; else if(x==="f"){ p.fks=1; p._uc=1; p._fm="Singleback" } else if(x==="l")p.lat=1;
      sideOf(mulberry32(((d.n||1)*104729+(d.start||0)*131+(d.home?7:13)+i*7919)>>>0),p,B); if(p.knee||p.snk){ p.rc=0; delete p.alt } else if(p.spk||p.hail){ if(p.rc===1||p.rc==null)p.rc=2; delete p.alt } if(q[9])fbkRow(p,q[9],B,i); return p });
    const l=out[out.length-1]; return {plays:out,start:d.start,end:d.kind==="TD"?100:l?Math.max(1,Math.min(99,l.from+(l.t==="inc"?0:l.g))):d.start,left:null,forced:false,conv:!!d.cv} }
  function mkKick(L,d){ const r=mulberry32(((d.n||1)*7919+(d.stall||0)*131+(d.home?17:29))>>>0), los=Math.max(25,Math.min(99,d.stall||75));
    // the kick's own length, as the run of play gives it; some hook, some start wide and curl back (round 70: Ian)
    const good=d.kind==="FG", hook=r()<0.45, wide=r()<0.5?-1:1;
    const B=base(L,d), team=d.home?L.g.home:L.g.away, st=stNums(team), kn=typeof kickerName==="function"?kickerName(team):null;
    const pn=ENGINE_V>=44&&typeof fbSpecP==="function"?fbSpecP(team):null;   // round 136 (engine 44): the holder is the club's punter
    B.legend=[{team,kit:B.kits[d.home?0:1],list:[[st.k,kn?String(kn).split(" ").slice(-1)[0]:"K"],[st.h,pn?String(pn).split(" ").slice(-1)[0]:"holder"]]},B.legend[1]];
    /* how it missed (30 December 2026: every one went wide): off the upright, short from a long way, or blocked, which one miss in eight is; and one good one in seventy goes in off the post */
    const dst=typeof fgDistance==="function"?fgDistance(d.stall||los):Math.round(100-los+17), mu=((strHash("miss|"+B.tm+"|"+(d.n||0)+"|"+(d.start||0)+"|"+los)>>>0)%9973)/9973, ms=good?(mu<0.014?"in":""):mu<0.125?"block":mu<0.225?"post":dst>=54&&mu<0.45?"short":"";
    /* a kick to tie it or win it with the clock all but gone (30 December 2026): three times in five the other side has a timeout left and spends it as he lines it up. The timeouts are worth nothing by then */
    const mg=d.h!=null&&!d.ot?(d.home?d.h-d.a:d.a-d.h)-(good?d.pts||3:0):-9, ice=d.q===4&&mg>=-3&&mg<=0&&((strHash("ice|"+B.tm+"|"+(d.n||0)+"|"+los)>>>0)%5)<3?1:0;
    if(d.rtd&&!good){ /* it comes back the other way (60.95): the kick, then the run */ const k4=4600+15800/1.6, v=rev3(los,4600)*4600/k4; return Object.assign(B,{st,ms:"short",ice,kind:"miss",los,kicker:kn,dist:dst,wide,hook:false,endY:0.5,startY:0.5,rtd:1,opp:B.opp,ry:d.ry||105,fgr:4600/k4,rev0:v,base:k4,reveal:0.955}) }
    return Object.assign(B,{st,ms,ice,kind:good?"fg":"miss",los,kicker:kn,dist:dst,wide,hook:hook&&!ms,
      endY:good?0.5+wide*(0.005+r()*0.03):0.5+wide*(0.085+r()*0.05),startY:hook?(good?0.5+wide*0.09:0.5-wide*0.02):0.5,base:on3()?4600:3400,reveal:on3()?rev3(los,4600):0.82}) }
  /* the man who comes up with it is the man the words name. He was always the same spot on the field, whoever stood there, so the caption said one name and the label over him another: every fumble, and half the interceptions (31 December 2026). The two change places for the clip only; what is credited is not touched */
  function fbWho(c,j){ const i=frame.oldWho||!c.who||!c.dnm?-1:c.dnm.indexOf(c.who); if(i>=0&&i!==j)[c.defN,c.dnm,c.dri].forEach(A=>{ if(A){ const v=A[i]; A[i]=A[j]; A[j]=v } }); return c }
  function mkFum(L,d){ return fbWho(mkFum0(L,d),6) }
  function mkFum0(L,d){ const r=mulberry32(((d.n||1)*7919+(d.stall||0)*131+(d.home?19:31))>>>0), Z=tpLast(d), los=Z?Math.max(1,Math.min(97,Z[5])):Math.max(3,Math.min(97,d.lost||d.stall||50)), l0=Math.round(3+r()*Math.min(8,99-Math.max(3,Math.min(97,d.lost||d.stall||50)))), len=Z?Math.max(0,Math.min(99-los,Z[2])):l0;
    const m=/recovered by (.*)$/.exec(rowText(L,d)), len9=d.rtd&&d.ry?Math.max(0,d.ry-los):len; if(d.rtd)return Object.assign(base(L,d),{kind:"fum",pass:false,los,rcv:1,len:len9,catchY:Math.min(99,los+len9),lane:0.38+r()*0.24,who:m?surname(m[1]):"",base:3200+900+Math.min(99,los+len9)*62,reveal:0.66*3200/(4100+Math.min(99,los+len9)*62),rtd:1}); if(d.dbl)return Object.assign(base(L,d),{kind:"fum",pass:false,los,rcv:1,len,catchY:Math.min(99,los+len),lane:0.38+r()*0.24,who:m?surname(m[1]):"",base:7000,reveal:0.66*3200/7000,dbl:1,spt:100-(retTo(L,d)||0) });
    /* (60.95: whose yards and whose fumble it is changes with it) four lost fumbles in ten are the passer's: he is standing in the pocket looking down the field and somebody gets there (30 December 2026; every one was a back's). The drives whose plays the engine keeps have theirs */
    if(!Z&&fb95()&&los>14&&(strHash("stp|"+(d.n||0)+"|"+(d.home?1:0)+"|"+(d.stall||0)+"|"+(d.lost||0)+"|"+L.g.home)>>>0)%100<42){ const ln=-(6+Math.floor(r()*3)); return fbLs(Object.assign(base(L,d),{kind:"fum",ss:1,qbRun:true,pass:false,los,rcv:1,len:ln,catchY:los+ln,lane:0.47+r()*0.06,who:m?surname(m[1]):"",base:3500,reveal:0.72})) }
    return fbLs(Object.assign(base(L,d),{kind:"fum",pass:false,los,rcv:1,len,catchY:Math.min(99,los+len),lane:0.38+r()*0.24,who:m?surname(m[1]):"",base:3200,reveal:0.66})) }
  function mkDowns(L,d){ const r=mulberry32(((d.n||1)*7919+(d.stall||0)*131+(d.home?23:37))>>>0), los=Math.max(1,Math.min(99,tpLast(d)&&tpLast(d)[5]||d.stall||(d.start||30)+20+Math.round(r()*20))), tg0=d.togo||+((/fourth and (\d+)/.exec(d.note||"")||[])[1])||2, tg=Math.max(1,Math.min(30,tg0)), l0=Math.max(0,tg-1-Math.floor(r()*Math.min(3,tg))), Z=tpLast(d), len=Z?Math.max(0,Math.min(tg-1,Z[2])):l0;
    return Object.assign(base(L,d),{kind:"downs",pass:false,los,rcv:1,len,togo:tg,catchY:Math.min(99,los+len),lane:0.4+r()*0.2,who:"",base:3000,reveal:0.86}) }
  function mkConv(L,d){ const r=mulberry32(((d.n||1)*7919+(d.start||0)*131+(d.home?41:43))>>>0), tg=Math.max(1,Math.min(9,+(/converted on fourth and (\d+)/.exec(d.note||"")||[0,2])[1])),
      los=Math.max(25,Math.min(90,(d.start||25)+12+Math.round(r()*30))), len=tg+Math.round(r()*Math.min(6,95-los-tg));
    return Object.assign(base(L,d),{kind:"conv",pass:false,los,rcv:1,len,togo:tg,catchY:Math.min(99,los+len),lane:0.38+r()*0.24,who:"",base:3000,reveal:0.86}) }
  /* round 154 (engine 54): the two shapes the new overtime puts on the field. Without these a college THIRD
     overtime showed nothing at all in the Full game view: the drive chart, the box score and the play feed all
     named the two-point try and the pitch stayed empty, which is the hole this closes. A try is a play from the
     three, so it borrows the shapes already there: good goes in as a conversion, no good is stopped short of the
     line, and the caption names it rather than calling it a first down. */
  function mkTwo(L,d){ const r=mulberry32(((d.n||1)*7919+(d.home?47:53))>>>0), good=d.pts>0, p0=r()<0.55, pass=d.tc?!fbkRun(d.tc[0]):p0,
      rcv=pass?(r()<0.6?2:3):1, los=97, len=good?3:Math.max(0,Math.round(r()*2));
    return Object.assign(base(L,d),{kind:good?"conv":"downs",two:true,good:good,pass:pass,los:los,rcv:rcv,len:len,togo:3,
      catchY:Math.min(100,los+len),lane:0.38+r()*0.24,who:"",base:3000,reveal:0.86}) }
  /* and the safety, the one thing that ends a pro overtime before the other side has had the ball: the offense
     put down in its own end, so it is drawn from where it was pinned. */
  function mkSaf(L,d){ const r=mulberry32(((d.n||1)*7919+(d.stall||0)*131+(d.home?59:61))>>>0),
      los=Math.max(2,Math.min(9,d.stall!=null?d.stall:4));
    return Object.assign(base(L,d),{kind:"downs",saf:true,pass:false,los:los,rcv:1,len:0,togo:Math.max(1,12-los),
      catchY:los,lane:0.4+r()*0.2,who:"",base:3000,reveal:0.86}) }
  // round 80: the pick from where the ball was lost (d.lost), run back to where they took over (d.retTo: the next drive's
  // start, read ahead in the engine), with the passing side chasing him; the catch comes earlier to leave the run room
  // where they took over: read ahead in the engine, or (a game played before round 80, or simmed) the next drive's start
  function retTo(L,d){ if(d.retTo!=null)return d.retTo; const i=(L.drives||[]).indexOf(d), nx=i>=0?L.drives[i+1]:null; return nx&&nx.start!=null&&(d.lost!=null||d.stall!=null)?nx.start:null }
  function mkPunt(L,d){ const rt=retTo(L,d), lost=d.lost!=null?d.lost:d.stall, r=mulberry32(((d.n||1)*7919+(lost||0)*131+(d.home?47:53))>>>0), los=Math.max(1,Math.min(99,lost)), end=d.rtd?0:100-rt;
    if(d.blk){ const sp=Math.max(-6,Math.min(los-3,d.rtd?los-20:end+3)); return pk3(base(L,d),{kind:"punt",blk:1,rtd:d.rtd||0,los,land:los+38,end:los+38,bs:sp,be:d.rtd?-6:end,ret:0,tb:false,fair:true,lane:0.5,who:"",base:6400,reveal:0.95}) }
    const tb=!d.rtd&&!d.muff&&rt===20&&los+40>=95, uP=(strHash("pd|"+(d.n||1)+"|"+los+"|"+end+"|"+(d.home?1:0))>>>0)%100, zP=end>=88?[20,60,86]:end>=75?[12,24,60]:[7,13,45] /* out of bounds, downed, fair caught, and the rest run back: about as the NFL has them. The seed's first draw gave three fair catches in a hundred where one in four was meant (30 December 2026) */, fair=d.muff?true:!tb&&!d.rtd&&(v0=>fb95()?uP<zP[2]:v0)(r()<0.25);
    if(d.rtd){ const land=d.ry||Math.min(96,los+44); return pk3(base(L,d),{kind:"punt",rtd:1,los,land,end:0,ret:land,tb:false,fair:false,lane:0.22+r()*0.56,who:"",base:6400+land*60,reveal:0.95}) }
    let land=tb?104:fair?end:Math.min(99,end+Math.round(2+r()*Math.min(14,99-end)));
    if(land<=los+15&&!d.muff)land=Math.min(99,los+30); if(d.muff)land=Math.min(99,end+3); /* he drops it, and it is recovered where the next possession starts */
    const ret=tb||fair?0:Math.max(0,land-end);
    /* nobody touches it (30 December 2026: every punt here was caught or went into the end zone). Kicked out over the sideline, the coffin corner of an old punter; or let go by the returner and killed by the gunner near the goal line */
    if(fb95()&&!tb&&!d.muff&&end>50&&end-los>=18){ /* 60.95: the returner's yards and the cover men's tackles are in the season's totals */ if(uP<zP[0])return pk3(base(L,d),{kind:"punt",los,land:end,end,ret:0,tb:false,fair:true,po:1,lane:uP%2?-0.022:1.022,who:"",base:6000,reveal:0.95});
      if(uP<zP[1])return pk3(base(L,d),{kind:"punt",los,land:end-(end>=88?4:7),end,ret:0,tb:false,fair:true,pd:end>=89&&los>=41&&uP%5<3?2:1,lane:0.3+r()*0.4,who:"",base:end>=89&&los>=41&&uP%5<3?8300:6900,reveal:0.95}) }
    return pk3(base(L,d),{kind:"punt",los,land,end,ret,tb,fair,muff:d.muff||0,lane:0.22+r()*0.56,who:"",base:6400+ret*60,reveal:0.95}) }
  function mkPick(L,d){ const r=mulberry32(((d.n||1)*7919+(d.stall||0)*131+(d.home?17:29))>>>0), Z=tpLast(d), los=Z?Math.max(1,Math.min(97,Z[5])):Math.max(3,Math.min(97,d.lost||d.stall||70));
    const rcv=r()<0.6?2:3; let len=Math.round(8+r()*Math.min(25,100-los-2)); if(Z)len=Math.max(3,Math.min(99-los,Z[2]));
    let ret=null; const rtp=retTo(L,d); if(rtp!=null){ const end=d.rtd?0:100-rtp; if(!Z)len=Math.max(3,Math.min(len,Math.round(4+r()*10))); if(d.rtd&&d.ry)len=Math.max(0,Math.min(99-los,d.ry-los)); if(end>los+len)len=Math.min(99-los,end-los+1); ret=Math.max(0,Math.min(99,los+len)-end) }   // round 94: from where he catches it (a pick past 99 is caught at 99: the return ran 4 yards long)
    if(ret!=null){ const m=/intercepted by (.*)$/.exec(rowText(L,d)), fO=d.dbl?0.46:ret>3?0.6:0.86, bO=3400+(fO<0.86?1200+40*ret:0)+(d.dbl?2600:0), run9=on3()&&!d.dbl&&ret>3 /* the run back takes as long as a man takes to run it (31 December 2026): 25 yards in under three seconds left him three yards behind his own play, and the tackle was made without him */, pS=bO*fO, rS=run9?((ret+(d.rtd?6:0))/7.9+0.75)*1000/1.6/(d.rtd?1:0.82):0, f=run9?pS/(pS+Math.max(rS,bO*(1-fO))):fO;
      return fbWho(Object.assign(base(L,d),{_cl:Z&&Z[9]||null,kind:"int",who:m?surname(m[1]):"",pkN:m?m[1]:"",tight:true,pass:true,los,rcv,len,catchY:Math.min(99,los+len),lane:(rcv===2?0.18:0.82)+(r()-0.5)*0.1,base:run9?Math.round(pS/f):bO,reveal:f,f,ret,rn9:run9?1:0,retEnd:100-rtp,rtd:d.rtd||0,dbl:d.dbl||0}),rcv===2?7:8) }
    const m=/intercepted by (.*)$/.exec(rowText(L,d));
    return fbWho(Object.assign(base(L,d),{_cl:Z&&Z[9]||null,kind:"int",who:m?surname(m[1]):"",pkN:m?m[1]:"",tight:true,pass:true,los,rcv,len,catchY:Math.min(99,los+len),lane:(rcv===2?0.18:0.82)+(r()-0.5)*0.1,base:3400,reveal:0.86}),rcv===2?7:8) }
  /* the run of play's line for this drive (driveScript draws its words in drive order from the game's seed, so the
     prefix up to this drive gives the same line the page shows): the clip plays what it says (round 70: Ian, "who
     scored it"; the clip had picked its own pass or run and length) */
  function rowText(L,d){ try{ const i=L.drives.indexOf(d); if(i<0||typeof driveScript!=="function")return ""; const sc=driveScript(L.g,L.drives.slice(0,i+1)); return (sc[sc.length-1]||{}).text||"" }catch(e){ return "" } }
  const surname=n=>String(n||"").split(" ").slice(-1)[0];
  function mk(L,d){
    const g=L.g, tm=d.home?g.home:g.away;
    const r=mulberry32(((d.n||1)*7919+(d.h||0)*131+(d.a||0)*37+(d.home?17:29))>>>0);
    let pass=r()<0.56, len=pass?Math.round(4+r()*45):Math.round(1+r()*30), rcv=pass?(r()<0.62?2:3):1, who="", qbRun=false;
    const T=rowText(L,d), off=(SEA.roster&&SEA.roster[tm])||[], mp=/^(.*?) (\d+)-yd TD pass to (.*)$/.exec(T), mr=/^(.*?) (\d+)-yd TD run$/.exec(T);
    if(mp){ pass=true; len=+mp[2]; who=mp[3]; rcv=off[3]&&off[3].n===who?3:2 }
    else if(mr){ pass=false; len=+mr[2]; who=mr[1]; qbRun=ENGINE_V>=44?off.findIndex(p=>p&&p.n===who)%POS.length===0:!!(off[0]&&off[0].n===who); rcv=1 }
    const los=100-len;
    // most balls are contested: the corner stays with the receiver; now and then he's beaten clean
    const tight=pass&&r()<0.7;
    const catchY=pass?Math.min(104,100+Math.round(r()*6)):104, lane=pass?(rcv===2?0.15:0.85)+(r()-0.5)*0.1:0.4+r()*0.2;
    const inks=hlKits(g.home,g.away).map(k=>k.fill);
    /* round 151: the touchdown is its own clip, NOT one of the drive's plays, so round 114's missed tackle could
       never fire on it: the pitch's broken tackles and the feed's scoring line were about different plays. The
       scoring play gets one too, by the same rule and the same slot table. Drawn LAST, after every existing draw
       off `r`, so the clip's own values (pass, rcv, tight, catchY, lane) keep the sequence they had. */
    const mk=fbMissSlot(pass?"pass":"run",Math.round(los),los,len);
    const zl=tpLast(d), hail=!!(zl&&zl[1]==="h"&&pass&&fbMv());
    return Object.assign(base(L,d),{_cl:zl&&zl[9]||null,kind:"td",pass,len,los,rcv,catchY,lane,who:surname(who),whoN:who,qbRun,tight:tight&&!hail,mk:hail?-1:mk,hail,base:hail?Math.round((fbHailT(los)+0.55)*1000/(0.68*FB_TD_F)):4800+Math.max(0,len-40)*70/* nine seconds of running went by in two and a third: the longer the way, the longer the clip */,reveal:0.86*FB_TD_F,f:0.86*FB_TD_F});   // round 114: the play as long as before, then the celebration
  }
  /* 3D: the down and the distance on the grass behind the line, as a telecast paints them: in the club's colour, an arrow the way they are going */
  const fbGrass=(x,W,H,c,pl,los,ink)=>{ const at=los>=14?los-9:los+pl.togo+6; if(at>92||Math.abs(at-50)<12.5)return; const m=P(W,H,c,at,fbLh(c)?0.395:0.605), kx=W*(1-2*PADX)/120, ky=H*(1-2*PADY)/53.3, d=fbLh(c)?-1:1, T=["","1ST","2ND","3RD","4TH"][pl.down]+" & "+(los+pl.togo>=100?"GOAL":Math.max(1,Math.round(pl.togo)));
    x.save(); x.translate(m[0],m[1]); x.scale(kx/54,ky/38); x.font="800 100px 'Barlow Condensed',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; const w=x.measureText(T).width/2; x.globalAlpha=0.9; x.fillStyle="rgba(8,12,20,.55)"; x.fillRect(-w-24,-52,2*w+48,104); x.beginPath(); x.moveTo(d*(w+24),-52); x.lineTo(d*(w+78),0); x.lineTo(d*(w+24),52); x.fill(); x.fillStyle="#fff"; x.fillText(T,0,6); x.restore() };
  /* the teams change ends after the first and the third quarter, and which end each has is settled afresh for the second half (1 January 2027, Ian: "Yes, in every sport that does"). In overtime the professionals choose again and change
     after each period; in college both sides attack the one end. A play is worked out as it always was, the home side to the left, and turned round as it is drawn: c._rv, for the play on the screen */
  const fbLh=c=>!!c.home!==!!c._rv, fbQof=(c,i)=>{ const b=c.bk; if(c.ot||c.q>=5||!b||!b.f)return c.q; const h=c.q<=2?1800:0; if(i!=null&&c.plays&&c.plays[i])return fbQC(c.tp?h+c.plays[i].sec:fbLeftAt(b,hlLerp(b.x0,b.x1,fbGone(c,i))),c.q)[0]; return fbQC(c.tk?h+Math.max(0,c.tk[0]):fbLeftAt(b,b.at==null?b.x1:b.at),c.q)[0] };
  const fbTurn=(c,i)=>{ if(typeof ENDS_OFF!=="undefined")return c._rv=false; if(!c.bk&&c._rv!=null)return c._rv; const q=fbQof(c,i), h=strHash("ends|"+c.hm+"|"+c.aw+"|"+(SEA&&SEA.year))>>>4; if(q>=5&&typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb")return c._rv=!!c.home!==!!((h>>>2)+q&1); return c._rv=!!((q<=2?h:q<=4?h>>>1:h>>>2)+q&1) };
  const P=(W,H,c,yd,y)=>{ const f=Y(yd), X=fbLh(c)?1-f:f, YY=fbLh(c)?1-y:y; return [W*PADX+X*W*(1-2*PADX), H*PADY+YY*H*(1-2*PADY)] };
  function pitch(x,W,H){
    const bg=x.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#161B26"); bg.addColorStop(1,"#0E121A"); x.fillStyle=bg; x.fillRect(0,0,W,H);
    const L=W*PADX, T=H*PADY, w=W*(1-2*PADX), h=H*(1-2*PADY);
    // the sideline apron, then turf mown in five-yard bands
    x.fillStyle="#24602E"; x.fillRect(L-W*0.008,T-H*0.03,w+W*0.016,h+H*0.06);
    hlGrass(x,L,T,w,h,{bands:24,base:"#2B7536",alt:"#32823E",seed:21});
    // the end zones: painted, with the diagonal stripes
    [0,110].forEach(y0=>{ const ex=L+w*y0/120, ew=w*10/120; x.fillStyle="rgba(20,40,90,.55)"; x.fillRect(ex,T,ew,h);
      x.save(); x.beginPath(); x.rect(ex,T,ew,h); x.clip(); x.strokeStyle="rgba(255,255,255,.08)"; x.lineWidth=ew*0.12;
      for(let k=-h;k<ew+h;k+=ew*0.35){ x.beginPath(); x.moveTo(ex+k,T); x.lineTo(ex+k-h,T+h); x.stroke() } x.restore() });
    const lw=Math.max(1,W/700);
    hlLines(x,lw,()=>{
      x.strokeRect(L,T,w,h);
      for(let yd=0;yd<=100;yd+=5){ const px=L+w*Y(yd); x.lineWidth=yd===0||yd===100?lw*2.2:yd%10?lw*0.8:lw; x.beginPath(); x.moveTo(px,T); x.lineTo(px,T+h); x.stroke() }
      // the hash marks, every yard, at the sidelines and between the hashes
      x.lineWidth=lw*0.7; for(let yd=1;yd<100;yd++){ if(yd%5===0)continue; const px=L+w*Y(yd);
        [[T,T+h*0.025],[T+h-h*0.025,T+h],[T+h*0.4,T+h*0.415],[T+h*0.585,T+h*0.6]].forEach(([a,b])=>{ x.beginPath(); x.moveTo(px,a); x.lineTo(px,b); x.stroke() }) }
    });
    // the numbers, with their direction arrows, as painted on the field: their feet to the nearer sideline, so the near row reads upright (24 December 2026: they stood the other way up)
    const fs=Math.max(8,Math.round(h/13)); x.font=`700 ${fs}px 'Barlow Condensed',Impact,sans-serif`; x.textAlign="center"; x.textBaseline="middle";
    [10,20,30,40,50,60,70,80,90].forEach(yd=>{ const v=Math.min(yd,100-yd), px=L+w*Y(yd);
      [[T+h*0.15,Math.PI],[T+h*0.85,0]].forEach(([py,rot])=>{ x.save(); x.translate(px,py); x.rotate(rot); x.fillStyle="rgba(246,250,242,.8)"; x.fillText(String(v),0,0);
        if(yd!==50){ const sd=yd<50?-1:1, ax=sd*(x.measureText(String(v)).width/2+fs*0.3)*(rot?-1:1); x.beginPath(); x.moveTo(ax+sd*fs*0.22*(rot?-1:1),-fs*0.3); x.lineTo(ax,-fs*0.42); x.lineTo(ax,-fs*0.18); x.closePath(); x.fill() }
        x.restore() }) });
    // the goalposts, seen from above
    [L,L+w].forEach((gx,k)=>{ const sd=k?1:-1; x.strokeStyle="#F2D24B"; x.lineWidth=2.4; x.beginPath(); x.moveTo(gx+sd*w*0.006,T+h*0.45); x.lineTo(gx+sd*w*0.006,T+h*0.55); x.stroke();
      x.beginPath(); x.moveTo(gx,T+h*0.5); x.lineTo(gx+sd*w*0.006,T+h*0.5); x.stroke() });
  }
  function idle(x,W,H){}   // round 67: nothing to say until something happens (Ian)
  /* the end zones in the two sides' colours with their names, as the drive chart has them */
  function endZones(x,W,H,c){ if(typeof M3!=="undefined"&&M3.rec)return;   /* the 3D ground has the home club's name in both already */
    [[-10,fbLh(c)?c.hm:c.aw],[100,fbLh(c)?c.aw:c.hm]].forEach(([y0,team])=>{ const a=P(W,H,c,y0,0), b=P(W,H,c,y0+10,1), l=Math.min(a[0],b[0]), w=Math.abs(b[0]-a[0]), tp=Math.min(a[1],b[1]), h=Math.abs(b[1]-a[1]);
      const k=c.kits[team===c.hm?0:1]; x.save(); x.globalAlpha=0.78; x.fillStyle=k.fill; x.fillRect(l,tp,w,h); x.globalAlpha=1;
      const nm=String(team).toUpperCase(), fs=Math.max(8,Math.min(w*0.62,h/Math.max(4,nm.length)*1.25)); x.translate(l+w/2,tp+h/2); x.rotate(l<W/2?-Math.PI/2:Math.PI/2);
      x.font=`800 ${fs}px 'Barlow Condensed',Impact,sans-serif`; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle=k.num; x.globalAlpha=0.9; x.fillText(nm,0,1,h*0.92); x.restore();
      /* round 154: the end zones are the one piece of the surface football paints per-clip, from frame(), which
         core runs AFTER wxPaintTint. So the sky landed on the whole canvas and then these two rects were painted
         back over it at 0.78, and the snow stopped dead at the goal lines: measured at severity 2, the field
         whitened 41 to 52% and these whitened 7 to 14%, with x=10 (base green 30) at 43% against x=20 (base
         green 28) at 8% proving it was draw order and not the blend. Re-lay the sky on the rect just painted,
         after the restore so it covers the club's name too, exactly as the tint covers the yard numbers. The
         core helper reads the same skin as the rest of the surface, so the two cannot drift apart, and it is a
         no-op indoors, on a clear day and below engine 54. */
      if(typeof wxPaintTintRect==="function")wxPaintTintRect(x,l,tp,w,h); }) }
  // a punt: the snap back to the punter, the ball up and away, the coverage team down the field, the returner under it and
  // back to where they take over (or a fair catch, or a touchback)
  const RT_sd=q=>q?q.sd:1;
  function puntFrame(x,W,H,c,t){ fbUnits(c); const tR=t; if(c.blk){ const kk=(c.k3?c.k3.kick:0.24); if(t>kk)t=kk*0.9995 }
    const k3=c.k3||null, kt=!!(c.ko&&c.tb), snap=k3?k3.snap:0.12, kick=k3?k3.kick:kt?0.29:0.24, landT=k3?k3.land:kt?0.71:0.58, tEnd=k3?k3.end:kt?0.87:0.92, kc=k3?k3.kc:kick, stp=k3&&!c.ko?2.6:0, pY=c.ko?c.los-4:Math.max(-9.5,c.los-13), r=Math.max(4.5,W/100), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0];
    const mz=()=>{ const a=P(W,H,c,c.los,0.5), b=P(W,H,c,c.los+10,0.5); return Math.hypot(b[0]-a[0],b[1]-a[1])/9.144/W }, pX=t=>pY+stp*Math.pow(Math.max(0,Math.min(1,(t-kc)/Math.max(1e-6,kick-kc))),1.3);   /* a metre, in the units a ball's height is drawn in; and the punter's two steps into it */
    let bx,by,z=0; const ret=c.ret, rs=Math.max(0,Math.min(1,(t-landT)/(tEnd-landT)));
    const dyn=c.ko&&koAt()===35, OY=[0,0.07,0.93,0.17,0.27,0.37,0.46,0.54,0.63,0.73,0.83], RT=(M3.rec?k3:fbFlat2())&&ret>0&&!c.fair&&!c.tb?(h=>({tk:c.ko&&koAt()===35&&c.lane>=0.45?10:1/* the one on his side of the field: the other had forty yards to run and got there after he was down */,sd:h%3?1:-1,s0:0.45*Math.min(1,Math.max(0.1,(ret-6)/16))/* a short one: he has to set off sooner to be there */,wv:((h>>>4)%7-3)*0.016}))(strHash("ret|"+c.tm+"|"+c.los+"|"+c.land+"|"+ret)>>>0):null,
      /* the 3D view: he gets up to speed and is at it when he is hit. He used to brake to a stop on his own, the cover men stopped two yards off him, and then he fell over (26 December 2026) */
      eR=s=>{ if(!RT)return hlEase(s); s=Math.max(0,Math.min(1,s)); const a=0.3; return (s<a?s*s/(2*a):s-a/2)/(1-a/2) }, retAt=s=>[hlLerp(c.land,c.end,eR(s)*(c.rtd?1+6/Math.max(20,c.land):1)),hlLerp(c.lane,0.5,eR(s)*0.4)+(RT?RT.wv*Math.sin(2*Math.PI*Math.min(1,s)):0)];
    if(t<snap||c.ko&&t<kick){ bx=c.los; by=0.5 } else if(t<kc){ const s=(t-snap)/(kc-snap); bx=hlLerp(c.los,pY,s); by=0.5; if(k3)z=(0.35+0.75*s)*mz() } else if(t<kick){ bx=pX(t); by=0.5; z=1.05*mz() }
    else if(t<landT){ const s=(t-kick)/(landT-kick); bx=hlLerp(c.ko?c.los:pY+stp,c.land,s); by=hlLerp(0.5,c.lane,s); z=k3?(hlLerp(c.ko?0.1:0.7,c.tb&&!c.ko||(c.pd||c.po)&&!puntFrame.oldH?0.1/* nobody catches it: down to the grass, not from catching height to the grass in one picture */:1.4,s)+4.9*k3.hang*k3.hang*s*(1-s))*mz():Math.sin(s*Math.PI)*0.16; if(c.sq){ bx=hlLerp(c.los,c.land,1-Math.pow(1-s,1.35)); z=k3?(0.12+(0.75+1.5*(1-s))*Math.abs(Math.sin(s*Math.PI*5.5)))*mz():0.012*Math.abs(Math.sin(s*Math.PI*5.5)) } }
    else if(kt){ bx=c.land; by=c.lane } else if(c.tb&&k3&&!frame.oldTb){ /* it comes down in the end zone, takes two or three hops and runs out of the back of it (31 December 2026, Ian: "it froze instead of bouncing"): it stopped dead where it landed and slid four yards along the grass */ const s=(t-landT)*(c.base*1.6/1000), e=1-Math.exp(-s*1.25); bx=c.land+9.5*e; by=c.lane+(c.lane<0.5?-1:1)*0.03*e; z=(0.04+1.75*Math.abs(Math.sin(s*3.9))*Math.exp(-s*1.15))*mz() } else if(c.tb){ bx=Math.min(110,c.land+rs*4); by=c.lane } else { const q=retAt(rs); bx=q[0]; by=q[1] }
    // the punting side: a line of eleven, the gunners wide, all running down the field after the kick
    /* the 3D view: a man who has been holding his block sets off when the ball is kicked, and runs at a steady pace */
    const go3=M3.rec&&!c.ko?(q=>(q-0.09*(1-Math.exp(-q/0.09)))/0.91)(Math.max(0,Math.min(1,(t-kick)/(landT-kick)))):null;
    const off=[...Array(11)].map((_,i)=>{ if(i===0){ if(c.ko){ const ld=k3&&M3.rec?0.24*kick/2.5:0, tk=t+ld, e=Math.max(0,(tk-0.05)/(kick-0.05)); /* a runner in the 3D view settles in behind his mark, so his mark leaves early */ return tk<kick?[c.los-0.9-8*(1-Math.pow(Math.min(1,e),k3?1.3:1.5)),0.5-0.035*(1-Math.min(1,e))]:[c.los-0.9+Math.min(18,(tk-kick)*70),0.5] } return t<kick?[k3?pX(t):pY,0.5]:[pY+stp+(t-kick)*8,0.5] }
      if(dyn){ const e=t<=landT?0:RT&&!M3.rec?eR((t-landT)/(tEnd-landT)):Math.pow(Math.min(1,(t-landT)/(tEnd-landT)),0.75), q=c.rtd?(p=>[p[0]+hlLerp(0,2*(i===1||i===10?1.8:3+(i%4)*1.7)+1.5,rs),p[1]])(retAt(rs)):retAt(rs), fr=i===1||i===10, w=c.tb?0.12:fr?0.98:i===5||i===6?0.8:0.5+(i%3)*0.07, o2=fr?(i===1?1:1.8):3+(i%4)*1.7, sp=fr?(i===1?-0.012:0.02):(OY[i]-0.5)*0.5;
        return [hlLerp(100-40,c.tb?70:q[0]-o2,e*w),hlLerp(OY[i],c.tb?OY[i]:q[1]+sp,e*w)] }
      const y0=c.ko?[0,0.05,0.95,0.14,0.23,0.32,0.41,0.59,0.68,0.77,0.86][i]:i<=2?(i===1?0.06:0.94):0.3+(i-3)*0.055, y1=c.ko?hlLerp(y0,c.lane,0.2)/* a kick is covered in lanes, right across the field, until the man with the ball commits: all ten ran into the middle fourteen metres before it had come down (27 December 2026) */:c.lane+((i%5)-2)*0.07, s=Math.max(0,Math.min(1,(t-(c.ko?kick:snap))/(landT-(c.ko?kick:snap)))), fy=c.ko?c.los+Math.min(c.land-c.los-6,33+(i*7%5)*1.4)*Math.pow(s,1.12):hlLerp(c.los,c.land-3-(i%4)*2,go3!=null&&i>2?go3*0.73/* the line lets go of its blocks at the kick: thirty yards by the time it comes down, not thirty-six */:hlEase(s)*(i<=2?1:0.85));
      // round 113 (Ian: "at the tackle it's like seven players from the kicking team"): the two gunners and the nearest
      // cover man get to him; the rest close in but are held up by blockers, a few yards off and spread across
      const chase=Math.max(0,Math.min(1,(t-landT)/(tEnd-landT))); const q=c.rtd?(p=>[p[0]+hlLerp(0,9+(i%4)*3,chase),p[1]])(retAt(chase)):retAt(chase), w=i<=2?0.95:i===5||i===6?0.75:(ENGINE_V>=34&&!c.fair&&!c.tb&&c.ret>0&&i>=2&&i<=9?0.25:0.42), lw=c.ko&&i!==(RT?RT.tk:-1)?i<=2?0.6:i===5||i===6?0.7:0.42:1, off2=i<=2?1.5:c.ko?4+(i*3%8)*1.6:5+(i%4)*2.2, sp=i<=2?0.04:0.09+((i%3)*0.05);
      if(c.ko&&t<kick)return [c.los-1-5*(1-Math.max(0,Math.min(1,(t-0.09)/(kick-0.09)))),y0];   // a run-up to the line, all together
      return t<=snap?[c.los-0.5,y0]:[hlLerp(fy,q[0]+(ENGINE_V>=34?-off2:off2),chase*w),hlLerp(hlLerp(y0,y1,s),q[1]+((i%2)?sp:-sp),chase*w*lw)] });   // round 121: the cover men in front of him (they came at him from behind)
    /* one of the men who come free is the one who gets him, from in front */
    if(RT&&t>landT){ const w=hlEase(Math.max(0,Math.min(1,(rs-RT.s0)/(0.92-RT.s0)))), q=retAt(rs), o=off[RT.tk]; off[RT.tk]=[hlLerp(o[0],q[0]-(c.rtd?-2.2:M3.rec?0.75:1.3),w),hlLerp(o[1],q[1]+RT.sd*0.007,w)] }
    // round 113 (Ian: "my returner was standing in the endzone"): on a touchback he stands at his own 5 and lets it go
    // (a kickoff: he goes back under it, catches it in the end zone and takes a knee)
    const rS=kt?[hlLerp(98,c.land,hlEase(Math.max(0,Math.min(1,(t-kick)/(landT-0.04-kick))))),c.lane]:c.tb?[96,c.lane]:c.sq?[hlLerp(97,c.land,hlEase(Math.max(0,Math.min(1,(t-kick)/(landT-kick))))),c.lane]:[c.land,c.lane];
    const KM=i=>c.ko&&!dyn?[0,1,4,6,7,9,2,3,5,8,10][i]:i;   /* a kick: each blocker takes the man in his own lane, not the one with his number across the field */
    const def=[...Array(11)].map((_,i)=>{ if(i===0){ return t<landT?rS:c.tb?rS:retAt(rs) }
      if(dyn){ const front=i>=2&&i<=8, h=i===10?[91,c.lane>0.5?c.lane-0.27:c.lane+0.27]:[front?65:69,i===1?0.38:OY[i]]; if(t<=landT)return h; const e=Math.min(1,(t-landT)/(tEnd-landT)), R0=retAt(rs);
        if(c.tb)return h; if(i===1||i===10){ const f=off[i===1?1:10], g=[hlLerp(R0[0],f[0],0.42),hlLerp(R0[1],f[1],0.42)], k=hlEase(Math.min(1,e*1.5))*0.8, by9=RT&&i===RT.tk?hlEase(Math.max(0,Math.min(1,(e-0.45)/0.45))):0; /* beaten: he is left a few yards wide of it */ return [hlLerp(h[0],g[0],k)+2.2*by9,hlLerp(h[1],g[1],k)-RT_sd(RT)*0.075*by9] }   /* the two loose men go for the two who come free */
        const o=off[i], dx=R0[0]-o[0], dy=(R0[1]-o[1])*53, m=Math.hypot(dx,dy)||1, k=hlEase(Math.min(1,(t-landT)*(c.k3?c.base*1.6/1000:6)/0.7)); return [hlLerp(h[0],o[0]+dx/m*1.1,k),hlLerp(h[1],o[1]+dy/m*1.1/53,k)] }
      const y=c.ko?(i<=6?0.12+(i-1)*0.152:0.2+(i-7)*0.2):0.2+(i-1)*0.065, d0=c.ko?(i<=6?c.los+12:c.land-24-(i%2)*7):i<=6?c.los+1:c.land-12-(i%3)*4, s=go3!=null&&i<=6?go3:Math.max(0,Math.min(1,(t-snap)/(landT-snap)));
      const p0=[hlLerp(d0,c.land-8-(i%4)*3,s*(i<=6?0.7:0.4))-(t>landT?rs*Math.min(ret,10)*0.5:0),c.ko&&ENGINE_V>=34&&!c.fair&&!c.tb&&ret>0&&i>=2&&i<=9&&off[KM(i)]?hlLerp(y,off[KM(i)][1],hlEase(Math.min(1,s/0.8)))/* he drifts across to his man's lane while the ball is in the air, and meets him there: four of them went sideways at six metres a second as it came down (27 December 2026) */:hlLerp(y,c.lane+((i%3)-1)*0.12,s*(c.ko?0.22:0.5))];
      // round 121 (Ian: "on punt returns it doesn't look like anyone on the receiving team is trying to block"): from engine
      // 34, as the ball comes down most of the return team pick up a man in coverage and stay on him, between him and the
      // returner (the gunners' men too); the two or three free cover men are the ones who get to him
      if(ENGINE_V>=34&&!c.fair&&!c.tb&&ret>0&&i>=2&&i<=9&&off[i]&&t>landT-0.12){ const e=hlEase(Math.min(1,(t-(landT-0.12))/(c.ko?0.24:0.18))), R0=retAt(rs), o=off[KM(i)], dx=R0[0]-o[0], dy=(R0[1]-o[1])*53, m=Math.max(c.ko?3.5:0.01,Math.hypot(dx,dy));   /* (he comes round his man as the returner goes by, he does not jump to the other side of him) */
        const blk=[o[0]+dx/m*1.1,o[1]+dy/m*1.1/53]; return [hlLerp(p0[0],blk[0],e),hlLerp(p0[1],blk[1],e)] }
      return p0 });
    /* the 3D view: the punter's line meets the rush and holds it till the ball is away; on the return each blocker has hold of his man */
    if(fbFlat2())fbCap(off,def,c,t*(c.dur||c.base)/1000,bx,by);
    /* a punt in the 3D view (Ian, 27 December 2026: "the players on the kicking team just kind of stopped before reaching the returner and waiting for them to catch it"; Instinct: one even file, no gunners, no protector).
       Seven on the line, a protector five yards back, a gunner wide on each side with a man on him. The cover men run through the catch: nobody brakes till the ball is caught, and for a fair catch the gunners pull up in front of him.
       In yards and seconds from the snap; a man's run after the catch starts at the pace he had, and ends where he used to end */
    const P3=M3.rec&&k3&&!c.ko&&!puntFrame.old; if(P3){ const tot=c.base*1.6/1000, ts=(t-snap)*tot, tk=(kick-snap)*tot, tl=(landT-snap)*tot, te=Math.max(0.6,(tEnd-landT)*tot), back=!c.fair&&!c.tb&&ret>0, ly=i=>0.5+(i-6)*0.034, QE=(p=>c.rtd?[p[0]+13,p[1]]:p)(retAt(1));
      const run=(u,T,lag)=>{ const g=v=>v-lag*(1-Math.exp(-Math.max(0,v)/lag)); return u<=0?0:g(u)/g(T) }, vel=(T,lag)=>(1-Math.exp(-T/lag))/(T-lag*(1-Math.exp(-T/lag)));   /* off the mark, then a steady pace; and that pace as he gets there */
      const go=(x0,y0,t0,lag,xL,yL,xE,yE)=>{ const T=tl-t0-(back?0:0.45), vx=(xL-x0)*vel(T,lag), vy=(yL-y0)*vel(T,lag), u=ts-t0; if(u<=T){ const q=run(u,T,lag); return [hlLerp(x0,xL,q),hlLerp(y0,yL,q)] }
        if(!back){ const k=0.62*(1-Math.exp(-(u-T)/0.62)); return [xL+vx*k,yL+vy*k] } const q=Math.min(1,(u-T)/te), h1=q*q*q-2*q*q+q, h2=q*q*(3-2*q); return [xL*(1-h2)+vx*te*h1+xE*h2,yL*(1-h2)+vy*te*h1+yE*h2] };
      for(let i=1;i<=10;i++){ if(i<=2){ const sd=i===1?-1:1, y0=i===1?0.07:0.93, gap=back?Math.max(4.5,Math.min(17,ret+4.4*te-(i===1?0:-2.5))):6.5+i*0.5; off[i]=t<snap?[c.los-0.6,y0]:go(c.los-0.6,y0,0,0.8,c.land-gap,c.lane+sd*(back?0.05:0.035),QE[0]-1.5,QE[1]+(i===2?0.05:-0.04)) }
        else { const pr=i===10, x0=pr?c.los-5.2:c.los-0.5-0.9*Math.min(1,Math.max(0,ts/tk)), y0=pr?0.532:ly(i), f=[0.8,0.72,0.77,0.7,0.79,0.74,0.82,0.68][i-3], near=i===5||i===6, xL=hlLerp(c.los,c.land,f), yL=hlLerp(y0+(i-6.5)*0.055,c.lane,0.35), o2=5+(i%4)*2.2, w=near?0.75:0.45; off[i]=ts<=tk?[x0,y0]:go(pr?x0:c.los-1.4,y0,tk+(pr?0.25:0.05),0.45,xL,yL,hlLerp(xL,QE[0]-o2,w),hlLerp(yL,QE[1]+((i%2)?1:-1)*(0.09+(i%3)*0.05),w)) } }
      if(RT&&t>landT){ const w=hlEase(Math.max(0,Math.min(1,(rs-RT.s0)/(0.92-RT.s0)))), q=retAt(rs), o=off[1]; off[1]=[hlLerp(o[0],q[0]+(c.rtd?2.2:-0.75),w),hlLerp(o[1],q[1]+RT.sd*0.007,w)] }
      const R0=t<landT?rS:retAt(rs), on=(o,d,ex)=>{ const dx=R0[0]-o[0], dy=(R0[1]-o[1])*53, m=Math.max(3.5,Math.hypot(dx,dy)); return [o[0]+dx/m*d,o[1]+(dy/m*d+(ex||0))/53] }, hold=back?hlEase(Math.max(0,Math.min(1,(ts-tl)/0.9))):0;
      for(let i=1;i<=10;i++){ if(i===2||i===10){ const o=off[i===2?2:1], sd=i===2?-1:1, b9=i===10&&RT?hlEase(Math.max(0,Math.min(1,(rs-0.4)/0.4))):0; def[i]=t<snap?[c.los+1.2,o[1]+sd*0.012]:[o[0]+hlLerp(1.4,0.3,Math.min(1,ts/1.2))-2.5*b9,o[1]+sd*(hlLerp(0.012,0.028,Math.min(1,ts/1.2))-0.002*hold+0.03*b9)] }   /* the man on each gunner runs with him, inside him; the one on the man who makes the tackle is left behind */
        else if(i===9){ const h=[c.land-13,c.lane>0.5?c.lane-0.14:c.lane+0.14]; const q=on(off[9],1.1), e=back?hlEase(Math.max(0,Math.min(1,(ts-tl+0.5)/1.5))):0; def[9]=[hlLerp(h[0],q[0],e),hlLerp(h[1],q[1],e)] }
        else { const j=i===1?10:i, o=off[j], st=i===1?[c.los+1,ly(9)+0.05]:[c.los+1,ly(i)]; if(ts<=tk){ const e=hlEase(Math.max(0,Math.min(1,ts/(i===1?1.1:0.45)))), h=i===1?[o[0]+1.3,o[1]+0.012]:[o[0]+1.2,o[1]]; def[i]=t<snap?st:[hlLerp(st[0],h[0],e),hlLerp(st[1],h[1],e)] } else { const e=hlEase(Math.min(1,(ts-tk)/1.2)); def[i]=on(o,hlLerp(hlLerp(1.2,2.3,e),1.1,hold),1.1*(i%2?1:-1)*e*(1-hold)) } } } }
    /* 60.95: a kick that is blocked: a man through the middle gets both hands to it, it comes off him the wrong way, and one of his own is on it. And a punt dropped: off the returner's hands, with a gunner on top of it */
    const kB=kick, totS=c.base*1.6/1000, sB=c.blk?(tR-kB)*totS:-9, own9={}; let bat9=null; if(c.blk){ const x1=pY+stp+1.1, B9=5, S9=4, w=hlEase(Math.max(0,Math.min(1,1+sB/0.8))); if(w>0)def[B9]=[hlLerp(def[B9][0],x1+0.5-Math.min(2.2,Math.max(0,sB)*3),w),hlLerp(def[B9][1],0.507,w)];
      if(sB>=0){ const e=1-Math.exp(-sB*1.5), bx9=hlLerp(x1,c.bs,e), by9=0.5+0.05*e, tg=1.55, k=hlEase(Math.min(1,sB/tg)), run=Math.max(0,sB-tg), X=c.rtd?Math.max(-7,c.bs-(run<1?run*run*3.5:3.5+7.4*(run-1))):hlLerp(c.bs,c.be,Math.min(1,run/0.8)); bx=sB<tg?bx9:X; by=by9; z=sB<tg?(0.25+1.6*Math.abs(Math.cos(sB*4.2))*Math.exp(-sB*1.3))*mz():0;
        def[S9]=sB<tg?[hlLerp(def[S9][0],bx9+0.3,k),hlLerp(def[S9][1],by9,k)]:[X+0.2,by9]; if(sB>=tg)own9.d=S9;
        const q=hlEase(Math.max(0,Math.min(1,(sB-0.35)/1.9))); off.forEach((p,i)=>{ if(i)off[i]=[hlLerp(p[0],bx+2.2+(i%4)*1.9,q*0.8),hlLerp(p[1],by+((i%3)-1)*0.07,q*0.8)]; else if(sB>0.3)off[0]=[hlLerp(p[0],bx+1.6,q),hlLerp(p[1],by+0.03,q)] }); def.forEach((p,i)=>{ if(i!==S9&&i!==B9&&i!==0&&i!==2&&i!==10)def[i]=[hlLerp(p[0],bx+3+(i%3)*2.1,q*0.7),hlLerp(p[1],by+((i%2)?0.09:-0.09),q*0.7)] }) } }
    if(c.muff&&t>landT){ const s=(t-landT)*totS, e=1-Math.exp(-s*2.4); bx=c.land-(c.land>c.end?c.land-c.end:2.6)*e; by=c.lane+0.02*e; z=s<1?(0.25+1.0*Math.abs(Math.cos(s*5))*Math.exp(-s*2))*mz():0; const k=hlEase(Math.min(1,s/0.95)); off[1]=[hlLerp(off[1][0],bx-0.3,k),hlLerp(off[1][1],by,k)]; if(s>0.95)own9.o=1; const k2=hlEase(Math.max(0,Math.min(1,(s-0.25)/0.9))); def[0]=[hlLerp(def[0][0],bx+0.8,k2),hlLerp(def[0][1],by+0.01,k2)] }
    if(c.pd===2&&!puntFrame.oldBt&&t>snap){ /* the man who bats it back has to be there: he sets off at the snap and runs flat out for the goal line. He was eight yards short of it as the ball turned in the air by itself (Ian, 31 December 2026) */
      const T0=Math.max(1.5,Math.min(3.1,(tEnd-landT)*totS))*0.52, tm=landT+T0/totS, Y=c.lane+0.02, x0=c.los, d9=99.9-x0, all=(tm-snap)*totS-0.5, u=Math.max(0,Math.min(1,((t-snap)*totS-0.35)/Math.max(1,all-0.35))), e=u<0.12?u*u/0.24:u-0.06, f=e/0.94; off[1]=[hlLerp(x0,99.9,f),hlLerp(off[1][1],Y,hlEase(Math.max(0,(f-0.35)/0.65)))]; def[2]=[Math.min(off[1][0]+0.3,def[2][0]),def[2][1]] }
    if(c.pd){ /* it comes down in front of him, he gets out of its way with his arms out, and the gunner has it before the goal line */ const s=Math.max(0,(t-landT)*totS), T9=c.pd===2?Math.max(1.5,Math.min(3.1,(tEnd-landT)*totS)):Math.max(0.7,Math.min(1.5,(tEnd-landT)*totS)), e=(1-Math.exp(-Math.min(s,T9)*1.6))/(1-Math.exp(-T9*1.6)); if(t>landT){ bx=hlLerp(c.land,c.end-0.4,e); by=c.lane+0.012*e; z=s<T9?(0.15+1.5*Math.abs(Math.sin(s*4.4))*Math.exp(-s*1.5))*mz():0 } const a=hlEase(Math.max(0,Math.min(1,(t-landT+0.09)/0.12))), sd=c.lane<0.5?1:-1; def[0]=[c.land-3.2-1.5*a,c.lane+sd*(0.035+0.09*a)];
      const k=hlEase(Math.max(0,Math.min(1,(s+0.5)/(T9+0.3)))); if(t>landT-0.5/totS){ off[1]=[hlLerp(off[1][0],Math.min(c.end+0.5,bx+0.5),k),hlLerp(off[1][1],by,k)]; off[2]=[hlLerp(off[2][0],bx-1.6,k*0.9),hlLerp(off[2][1],by+0.03,k*0.9)] } if(s>=T9-0.1)own9.o=c.pd===2?2:1;
      if(c.pd===2&&t>landT-1.4/totS){ /* it is going in: the first man down turns at the goal line, goes up and bats it back into the field, and the second one falls on it (30 December 2026, Ian: "saving punts from going to touchback") */ const tb9=T9*0.52, Y=c.lane+0.02, sd9=c.lane<0.5?1:-1, k1=Math.max(0,Math.min(1,((t-landT)*totS+1.4)/(tb9+1.05))), o0=c._p1=c._p1||off[1].slice(), o2=c._p2=c._p2||off[2].slice();
        if(s<tb9){ const q=s/tb9; if(t>landT){ bx=hlLerp(c.land,99.4,q); by=hlLerp(c.lane,Y,q); z=(0.15+(q<0.5?1.1*Math.sin(Math.PI*q*2):1.75*Math.sin(Math.PI*0.5*(q-0.5)*2)))*mz() } } else { const w=Math.min(1,(s-tb9)/Math.max(0.3,T9-tb9-0.15)), e9=1-(1-w)*(1-w); bx=hlLerp(99.4,c.end,e9); by=Y+sd9*0.03*e9; z=(0.15+(w<0.45?1.75*Math.cos(Math.PI*0.5*w/0.45):0.5*Math.sin(Math.PI*(w-0.45)/0.55)))*mz() }
        off[1]=[hlLerp(o0[0],99.9,k1),hlLerp(o0[1],Y,k1)]; const k2=hlEase(Math.max(0,Math.min(1,(s+0.9)/(T9+0.8)))); off[2]=[hlLerp(o2[0],c.end-0.35,k2),hlLerp(o2[1],Y+sd9*0.03,k2)]; bat9=s-tb9 } }
    else if(c.po){ const s=Math.max(0,(t-landT)*totS), o=c.lane<0.5?-1:1; if(t>landT){ const e=1-Math.exp(-s*1.7); bx=c.land+2.5*e; by=c.lane+o*0.05*e; z=(0.1+0.9*Math.abs(Math.sin(s*4))*Math.exp(-s*1.8))*mz() } def[0]=[c.land-2.5,hlLerp(0.5,o<0?0.1:0.9,hlEase(Math.max(0,Math.min(1,(t-kick)/(landT-kick)))))]; const cl=v=>Math.max(0.03,Math.min(0.97,v)); off.forEach((p,i)=>{ if(i&&t>kick)p[1]=cl(p[1]) }); def.forEach((p,i)=>{ if(i&&t>kick)p[1]=cl(p[1]) }) }
    const lk4={}; if(P3&&!(sB>0.3)&&t>=snap&&t<kick+0.03){ const e=(t-snap)*c.base*1.6/1000; for(let i=3;i<=9;i++){ const h=((strHash("pt|"+c.los+"|"+i)>>>0)%100/100-0.5)*0.5; if(i<9){ lk4["o"+i]=[(e>0.35?"bo":"ao")+(40+i),h]; lk4["d"+i]=[(e>0.35?"bd":"ad")+(40+i),-h] } } if(e>0.8){ lk4.o10=["bo50",0]; lk4.d1=["bd50",0] } }
    if(M3.rec){ if(!P3&&!c.ko&&t>=snap&&t<kick+0.03){ const e=hlEase(Math.min(1,(t-snap)/0.035)), bk=c.los-0.5-0.9*Math.min(1,(t-snap)/(kick-snap)); for(let i=3;i<=9;i++)off[i]=[bk,0.3+(i-3)*0.055]; for(let i=1;i<=6;i++){ def[i]=[hlLerp(c.los+1,bk+1.2,e),hlLerp(0.2+(i-1)*0.065,0.3+(i-1)*0.055,e)]; const h=((strHash("pt|"+c.los+"|"+i)>>>0)%100/100-0.5)*0.5; lk4["o"+(i+2)]=[(e>0.7?"bo":"ao")+(40+i),h]; lk4["d"+i]=[(e>0.7?"bd":"ad")+(40+i),-h] } }
      if(ENGINE_V>=34&&!c.fair&&!c.tb&&ret>0&&t>landT&&t<tEnd+0.02&&(!dyn||(t-landT)*(k3?c.base*1.6/1000:6)>0.5/* he gets going with his man first and has hold of him after: taking hold as the ball came down, he turned to face a man who was already past him and went five metres sideways (27 December 2026) */))for(let i=2;i<=9;i++){ const o=KM(i); if(Math.hypot(def[i][0]-off[o][0],(def[i][1]-off[o][1])*53)<1.5){ lk4["d"+i]=["bo"+(50+o),0.1]; lk4["o"+o]=["bd"+(50+o),-0.1] } } }
    const ps4=(k,i)=>{ if(dyn&&i&&t<landT)m3Pose("ready",Math.atan2(Math.sin(face3(c,k==="o")),Math.cos(face3(c,k==="o")))); const q=lk4[k+i]; if(q){ m3Pose("block",face3(c,k==="o")); m3Lock(q[0],q[1]) } };
    def.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)",i===0&&t>landT-0.08?(c.ko?"KR":"PR"):"",c.defN?{num:c.defN[i%c.defN.length]}:null); if(P3){ if(t<snap&&i)pose3(c,0,i===2||i===10||i===9?5:0,true,true) } else if(!c.ko&&i>0&&i<=6&&!(M3.rec&&t>=snap))pose3(c,0,i<5?0:5,t<snap,t<kick+0.05); ps4("d",i); if(own9.d===i)m3Own(); if(c.blk&&i===5&&sB>-0.25)m3Ev("punch","bp"+(c._bp=c._bp||(frame._p=(frame._p||0)+1))); if(own9.d===i&&!c.rtd&&sB>1.6)m3Ev("smother","bs"+c._bp); if(i===0&&!c.muff&&!c.pd&&!c.po&&t>=landT&&(!c.tb||kt))m3Own(); if(i===0&&kt&&t>=landT+0.05)m3Pose("kneel",Math.min(1,(t-landT-0.05)/0.06)); if(i===0&&t>=tEnd&&ret>0&&!c.fair&&!c.tb&&!c.rtd){ c._k3=c._k3||"p"+(frame._p=(frame._p||0)+1); m3Ev("fall",c._k3) } });
    off.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)",i===0&&t<landT?(c.ko?"K":"P"):"",c.offN?{num:i===0?stNums(c.tm)[c.ko?"k":"h"]:c.offN[i%c.offN.length]}:null); if(P3){ if(t<snap&&i)pose3(c,1,i<=2?2:i===10?5:6,true,i>2) } else if(!c.ko&&i>0&&!(M3.rec&&t>=snap&&i<9))pose3(c,1,i>2?6:2,t<snap,t<kick&&i>2); ps4("o",i); if(bat9!=null&&i===1&&bat9>=-0.02&&bat9<0.14)m3Ev("batb","pbt"+(c._bp=c._bp||(frame._p=(frame._p||0)+1))); if(own9.o===i){ m3Own(); m3Ev("smother","mf"+(c._bp=c._bp||(frame._p=(frame._p||0)+1))) } if(RT&&i===RT.tk&&!c.rtd)m3Tkr(); if(RT&&i===RT.tk&&t>=tEnd&&c._k3&&!c.rtd)m3Ev("tackle",c._k3+"|k"); if(i===0&&(k3&&!c.ko?t>=kc:t>=kick-0.03)&&t<kick&&!(sB>=0))m3Own(c.ko?2:1) }); m3Hint({bl:t<(c.ko?kick:snap)?1:0,kn:1,kk:Math.max(0,Math.min(1,(t-landT+0.14)/0.16)),sf:k3&&!puntFrame.oldH&&t>=(c.ko?kick:snap)?1:0 /* its height is the true one: the 3D view was lifting every kick by the height of a pass, so a dead ball lay a metre and a half over the grass (31 December 2026, play test) */,kd:[fbLh(c)?-1:1,c.ko?1:0],kw:dyn?[fbLh(c)?-1:1,1-Math.max(0,Math.min(1,(t-kick)/(0.35*(landT-kick))))]:null});
    const [qx,qy]=P(W,H,c,bx,by); hlBall(x,qx,qy,r*0.55,z*W,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406"});
    const top=`${c.ot?"Overtime":"Q"+c.q} \u00b7 ${c.tm} ${c.ko?"kick off":"punt"}`, yds=Math.min(100,c.land)-c.los;
    const end=c.blk?(tR>=kB+0.02?(c.rtd?(tR>=0.9?`BLOCKED PUNT, TOUCHDOWN! ${c.opp} take it in`:"PUNT BLOCKED!"):tR>=0.9?`PUNT BLOCKED! ${c.opp} have it at ${c.be>=50?"their own "+(100-Math.round(c.be)):"the "+Math.max(1,Math.round(c.be))}`:"PUNT BLOCKED!"):null)
      :c.muff&&t>=landT+0.05?`MUFFED PUNT! ${c.tm} fall on it`
      :c.rtd&&t>=landT+(tEnd-landT)*0.93?`TOUCHDOWN! ${c.who||c.dnm&&c.dnm[0]?(c.who||c.dnm[0])+" takes":"Taken"} the ${c.ko?"kickoff":"punt"} back ${ret} yards`
      :t>=tEnd?(c.ko?(c.tb?`KICKOFF: touchback, ${c.opp} start at their ${koAt()}`:`${c.sq?"SQUIB KICK, picked up and":"KICKOFF"} returned ${ret} yard${ret===1?"":"s"} to the ${100-c.end<50?c.opp+" "+(100-c.end):100-c.end===50?"50":c.tm+" "+c.end}`)
      :c.tb?`PUNT, ${Math.min(99,yds)} yards: touchback`:c.pd===2?`PUNT, ${Math.round(c.end-c.los)} yards: BATTED BACK at the goal line, downed at the ${Math.max(1,Math.round(100-c.end))}`:c.pd?`PUNT, ${Math.round(c.end-c.los)} yards: downed at the ${Math.max(1,Math.round(100-c.end))}`:c.po?`PUNT, ${yds} yards: out of bounds at the ${Math.max(1,Math.round(100-c.end))}`:c.fair?`PUNT, ${yds} yards: fair catch`:`PUNT, ${yds} yards: returned ${ret} yard${ret===1?"":"s"}`):null;
    if(end&&(c.rtd||c.blk||c.muff)&&typeof crMo==="function")crMo(/TOUCHDOWN/.test(end)?"goal":"take",c.muff?(c.home?0:1):(c.home?1:0),"kr|"+c.q+"|"+c.los+"|"+end.slice(0,8)); else if(end&&(ret||0)>=30&&typeof crMo==="function")crMo("big",c.home?1:0,"kr|"+c.q+"|"+c.start+"|"+end,ret>=45?1.2:0.9); hlCaption(x,W,H,fbTop(c,top,{pos:c.home?0:1,t:c.tm+(c.ko?" kick off":" punt")}),end,null); fbFeedEnd(c,end) }
  /* a place kick on the match's own clock, metres (31 December 2026): T seconds to the posts, up at 12.5 m/s and pulled back by gravity, over the bar by a yard at the least; from a yard behind the posts the net has it, and it drops to the grass.
     It fell at 60 m/s2 from a short one (one curve for every length, whatever the time it took) and stopped dead in the air five yards behind the posts */
  const KGR=4.9, kSec=(c,k0,k1)=>(k1-k0)*c.base*1.6/1000;
  function kArc(T,s,h1){ const zp=h1!=null?h1:Math.max(4.4,Math.min(6.6,0.2+12.5*T-KGR*T*T)), v=(zp-0.2)/T+KGR*T, q=s*T, a=0.2+v*q-KGR*q*q; if(s<=1)return a; const d=(s-1)*T, vp=v-2*KGR*T, z=zp+vp*0.35*d-KGR*d*d; if(z>0.14)return z; const vv=vp*0.35, t0=(vv+Math.sqrt(vv*vv+4*KGR*(zp-0.14)))/(2*KGR), e=d-t0, vb=2.6; return 0.14+Math.max(0,e<2*vb/9.8?vb*e-KGR*e*e:0) }
  const kFar=(T,s)=>{ const d=(s-1)*T; return s<=1?0:5*(1-Math.exp(-d*4.8)) };   /* yards past the posts */
  /* the kick that does not simply go wide. s: 0 as it is struck, 1 at the posts; hgt: a metre in the picture */
  function msBall(c,s,hd,bx,by,z,hgt,T){ const M=M3.rec, ck=v=>Math.max(0,Math.min(1,v)), post=M?fbFlat(c.wide*3.05):0.5+c.wide*0.05;
    if(c.ms==="block"){ const sB=M?Math.min(0.5,0.3/T):0.075, xB=c.los+0.4, sd=c.wide; if(s<sB){ const u=s/sB; return [hlLerp(hd[0],xB,u),0.5,M?(0.2+2.3*u)*hgt:0.012*u] } const u=M?(s-sB)*T/2:s-sB, w=1-Math.exp(-u*3.2), b=Math.abs(Math.cos(u*11))*Math.exp(-u*4); return [xB-9*w,0.5+sd*0.13*w,M?Math.max(0.12,2.5*b)*hgt:0.012*b] }
    if(c.ms==="short"){ if(s<=1)return [hlLerp(hd[0],108.6,s),0.5+c.wide*0.018*s,M?Math.max(0.12,kArc(T,s,0.8))*hgt:z]; const u=ck(M?(s-1)*T/0.8:(s-1)/0.35), b=Math.sin(u*Math.PI)*(1-u); return [108.6+2.6*u,0.5+c.wide*0.02,M?(0.15+0.65*Math.max(0,1-u*4)+1.3*b)*hgt:0.006*b] }
    if(s<=1)return [hlLerp(hd[0],110,s),hlLerp(0.5,post,s),M?kArc(T,s,6.1)*hgt:z];
    const u=M?(s-1)*T/1.1:(s-1)/0.5, y=Math.max(0.15,6.1-6.1*u*u); return [110+(c.ms==="in"?4.5:-5.5)*ck(u*1.1),post-c.wide*(c.ms==="in"?0.045:-0.03)*ck(u),M?y*hgt:0.02*ck(1-u)] }
  /* a field goal that came up short, caught at the back of the end zone and brought all the way back (30 December 2026). s: seconds since it came down to him. The men who were blocking for the kick are the biggest on the field and
     have a hundred yards to run; his own eleven turn round and run with him */
  function fgrFrame(x,W,H,c,s){ const r=Math.max(4.5,W/100), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0], sd=c.wide, V=8.3, s0=0.7, y0=0.5+c.wide*0.018, go=u=>{ const q=Math.max(0,u-s0); return V*(q-0.8*(1-Math.exp(-q/0.8)))/0.9144 }, X=u=>108.6-go(u), Ts=(108.6)/ (V/0.9144)+0.8+s0;
    const yL=v=>{ const a=hlEase(Math.max(0,Math.min(1,(104-v)/34))), b=hlEase(Math.max(0,Math.min(1,(38-v)/30))); return y0+sd*(0.37*a-0.17*b)-0.018*sd*a }, xb=X(s), yb=yL(xb), past=xb<0?Math.min(1,-xb/7):0, gx=c.los-1.7, line=[0.38,0.42,0.46,0.5,0.54,0.58,0.62,0.34,0.66].map(y=>0.5+(y-0.5)*(M3.rec?0.52:1));
    /* where each of them meets him, or fails to: he waits for the ball to come down before he turns, runs across to cut him off, and is a stride late or is walked out of it by one of the eleven */
    const xR=xb<0?Math.max(-7,xb):xb, off=[], def=[]; for(let i=0;i<11;i++){ const p0=i<9?[gx,line[i]]:i===9?[c.los-7,0.512]:[c.los-7.2,0.488], vo=(i<9?6.1:i===9?7:6.4)-(i%3)*0.35, q=Math.max(0,s-0.55-0.12*(i%4)), d=vo*(q-0.7*(1-Math.exp(-q/0.7)))/0.9144, mx=i<9?Math.max(18,c.los-16-(i*5.3)%23):i===9?30:22, my=yL(mx)-sd*(0.07+0.02*(i%3)), dx=mx-p0[0], dy=(my-p0[1])*53.3, D=Math.hypot(dx,dy)||1, k=Math.min(1,d/D);
      const e=d-D; off[i]=e<=0?[hlLerp(p0[0],mx,k),hlLerp(p0[1],my,k)]:[Math.max(-3,mx-e*0.92),hlLerp(my,yL(Math.max(0,mx-e)),Math.min(0.8,e/30))]; if(off[i][0]<xR+1.2&&Math.abs(off[i][1]-yb)*53.3<1.3)off[i][1]=yb-sd*1.3/53.3 }
    for(let i=0;i<11;i++){ if(i===10){ def[i]=[xR,yb]; continue } const p0=i<9?[gx+1.2,line[i]]:[c.los-4.2,0.61-0.04], o=off[(i*3+1)%11], q=hlEase(Math.max(0,Math.min(1,(s-0.5-0.1*(i%3))/2.4))), lead=i===4||i===7, T=lead?[Math.max(-4,Math.min(c.los+6,xR-4.5-(i%3)*2.5)),yL(Math.max(0,xR-5))-sd*(0.05+0.02*(i%2))]:[o[0]+1.05,o[1]+sd*0.012]; def[i]=[hlLerp(p0[0],T[0],q),hlLerp(p0[1],T[1],q)] }
    const key=c._fgk=c._fgk||"fgr"+(kickFrame._p=(kickFrame._p||0)+1), kn=10, sk=(()=>{ for(let u=1;u<16;u+=0.1)if(X(u)<=22)return u; return 14 })();
    off.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]), st=c.st||{line:[]}, n=i<9?st.line[i]:i===9?st.h:st.k; hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)",i===10?"K":"",n!=null?{num:n}:null); if(i===kn&&s>sk-0.35&&s<sk+3)m3Ev("dive",key+"|k") });
    def.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)",i===10?"KR":"",c.defN?{num:c.defN[i%c.defN.length]}:null); if(i===10)m3Own() });
    const [qx,qy]=P(W,H,c,xR,yb); hlBall(x,qx,qy,r*0.55,0,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406"}); const who=c.dnm&&c.dnm[10%c.dnm.length]||"", top=`${c.ot?"Overtime":"Q"+c.q} \u00b7 ${c.dist}-yard field goal try`, end=xb<=0?`TOUCHDOWN! ${c.opp} bring the missed field goal back ${c.ry} yards`:s>1.2?"IT'S SHORT, and it's coming back out!":"SHORT! It never had the distance";
    if(xb<=0&&typeof crMo==="function")crMo("goal",c.home?1:0,"fgr|"+c.q+"|"+c.start); hlCaption(x,W,H,fbTop(c,top,{pos:c.home?0:1,t:top.replace(/^[^\u00b7]*\u00b7 /,"")}),end,xb<=0?dink:null); if(xb<=0)fbFeedEnd(c,end) }
  function kickFrame(x,W,H,c,t){
    if(c.ice&&!c.xp&&M3.rec&&t<0.1&&c.tk&&c.tk[0]<=9&&c.to3&&typeof m3Tmo==="function"){ const sd=c.home?1:0; if(c._iced||c.to3[sd]>0){ const lf=c.to3[sd]-(c._iced?0:1);
      const of=c.offN||[], df=c.defN||[], O5=[0,1,2,3,6].map(k=>of[k]!=null?[of[k]]:null), D5=[4,5,7,9,1].map(k=>df[k]!=null?[df[k]]:null), kn=c.kicker?surname(c.kicker):"the kicker";
      if(m3Tmo(x,W,H,{key:"ice|"+c.tm+"|"+c.los,side:sd,left:lf,why:"To let "+kn+" think about it",five:c.home?[O5,D5]:[D5,O5],a:3400,b:1800})){ if(!c._iced){ c._iced=1; c.to3=c.to3.slice(); c.to3[sd]-- } hlCaption(x,W,H,fbTop(c,`Q${c.q} \u00b7 Timeout, ${c.opp}: they make ${kn} wait`,{pos:c.home?0:1,t:"Timeout, "+c.opp}),null,null); return } } }
    if(c.fgr){ if(t>c.rev0)return fgrFrame(x,W,H,c,(t-c.rev0)*c.base*1.6/1000); t/=c.fgr }
    const snap=0.15, kick=0.3, tEnd=c.fgr?c.rev0/c.fgr:c.reveal, r=Math.max(4.5,W/100), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0];
    const hs3=M3.rec?0.012:0 /* his right, whichever way they are going: a right-footed kicker comes from the left and the holder is across the ball from him. It was the far side of the picture both ways, so half the kicks had the two of them the wrong way round (Ian, 27 December 2026) */, holder=[c.los-7,0.5], kicker=[c.los-9.5+Math.min(1,Math.max(0,(t-snap)/(kick-snap)))*2.3,hs3?0.5-Math.sign(hs3)*(0.046-0.034*Math.min(1,Math.max(0,(t-snap)/(kick-snap)))):0.47];
    let bx,by,z=0;
    if(t<snap){ const s=t/snap; bx=c.los; by=0.5 } else if(t<kick){ bx=holder[0]; by=holder[1] }
    else { const s=Math.min(1.05,(t-kick)/(tEnd-kick)), sy=c.startY!=null?c.startY:0.5, ey=c.endY!=null?c.endY:(c.kind==="fg"?0.5+c.wide*0.012:0.5+c.wide*0.075);
      // a hook: the line it starts on, bending late to where it ends
      bx=hlLerp(holder[0],111,s); const k=Math.min(1,s), path=c.hook?hlLerp(hlLerp(0.5,sy,Math.min(1,k*1.6)),ey,Math.pow(k,2.4)):hlLerp(0.5,ey,k); by=path; z=Math.max(0,Math.sin(Math.min(1,s)*Math.PI*0.95))*0.06;
      if(M3.rec){ const s3=(t-kick)/(tEnd-kick), T3=kSec(c,kick,tEnd)*(c.fgr||1), a=P(W,H,c,c.los,0.5), b=P(W,H,c,c.los+10,0.5), m=Math.hypot(b[0]-a[0],b[1]-a[1])/9.144; bx=s3<=1?hlLerp(holder[0],111,s3):111+kFar(T3,s3); z=kArc(T3,s3)*m/W }
      if(c.ms)[bx,by,z]=msBall(c,(t-kick)/(tEnd-kick),holder,bx,by,z,(()=>{ const a=P(W,H,c,c.los,0.5), b=P(W,H,c,c.los+10,0.5); return Math.hypot(b[0]-a[0],b[1]-a[1])/9.144/W })(),kSec(c,kick,tEnd)*(c.fgr||1)) }   // low again by the posts, so where it crosses reads plainly
    if(t>=snap&&t<kick){ const s=(t-snap)/(kick-snap), b9=M3.rec?fbBadHold(c):0; if(s<(b9?0.62:0.4)){ const k9=s/(b9?0.62:0.4); bx=hlLerp(c.los,holder[0],k9); /* 31 December 2026 (Ian: mishandled snaps, as rare as in life): it comes back low and skips, or high and he has to go up for it, and he gets it down late */ if(b9){ const m9=fbMt(W,H,c)/W; z=b9>1?(0.3+1.45*Math.sin(Math.min(1,k9)*Math.PI*0.72))*m9:(0.12+0.4*Math.abs(Math.sin(k9*Math.PI*2.15))*k9)*m9; by=0.5+Math.sin(k9*Math.PI)*0.008 } else if(M3.rec)z=(0.2+0.6*Math.sin(k9*Math.PI*0.85))*fbMt(W,H,c)/W; /* a long snap flies to his hands: it slid along the grass */ } }
    const line=[0.38,0.42,0.46,0.5,0.54,0.58,0.62,0.34,0.66];
    const st=c.st||{k:null,h:null,line:[]};
    const g3=M3.rec&&t>=snap?hlEase(Math.min(1,(t-snap)/0.05)):0, gx=c.los-1.2-0.5*Math.min(1,g3+(t-snap)*2)*g3, lk3=(k,i)=>{ if(g3>0.05&&t<tEnd){ m3Pose("block",face3(c,k==="o")); m3Lock((g3>0.7?"b":"a")+k+(20+i),((strHash("fg|"+c.los+"|"+i)>>>0)%100/100-0.5)*(k==="o"?0.5:-0.5)) } };
    const sh3=y=>M3.rec?0.5+(y-0.5)*0.52:y;   /* shoulder to shoulder in the 3D view; the flat one keeps its dots apart */
    line.forEach((y,i)=>{ const [px,py]=P(W,H,c,M3.rec?gx:c.los-1.2,sh3(y)); hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)","",st.line[i]!=null?{num:st.line[i]}:null); pose3(c,1,6,t<snap,t<tEnd); if(M3.rec)lk3("o",i) });
    [[[holder[0],holder[1]+hs3],st.h,"H"],[kicker,st.k,"K"]].forEach(([p,n,lab])=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)",lab,n!=null?{num:n}:null); if(lab==="H"){ m3Pose("kneel",fbLh(c)?Math.PI/2:-Math.PI/2); /* he kneels on the same side of the ball whichever way they are kicking, so he looks the same way: turned with the play, an away side's holder had his back to the ball */ if(t>=snap+0.05&&t<kick)m3Own() } }); m3Hint({fg:1,bl:t<snap?1:0,kn:1,dir:fbLh(c)?-1:1,kq:t>kick?(t-kick)/(tEnd-kick):0,kg:t>=tEnd?(c.kind==="fg"?1:-1):0,sf:t>=snap?1:0});
    line.concat([0.3,0.7]).forEach((y,i)=>{ const rush=t>snap?Math.min(1,(t-snap)/0.25)*2.5:0; const e3=M3.rec&&i>8?Math.max(0,Math.min(1,(t-snap)/0.22)):0; let [px,py]=M3.rec?i<9?P(W,H,c,hlLerp(c.los+1.8,gx+1.2,g3),sh3(y)):P(W,H,c,c.los+1.8-6*hlEase(e3),sh3(y)+(i===9?1:-1)*(0.04*hlEase(e3)-0.035*Math.sin(Math.PI*e3))):P(W,H,c,c.los+1.8-rush*0.6,y+(y-0.5)*-0.1*rush/2.5); if(c.fgr&&i===10)[px,py]=P(W,H,c,108.9,0.5+c.wide*0.018); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",c.defN?{num:c.defN[i%c.defN.length]}:null); if(c.ms==="block"&&i===4&&t>=kick&&t<kick+0.12)m3Ev("swat",c._m3k+"|kb"); if(M3.rec&&i>8&&t>=snap){} else pose3(c,0,0,t<snap,t<tEnd); if(M3.rec&&i<9)lk3("d",i) });
    // the uprights, drawn over everything so the ball is plainly inside them or not
    if(!M3.rec){ const a=P(W,H,c,110,0.45), b=P(W,H,c,110,0.55), a0=P(W,H,c,96,0.45), b0=P(W,H,c,96,0.55); x.save();
      // the window between the uprights, marked back up the field so the ball's line through it (or not) is plain
      x.strokeStyle="rgba(242,210,75,.45)"; x.lineWidth=Math.max(1,W/520); x.setLineDash([4,4]); x.beginPath(); x.moveTo(a0[0],a0[1]); x.lineTo(a[0],a[1]); x.moveTo(b0[0],b0[1]); x.lineTo(b[0],b[1]); x.stroke(); x.setLineDash([]);
      x.strokeStyle="#F2D24B"; x.lineWidth=Math.max(3,W/180); x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke();
      [a,b].forEach(q=>{ x.beginPath(); x.arc(q[0],q[1],Math.max(3.5,W/150),0,Math.PI*2); x.fillStyle="#F2D24B"; x.fill() }); x.restore() }
    const [qx,qy]=P(W,H,c,bx,by); hlBall(x,qx,qy,r*0.55,z*W,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406",rot:t>kick?(t*40)%6.3:0});
    // the view from behind the kicker as it reaches the posts: an H, and the ball going through it or past it
    if(t>kick+(tEnd-kick)*0.35&&!M3.rec){ const u=Math.min(1,(t-kick)/(tEnd-kick)), bw=Math.min(W*0.3,170), bh=bw*0.72, X0=P(W,H,c,110,0.5)[0]>W/2?W*0.035:W*0.965-bw, Y0=H*0.13;   // at the end away from the posts, clear of the line
      x.save(); x.globalAlpha=Math.min(1,(u-0.35)/0.15); x.fillStyle="rgba(10,16,24,.94)"; x.strokeStyle="rgba(255,255,255,.3)"; x.lineWidth=1;
      x.beginPath(); x.rect(X0,Y0,bw,bh); x.fill(); x.stroke();
      const cx=X0+bw/2, gy=Y0+bh*0.88, cb=Y0+bh*0.6, half=bw*0.17, sc=half/0.05;
      x.strokeStyle="#F2D24B"; x.lineWidth=3; x.beginPath(); x.moveTo(cx,gy); x.lineTo(cx,cb); x.moveTo(cx-half,cb); x.lineTo(cx+half,cb); x.moveTo(cx-half,cb); x.lineTo(cx-half,Y0+bh*0.08); x.moveTo(cx+half,cb); x.lineTo(cx+half,Y0+bh*0.08); x.stroke();
      const side=by-0.5, bxI=cx+side*sc, far=Math.pow(u,1.3), byI=hlLerp(gy+bh*0.05,cb-bh*(c.kind==="fg"?0.22:0.18),Math.min(1,u*1.15)), br=hlLerp(bw*0.07,bw*0.022,far);
      x.beginPath(); x.ellipse(Math.max(X0+br,Math.min(X0+bw-br,bxI)),byI,br,br*0.7,0,0,Math.PI*2); x.fillStyle="#8A5428"; x.fill(); x.strokeStyle="#2a1406"; x.lineWidth=1; x.stroke(); x.restore() }
    const top=`${c.ot?"Overtime":"Q"+c.q} \u00b7 ${c.kicker?c.kicker+", ":""}${c.xp?"extra point":c.dist+"-yard field goal"+(t>=tEnd&&c.kind==="fg"?"":" try")}`;
    const end=t>=tEnd?(c.kind==="fg"?c.xp?"The extra point is good":c.ms==="in"?"IT'S GOOD! In off the upright":"IT'S GOOD!":c.ms==="block"?"BLOCKED! They got a hand to it":c.ms==="post"?`OFF THE UPRIGHT! It hits the ${c.wide<0?"left":"right"} post and stays out`:c.ms==="short"?"SHORT! It never had the distance":(c.xp?"EXTRA POINT NO GOOD! Wide ":"NO GOOD! Wide ")+(c.wide<0?"left":"right")   /* from behind the kicker, both ways up the field: an away side's misses were called to the wrong side */):null;
    if(end&&typeof crMo==="function")crMo(c.kind==="fg"?(c.xp?"nice":"fg"):"fgno",c.home?0:1,"fg|"+c.q+"|"+c.tm+"|"+c.start+"|"+(c.xp?1:0),c.xp&&c.kind!=="fg"?0.6:1);
    hlCaption(x,W,H,fbTop(c,top,{pos:c.home?0:1,t:top.replace(/^[^\u00b7]*\u00b7 /,"")}),end,c.kind==="fg"?ink:null); fbFeedEnd(c,end);
  }
  /* ---- round 99 (Ian: "they should look like I showed up to watch the match"): in Full match every drive is played on
     the field, snap by snap, from where it started to where it ended (the spot its outcome clip starts from, or where it
     stalled), with the down and distance on the caption and the chains moving. The engine plays a drive as one roll, so
     the plays inside it are drawn (from the drive's own number, no game dice) to add up to the real start and end; how
     the drive ended (a touchdown, a kick, a punt, a pick, a turnover on downs) still plays as its own clip after it. */
  /* ---- round 101 (Ian: "add a play-by-play engine if you think it would improve the game a lot"): the drive engine
     still decides every drive (where it starts, where it ends, how), and the plays inside it are built to come to
     exactly that: series of downs that move the chains (each one's last play crosses the line to gain, the ones before
     it don't), and for a drive that ends in a kick, a punt or a turnover on downs, a last series that fails on third
     down and leaves the fourth and N the engine had (the one a fourth-down call asked about), at the spot it had. A
     fourth down they went for and made is played where it was made (d.cv). Runs, catches, throws that fall
     incomplete, sacks and scrambles, each with the man who carried or caught it. All from the drive's own numbers,
     never the game's dice, and the box score credits the plays a drive the screen showed (namesOf, d.pn). */
  const RC=[2,3,4,5,1], RCW=[0.27,0.22,0.2,0.15,0.16];
  function wpick(r,w){ let x=r()*w.reduce((a,b)=>a+b,0), i=0; while(i<w.length-1&&x>=w[i]){ x-=w[i]; i++ } return i }
  function gRun(r){ if(fbTru()){ const u=r()*100, q=FBT.run; return u<q[0]?-1-Math.floor(r()*r()*4):u<q[1]?0:u<q[2]?1+Math.floor(r()*3):u<q[3]?4+Math.floor(r()*4):8+Math.floor(r()*r()*22) } const u=r(); return u<0.09?-1-Math.floor(r()*3):u<0.19?0:u<0.55?1+Math.floor(r()*3):u<0.83?4+Math.floor(r()*4):u<0.95?8+Math.floor(r()*7):15+Math.floor(r()*30) }
  function gCmp(r){ const u=r(); return u<0.08?-2+Math.floor(r()*3):u<0.35?2+Math.floor(r()*5):u<0.7?7+Math.floor(r()*7):u<0.92?14+Math.floor(r()*11):25+Math.floor(r()*35) }
  /* round 136 (engine 44): the plays are the box score of a game played live (one ledger), so they come to about what a
     game nobody watched credits (the box's drawn lines, calibrated on the leagues' seasons). Measured on the same computer
     games (two seasons, 666 pro team-games, 530 college): the pros' plays threw 18.2 of 27.5 for 195 yards and ran 26.5
     times for 156, the lines 21.5 of 34.1 for 250 and 27.6 for 125; college's 21.7 of 33.0 for 235 and 32.0 for 181,
     the lines 20.8 of 31.9 for 274 and 29.8 for 131. From engine 44 (FBT, set per league by mkDrive): the pros take more
     snaps a series of downs (the drive's yards are the engine's: the gains come shorter) and throw more; in both, a
     series' longer last gains are more often a catch, and college's throws fall incomplete more often. Now the pros
     23.1 of 35.0 for 236 and 24.9 for 117; college 22.5 of 34.6 for 273 and 30.6 for 140 */
  const FBT44={nfl:{pp:0.05,f10:0.82,f18:0.88,inc:0.41,dn:[0.15,0.55]},cfb:{pp:-0.05,f10:0.85,f18:0.92,inc:0.5,dn:[0.32,0.78]}};
  /* engine 60.99998 (2 January 2027): the season's plays split as real ones do. Measured before it: 39 throws and 3.1 yards a carry in the pros (real 32 and 4.4), 40 and 2.9 in college (31 and 4.2), because a series of downs whose free plays had gone
     too far was brought back to its total by a run for a loss, a quarter of all runs, and nearly every gain of ten or more was made a catch. Now such a series is drawn again, so a run loses yards about as often as a real one, a long gain is a run
     more often, and a series of downs takes fewer plays. The drive's start, end and how it ended are the engine's, as before, so a game's score doesn't move by itself (later weeks can, because a man's form reads his numbers). run: how a run short of the marker goes, in hundreds: lost, nothing, 1 to 3, 4 to 7 (the rest longer) */
  const FBT61={nfl:{pp:-0.11,f10:0.71,f18:0.8,inc:0.42,dn:[0.34,0.82],sk:0.035,d5:0.4,d1:0.08,back:0,neg:0.1,run:[8,16,54,86],lean:1,rot:{1:0.35,2:0.08,3:0.15,4:0.28,5:0.35}},cfb:{pp:-0.2,f10:0.6,f18:0.76,inc:0.45,dn:[0.48,0.9],sk:0.03,d5:0.35,d1:0.05,back:0,neg:0.1,run:[8,17,56,88],lean:1,rot:{1:0.35,2:0.1,3:0.17,4:0.28,5:0.35}}};
  /* the men behind the five who are thrown to: real clubs spread about a fifth of their throws over them (a second tight end, the fourth and fifth receivers, the second back). Off the play's own numbers, so a drive looked at again has the same men in it,
     and no draw is taken. The same road as the second back's carries: the number, the words and the box all read one man */
  function fbSpell(B,pls,R){ if(!B.ori||typeof fbFit!=="function")return; const H=HL_CUR_L&&HL_CUR_L.hurt0&&HL_CUR_L.hurt0[B.tm]?HL_CUR_L.hurt0[B.tm]:new Set(SEA.talent.active(B.tm).map(x=>x.idx)), on=new Set(B.ori.filter(x=>x!=null)), C={}, SP={2:2,3:3,4:fbTeI()%POS.length,5:3};
    pls.forEach(p=>{ if(p.t!=="pass"&&p.t!=="inc"||p.alt||p.hail||p.spk||p.sl||p.rv)return; const u=((strHash("sp|"+B.tm+"|"+B.opp+"|"+((B.d&&B.d.n)||0)+"|"+p.from+"|"+p.down+"|"+p.togo+"|"+p.g)>>>0)%9973)/9973, k=p.rc; if(!(u<(FBT.rot[k]||0)))return; if(k===1){ if(B.rb2!=null)p.alt=1; return } if(SP[k]==null)return;
      if(C[k]===undefined){ const j=fbFit(R,SP[k],H).find(x=>!on.has(x)); C[k]=j==null?null:{rb2:j,rb2n:shirtNo(B.tm,j),rb2nm:String(R[j].n).split(" ").slice(-1)[0]} } if(C[k]){ p.alt=1; p.alx=C[k] } }) }
  /* the best pass rushers have more of the sacks, now that there are fewer to go round */
  function fbSkW(B,q){ const p=((SEA.roster&&SEA.roster[B.opp])||[])[q]; return p?Math.exp(Math.max(-1,Math.min(1.1,(p.r-68)/(B.cfb?26:16)))):1 }
  const fbTru=()=>!!(FBT&&FBT.run);
  let FBT=null;
  /* round 151: the side's tactical axes for the drive in hand, read once in mkDrive the way FBT is. Null when the
     axes are off (engine 50 and below) or every axis is balanced, so nothing in an old career can move. */
  let FBTAC=null;
  const PASS_P=(down,dist)=>Math.max(0.12,Math.min(0.95,(down>=3&&dist>=5?0.85:down>=3?0.5:down===2&&dist>=8?0.62:0.52)+(FBT?FBT.pp:0)+(FBTAC?FBTAC.pp:0)));   // round 151: +the attack axis
  function kindFor(r,down,dist){ if(r()>=PASS_P(down,dist))return "run"; const u=r(); const sk=(fbTru()?FBT.sk:0.045)*(1+(FBTAC?FBTAC.prs:0));   /* round 151: the pressure axis */
      return u<sk?"sack":u<sk+0.03?"scr":u<(FBT?FBT.inc:0.41)?"inc":"pass" }
  function gainOf(r,t){ return t==="run"?gRun(r):t==="pass"?gCmp(r):t==="inc"?0:t==="sack"?-(3+Math.floor(r()*7)):1+Math.floor(r()*9) }
  // a play that must not move the chains (cum+g short of the line), and must not go back past his own goal line
  function freePlay(r,down,tg,cum,spot){ for(let k=0;k<8;k++){ const t=kindFor(r,down,tg-cum); let g=gainOf(r,t); if(spot+g<1)g=1-spot; if(cum+g<tg)return {t,g} }
    return {t:"inc",g:0} }
  // a play of exactly g yards: what kind it was follows from the yards
  /* round 163 (engine 56): a play that loses yards is not always a sack. The old rule made EVERY loss of more
     than four yards one, and that is where the sack rate came from: measured on the published build, 13.8% of
     dropbacks ended in a sack against a real 6-7%, and 5.82 a team-game against a real 2.4, while the BOX showed
     18 for the season against a real 40. Both surfaces wrong, in opposite directions. In real football a run
     stuffed for a loss is the commoner play, so behind the 56 gate a big loss is a sack a third of the time and
     a small one a tenth, and college, which loses more yards a drive, a fifth and a twentieth. Each share was
     MEASURED per dropback on four seeds, never assumed. freePlay is deliberately left alone: redrawing its kind
     once instead of up to eight times moved the sack rate by 0.2 points and cost ten points of completion %,
     because a pass that cannot fit short of the marker then stays a completion. */
  const fbLedgerV=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=56;
  const fbCfbNow=()=>typeof LEAGUE!=="undefined"&&LEAGUE&&LEAGUE.id==="cfb";
  /* engine 57 (round 164): pass protection. A negative play became a sack at a FIXED share (pro 0.25 past four yards,
     else 0.075; college 0.135 and 0.037), so a club whose line was the best in the league conceded 584 sacks against
     the worst line's 589 over twelve seasons: protection did not exist. The share now leans on the matchup, blocking
     against the opposing pass rush. Both are GAPS from each man's own rating, so their difference has a league mean
     near zero and the factor is centred on 1: the clubs move apart and the league's sack rate stays where it was
     fitted. A denied sack becomes a SCRAMBLE, not a run, because the drive's yardage is already fixed and routing
     those losses onto the backs would drag the rushing leader, which sits at 1401 against a band floor of 1350. A
     quarterback has carried car/ryd/rtd since engine 26, so the loss lands on him, which is what a scramble is. */
  const FB_PROT_K=1.2;
  let fbProtNow=1;
  const fbProtSet=(L,d)=>{ fbProtNow=1; if(!fbV57()||!L||!d)return;
    try{ const g=L.g; if(!g||typeof fbShapeT!=="function")return;
      const off=d.home?g.home:g.away, def=d.home?g.away:g.home;
      const O=fbShapeT(off), D=fbShapeT(def); if(!O||!O.o||!D||!D.d)return;
      const x=(O.o.blk||0)-(D.d.rsh||0);
      fbProtNow=Math.max(0.45,Math.min(1.75,1-FB_PROT_K*x)) }catch(e){ fbProtNow=1 } };
  function fitPlay(r,down,dist,g){ if(g===0)return {t:r()<0.75?"inc":"run",g}; if(g<0){ if(!fbLedgerV())return {t:(g<-4||r()<0.4)?"sack":"run",g};
      const base=fbTru()?(g<-4?FBT.d5:FBT.d1):fbCfbNow()?(g<-4?0.135:0.037):(g<-4?0.25:0.075), u=r();
      if(u<base*(fbV57()?fbProtNow:1))return {t:"sack",g};
      /* only a SHALLOW loss becomes a scramble. Routing every denied sack there gave 12% of quarterback game lines
         negative rushing, worst 3 carries for -32, against 0% on the published build: a quarterback wriggling out for
         a yard or two is football, one losing nine on a scramble is a broken box. Deeper denied losses stay runs. */
      return {t:(fbV57()&&u<base&&g>=-4)?"scr":"run",g} }
    return r()<(g>=18?(FBT?FBT.f18:0.72):FBT&&g>=10?Math.max(FBT.f10,PASS_P(down,dist)):PASS_P(down,dist))?{t:r()<0.06?"scr":"pass",g}:{t:"run",g} }
  // n downs from a first down at spot (tg to go) coming to exactly T yards; conv: the last one moves the chains
  function series(r,spot,tg,n,T,conv){ let P=[];
    for(let tries=0,N=fbTru()?31:12;tries<N;tries++){ P=[]; let cum=0;
      for(let k=0;k<n-1;k++){ const p=freePlay(r,k+1,tg,cum,spot+cum); P.push(Object.assign(p,{down:k+1,togo:tg-cum,from:spot+cum})); cum+=p.g }
      const last=T-cum; if(last<(fbTru()?FBT.back:-12)&&tries<(fbTru()?30:11))continue;
      P.push(Object.assign(fitPlay(r,n,tg-cum,last),{down:n,togo:tg-cum,from:spot+cum,fd:!!conv})); return P }
    return P }
  // series that move the chains, R yards from a first down at a (each 10 or more)
  /* a flag on the defense that moves the chains by itself (holding, illegal contact, a personal foul): the pros' holding
     is 5 yards and a first down, college's 10; 15 for a personal foul. One of these in a series of downs lets a drive
     reach a first down 5-9 yards on, as real ones do. */
  let PENS=[5,15];
  function penSeries(r,s,G){ const tg=Math.min(10,100-s), ps=PENS.filter(p=>G-p>=-3&&G-p<tg); if(!ps.length)return null; const p=ps[Math.floor(r()*ps.length)], c=G-p;
    const n=c===0?(r()<0.5?0:1):r()<0.6?1:2, P=n?series(r,s,tg,n,c,false):[]; const cum=P.reduce((t,q)=>t+q.g,0);
    P.push({t:"pen",g:p,down:Math.min(4,n+1),togo:tg-cum,from:s+cum,fd:true,flag:p===15?"Personal foul":r()<0.7?"Defensive holding":"Illegal contact"}); return P }
  function moving(r,a,R){ const out=[]; if(R<5)return out; if(R<10){ const P=penSeries(r,a,R); return P||out }
    const k=Math.max(1,Math.min(Math.floor(R/10),Math.round(R/(12+r()*6)))), E=R-10*k;
    const w=[...Array(k)].map(()=>-Math.log(1-r()*0.999)), sw=w.reduce((x,y)=>x+y,0), G=w.map(v=>10+Math.floor(E*v/sw)); G[k-1]+=R-G.reduce((x,y)=>x+y,0);
    let s=a; G.forEach(g=>{ const u=r(), n=g>=25?(u<0.45?1:u<0.85?2:3):FBT?(u<FBT.dn[0]?1:u<FBT.dn[1]?2:3):(u<0.32?1:u<0.78?2:3), P=r()<0.025?penSeries(r,s,g):null; out.push(...(P||series(r,s,10,n,g,true))); s+=g }); return out }
  /* a stretch from a first down at a to b: series that move the chains, then the last one. fail: three downs short,
     leaving fourth and T4 (null: any; past the goal line: fourth and goal); else 0-2 downs before the play that ends it.
     Returns the plays and the fourth-down distance it left (fail). */
  function stretch(r,a,b,fail,T4,nd){ const Y=b-a, C=[];
    for(let F=-12;F<=9;F++){ const R=Y-F; if(!(R===0||R>=10||R>=5&&PENS.some(p=>R-p>=-3&&R-p<Math.min(10,100-a))))continue; const fd=b-F; if(fd<1||fd>99)continue; const tg=Math.min(10,100-fd); if(F>=tg)continue;
      if(fail){ const left=tg-F; let ok=T4==null||(b+T4>=100?fd>=90:left===T4&&fd<=90); C.push({F,R,tg,left,ok,w:ok?(F>=0&&F<=6?3:F<0?fbTru()?F<-3?FBT.neg:FBT.neg*3:0.6:1.5)*(F===Y?2:1):0}) }
      else C.push({F,R,tg,ok:true,w:F===0?3:F>0?1.5:0.4}) }
    if(!C.length)C.push({F:Y,R:0,tg:Math.min(10,100-a),left:Math.min(10,100-a)-Y,ok:false,w:1});
    let pool=C.filter(c=>c.ok); const forced=!pool.length;
    // the engine drew the fourth and N apart from how far the drive went: when no series of downs from this start can
    // leave it, the nearest one that can
    if(forced){ const dist=c=>T4==null?0:Math.abs((b+T4>=100?100-b:T4)-c.left), m=Math.min(...C.map(dist)); pool=C.filter(c=>dist(c)===m).map(c=>Object.assign({},c,{w:1})) }
    const c=pool[wpick(r,pool.map(c=>c.w))], plays=moving(r,a,c.R), fd=a+c.R;
    if(fail)plays.push(...series(r,fd,c.tg,nd||3,c.F,false));   /* nd: the downs it is given; two leave third down to come (60.9) */
    else { const m=c.F===0?(r()<0.4?0:r()<0.6?1:2):(r()<0.55?1:2); if(m)plays.push(...series(r,fd,c.tg,m,c.F,false)) }
    return {plays,left:fail?c.left:null,forced} }
  /* 60.95 (the realism audit: "all of the plays"): a receiver carries it. The jet sweep, about one a side a game, and the end-around and the reverse, one a side every five or six. No draw is taken: the play's own numbers say it */
  const fbGadOn=()=>typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95, FBGAD={j:0.036,e:0.004,r:0.004,cfb:1.25}, fbJet=pl=>pl.t==="run"&&pl.rc>1;
  function fbGad(pl,B){ if(pl.g<-6||pl.togo<=1||pl.from>=97||!B.ori||B.ori[5]==null&&B.ori[2]==null)return; const u=((strHash("gad|"+B.tm+"|"+pl.from+"|"+pl.down+"|"+pl.togo+"|"+pl.g+"|"+(pl.sec||0))>>>0)%99991)/99991/(B.cfb?FBGAD.cfb:1); pl.rc=u<FBGAD.j?(B.ori[5]!=null?5:2):u<FBGAD.j+FBGAD.e?2:u<FBGAD.j+FBGAD.e+FBGAD.r?3:1 }
  /* the lane it goes to, -2 to 2; a receiver's is round the far end from where he lined up */
  const fbLn=(c,pl,i)=>{ if(pl._ln!=null)return pl._ln; if(!fbJet(pl))return (i*37)%5-2; const O=fbShape(c,pl)[0][pl.rc]; return O[1]<0.5?2:-2 };
  function sideOf(r,pl,B){ if(pl.t==="pen")return pl; /* engine 57 (round 164): a DEEP loss is never the quarterback's carry. The keeper draw below puts him on one run in ten (one in six in college), and on a play that lost eight or twelve yards that is what made a box read "3 carries for -32", measured in 11% of quarterback game lines once the ledger is on. A back losing twelve is an ordinary tackle for loss; a quarterback doing it three times is not a box score. The draw is still taken either way, so engines 55 and 56 keep their stream exactly. */
    if(pl.t==="run"){ const u=r(); pl.rc=(fbV57()&&pl.g<-4)?1:(u<(B.cfb?0.17:0.1)?0:1); if(pl.rc===1&&B.rb2&&r()<(B.rb2w!=null?B.rb2w:B.cfb?0.33:0.25))pl.alt=1; if(pl.rc===1&&!pl.alt&&fbGadOn())fbGad(pl,B) } else if(pl.t==="sack"||pl.t==="scr")pl.rc=0; else pl.rc=RC[wpick(r,B.tw||RCW)];
    /* round 163 (engine 56): ONE draw, here, for both surfaces. pl.by is the pitch slot driven at the quarterback
       AND the slot record() reads to name the sacker, so picking it once is what makes the animation and the box
       name the same man. The old rule gave a sack slot 0 or slot 3 and nothing else: 60% of a club's sacks to one
       man and 40% to another, which put the league's leader on 53 in a season against a real record of 22.5. The
       man is drawn from the defenders actually on the field, weighted by how much each POSITION really rushes
       rather than by his place in the list, so it stays right whatever order dri comes in, and it spends exactly
       one r() the way the old line did, leaving the rest of the drive's stream untouched. */
    if(pl.t==="sack"){
      /* the old draw is still SPENT, and its result kept as the fallback, so the drive's own stream is left exactly
         where it was and no yardage moves. Measured the other way, with the weighted pick spending the stream
         instead: the rushing-yards leader fell from inside its band to 1327 against a floor of 1350, because the
         drive's later draws all shifted. Only WHICH defender is named changes here; the dice do not. */
      const keep=r()<0.6?0:3;
      let picked=null;
      if(fbLedgerV()&&Array.isArray(B.dri)&&B.dri.length&&typeof POS!=="undefined"){
        const W={EDGE:0.50,DT:0.22,LB:0.15,S:0.07,CB:0.06}, cand=[]; let tw=0;
        for(let k=0;k<B.dri.length;k++){ const q=B.dri[k]; if(q==null)continue;
          const pos=POS[q%POS.length]&&POS[q%POS.length].p, wt=W[pos]!=null?W[pos]:0.02;
          const w8=fbTru()?wt*fbSkW(B,q):wt; cand.push([k,w8]); tw+=w8 }
        if(cand.length&&tw>0){
          const rr=mulberry32(((((B.d&&B.d.n)||1)*7919)+(((B.d&&B.d.start)||0)*131)+((pl.g||0)*17)+((B.d&&B.d.home)?83:89))>>>0);
          let u=rr()*tw;
          for(const [k,wt] of cand){ u-=wt; if(u<=0){ picked=k; break } }
          if(picked==null)picked=cand[cand.length-1][0] } }
      pl.by=picked!=null?picked:keep;
    }
    return pl }
  const fbRkPl=(g,togo,from)=>({t:"pen",g,down:4,togo,from,fd:true,auto:1,own:0,flag:"Roughing the kicker"});
  function playsFor(L,d,next,B){ if(d.start==null)return null; fbProtSet(L,d); const nx=(next||[]).find(c=>c.kind!=="conv"), start=Math.max(1,Math.min(99,d.start)), k=d.kind;
    let end=nx&&nx.los!=null&&nx.kind!=="conv"?nx.los:k==="TD"?100:(d.stall!=null?d.stall:d.lost!=null?d.lost:start); end=Math.max(1,Math.min(99,end));
    const fail=k==="PUNT"||k==="FG"||k==="MISS"||k==="DOWNS", r=mulberry32(((d.n||1)*104729+start*131+(d.home?7:13))>>>0);
    let plays=[], left=null, forced=false, conv=false;
    if(d.rk&&d.cv&&k!=="TD"&&d.stall==null&&d.lost==null&&!(nx&&nx.los!=null))end=Math.min(99,d.cv[0]+18); const cv=d.cv&&d.cv[0]>=start&&(d.rk||d.cv[0]<=Math.max(start,end)+6&&d.cv[0]+d.cv[1]<100)?d.cv:null;
    const A0=cv?pfStretch(r,start,cv[0],true,cv[1],pfOf(d,0)):null;
    if(A0&&cv[0]+A0.left<100){ const A=A0, tg4=A.left, g4=d.rk?Math.min(15,99-cv[0]):Math.min(99-cv[0],Math.max(tg4,Math.min(90,cv[0]+Math.max(2,cv[1]))-cv[0])), bs=cv[0]+g4;
      const p4=d.rk?fbRkPl(g4,tg4,cv[0]):Object.assign(fitPlay(r,4,tg4,g4),{down:4,togo:tg4,from:cv[0],fd:true,fourth:true}); if(p4.g<=0)p4.t="run";
      const Bz=pfStretch(r,bs,end,fail,fail?d.togo:null,pfOf(d,1)); plays=A.plays.concat([p4],Bz.plays); left=Bz.left; forced=A.forced||Bz.forced; conv=true }
    else { const A=pfStretch(r,start,end,fail,fail?d.togo:null,Array.isArray(d.pf)?d.pf:null); plays=A.plays; left=A.left; forced=A.forced }   // (a fourth down made inside the 10 the plays can't reach: drawn as a drive without it)
    plays.forEach(p=>sideOf(r,p,B));
    return {plays,start,end,left,forced,conv} }
  /* 60.95: the drive with its own flags in it (55_penalties.js, d.pf). A flag that is a first down stands between two stretches; any other falls on a play, which is then played again: the yards it cost or gave are in the
     next snap's, so the drive comes out where the engine left it */
  function pfStretch(r,a,b,fail,T4,F){ const A=(F||[]).filter(q=>FBP[q[0]][4]), O=(F||[]).filter(q=>!FBP[q[0]][4]); let best=null;
    for(let k=0;k<(A.length?14:1)&&!(best&&!best.forced);k++){ let cur=a, rem=A.reduce((t,q)=>t+q[1],0), P=[]; A.forEach((q,j)=>{ rem-=q[1]; const top=Math.max(1,b-rem-q[1]), room=top-cur, b1=k>10||room<=0?Math.min(cur,top):cur+Math.floor(r()*(room+1)*(k<6?1:0.5)); const S=b1===cur?[]:stretch(r,cur,b1,false).plays; P.push(...S); const z=S[S.length-1], fd=!z||z.fd||z.g>=z.togo;
        P.push({t:"pen",g:q[1],down:fd?1:z.down+1,togo:fd?Math.min(10,100-b1):z.togo-z.g,from:b1,fd:true,auto:1,own:0,flag:FBP[q[0]][0]}); cur=b1+q[1] }); const Z=stretch(r,cur,b,fail,T4); const e={plays:P.concat(Z.plays),left:Z.left,forced:Z.forced}; if(!best||!e.forced)best=e }
    if(O.length)best.plays=pfSplit(r,best.plays,b,O); return best }
  function pfSplit(r,pls,b,O){ let out=pls.slice(); O.forEach(q=>{ const g=q[1], f=FBP[q[0]], fit=p=>{ if(p.t==="pen"||p.fourth||p.rv||p.from+g<1||p.from+g>=99)return 0; const n=p.g-g; if(g>0&&(p.togo<=g||n<-9))return 0; return n>22?0.05:n>14?0.4:n<-3?0.08:n<0?0.5:1 }; const w=out.map(fit), t=w.reduce((x,y)=>x+y,0);
      if(t>0){ const i=wpick(r,w), p=out[i], n=p.g-g; out.splice(i,1,{t:"pen",g,down:p.down,togo:p.togo,from:p.from,own:f[1],flag:f[0],pre:f[5]},Object.assign({},p,{from:p.from+g,togo:p.togo-g,g:n,t:n===0?(p.t==="pass"?"inc":p.t):n<0?(n<-3?"sack":p.t==="inc"||p.t==="sack"?"run":p.t):p.t==="inc"||p.t==="sack"||p.t==="scr"&&n>9?"pass":p.t})) }
      else { const z=out[out.length-1], fd=!z||z.fd||z.g>=z.togo, at=z?z.from+z.g:b, dn=fd?1:Math.min(3,z.down+1), tg=fd?Math.min(10,100-at):z.togo-z.g; out.push({t:"pen",g,down:dn,togo:tg,from:at,own:f[1],flag:f[0],pre:f[5]},{t:g<0?"pass":"sack",g:-g,down:dn,togo:tg-g,from:at+g}) } }); return out }
  const pfOf=(d,w)=>!Array.isArray(d.pf)?null:d.pfn==null||!d.cv?(w===1?null:d.pf):w===1?d.pf.slice(d.pfn):w===0?d.pf.slice(0,d.pfn):d.pf;
  // what the box score credits: [kind, roster index, yards] (0 run, 1 catch, 2 incomplete, 3 sack, 4 scramble, 5 the
  // touchdown pass and 6 the touchdown run as the run of play names them, 7 a pick)
  /* a free play: a pass for a good gain, one in twenty of them */
  const fbFree=(c,pl,i)=>{ if(pl._fre===undefined)pl._fre=pl.t==="pass"&&(pl.g||0)>=13&&pl.from+pl.g<100&&!pl.hail&&!pl.fourth&&i>0&&c.plays[i-1].t!=="pen"&&!(c.plays[i+1]&&c.plays[i+1].t==="pen")&&fbMv()&&FBU("fre",fbKey(c,pl,i))<0.055?1:/* and holding on a third down that failed anyway: they would rather have the fourth down */(pl.t==="inc"||pl.t==="sack")&&pl.down===3&&!pl.fd&&!pl.spk&&!pl.hail&&!pl.fum&&!driveFrame.inS&&!driveFrame.oldPn&&i>0&&i===c.plays.length-1&&fbMv()&&FBU("dcl",fbKey(c,pl,i))<0.09?2:0; return pl._fre };
  const fbFreeBy=(c,pl)=>foulBy(c,pl._fro=pl._fro||{t:"pen",flag:pl._fre===2?"Holding":"Offside",own:pl._fre===2?1:0,from:pl.from,down:pl.down,togo:pl.togo,g:5});
  /* may it end over the sideline? 2: the clock says it did; 0: late in a half, where the clock says that it did not */
  const fbObOk=(c,pl)=>pl.fum||strHash(String(c.tm)+"|"+c.start+"|"+(c.plays||[]).indexOf(pl)+"|fum")%80===0?0:pl.oob?2:pl.sec!=null?0:1;
  const fbOb=pl=>!!(pl._r3&&pl.t==="pass"&&pl._r3.ob||pl._run&&pl.t==="run"&&pl._run.ob);
  const fbPlan3=(c,pl,i,OF,DE,ik)=>{ const thr=pl.t==="pass"||pl.t==="inc", j=pl.rc==null?1:pl.rc, los=pl.from; const z={key:c.tm+"|"+c.q+"|"+c.start+"|"+i,los,O:OF,D:DE,j:thr?j:0,hk:thr?(OF[j]||OF[1])[1]<0.5?7:8:-1,A:fbPlayS(pl),g:pl.t==="inc"?fbIncAir(c,pl,i):pl.g,how:pl.hail&&pl.t==="inc"?"pbu":pl.t==="pass"?"catch":ik||"none",hail:pl.hail&&thr&&j>1?1:0,td:los+pl.g>=100,oob:fbObOk(c,pl),con:fbCon(c,pl,i),zn:pl._cl?FBK_D[pl._cl.d].zn:fbDBook(c.opp,fbDb(c)).z}; if(pl.lat&&pl.t==="pass"){ z.lat=1; z.oob=0 }
    /* the toe-tap (30 December 2026): thrown to the paint, his feet down inside it, and over he goes. One outside catch in twenty that can go out of bounds */
    if(z.how==="catch"&&z.oob&&!z.hail&&!z.td&&(j===2||j===3)&&OF[j]&&z.A>2.6&&pl.g>=5&&pl.g<=32&&!(z.con&&z.con.ff)&&(strHash("toe|"+z.key)>>>0)%100<(z.oob>1?13:5)){ const h=n=>((strHash("tt|"+z.key+n)>>>0)%1000)/1000, y=(fbcCollege()?1.25:2.25)+0.2*h("y"), k0=fb95()?null:fbPass3(c,Object.assign({},z)).hk /* below 60.95 the season's tackles stay with the man who had them before */; z.at=[pl.g-0.7,OF[j][1]<0.5?y:FB_W-y]; z.sl={T:1,past:1.7,o:1}; pl._toe=0.1+0.1*h("m"); const R=fbPass3(c,z); if(k0!=null)R.hk0=k0; return R } pl._toe=0;
    /* the sprint after the catch is for the eye: the man who makes the tackle is the one who made it at the old pace, or the season's tackles moved with it */ if(z.how==="catch"&&!z.hail&&pl.g>3&&!fbPass3b.oldYac)z.hkF=fbPass3(c,Object.assign({},z,{oy:1})).hk; return fbPass3(c,z) };
  /* engine 59.5 (Ian, 23 December 2026: "Tackles is a much more important metric for a defender"): who made the tackle, and who helped. The same man the picture sends to him: [the tackler, the second man in] as
     places in the defence, -1 for nobody. A short run ends in a pile, so a lineman is in on three in five of them; about one longer play in four takes two men */
  /* 60.99: a catch that goes over the sideline. Now and then he is put out, and that is a tackle; as often as not he steps out by himself, and it is nobody's. Every one was the corner's, one of his tackles in three */
  const fbRanOut=key=>fbRotOn()&&(strHash("ro|"+key)>>>0)%100<(ENGINE_V>=60.99998?FB99.out61:FB99.out);
  function fbTkl(c,pl,i){ const g=pl.g||0; if(pl.sl||pl.knee||pl.spk||pl.t==="pen"||pl.t==="inc"||(pl.from||0)+g>=100)return [-1,-1]; const key=c.tm+"|"+c.q+"|"+c.start+"|"+i, h=n=>(strHash(n+"|"+key)>>>0)%100; let k=-1;
    if(pl.t==="sack")return [pl.by||0,-1]; if(pl.t==="scr")k=5; else if(pl.t==="run")k=fbTk(key,g,fbTrue(0.5+fbLn(c,pl,i)*0.09)); else if(pl.t==="pass"){ const Z=fbShape(c,pl); const R=pl._r3||fbPlan3(c,pl,i,Z[0],Z[1],null); k=R.hk0!=null?R.hk0:R.hk; if(R.ob&&fbRanOut(key))return [-1,-1] }
    if(k<0)return [-1,-1]; const run=pl.t==="run"; const A8=fbTru()?FB998.as61:fbRot8()?FB998.as:{run:48,far:34,other:14}; let a=-1; if(run&&g<=3){ if(h("as")<A8.run)a=fbRot8()?(k<4&&h("al")<24?4+h("al")%3:[0,3,0,3,1,2][h("al")%6]):k<4&&h("al")<60?4+h("al")%3:h("al")%4 } else if(!run&&g>=7){ if(h("as")<A8.far)a=9+h("al")%2 } else if(h("as")<A8.other)a=fbRot8()&&run&&h("ae")<55?h("al")%2*3 /* the end chasing it down from behind */:[4,5,6].filter(q=>q!==k)[h("al")%2]; if(a===k)a=-1; return [k,a] }
  /* engine 60.95: the tackle is missed by a man who was there to miss it. The place in the defence was drawn from a table, whoever was near, so the record blamed a man on the other side of the field for two misses in five and the picture could show nothing
     (test/fb-dive.js). Now the play is laid out as the match will show it, and of the men who could have got to him in the open, less the one who does bring him down, it is the one with the best chance. Where nobody could have been there nobody missed him (a ball caught at full stretch and down: two in five of the long ones), and a run of eight yards or more can now have a miss in it,
     which keeps the count about where it was */
  function fbMissMen(c,pl,i){ const Z=fbShape(c,pl), OF=Z[0], DE=Z[1], g=pl.g||0, A=fbPlayS(pl), key=c.tm+"|"+c.q+"|"+c.start+"|"+i, j=pl.rc==null?1:pl.rc, R3=pl.t==="pass"?fbPlan3(c,pl,i,OF,DE,null):null, lane=0.5+fbLn(c,pl,i)*0.09, z={key,O:OF,D:DE,A,g,j,mk:null}; let car, t0;
    if(R3){ if(R3.how!=="catch"&&R3.how!=null&&R3.tC==null)return []; const at=(k,t)=>{ const p=R3.offAt(k,t); return [p[0],fbTrue(p[1]/FB_W)] }; car=t=>at(j,t); t0=R3.tC+0.5; Object.assign(z,{q:t=>at(0,t),tT:R3.tT,bat:-1,ball:t=>{ const b=R3.ballAt(Math.min(t,R3.A)); return [b[0],fbTrue(b[1]/FB_W)] }}) }
    else { const cn=(fbCon(c,pl,i)||{}).n, R=fbRun3({A,g,st:OF[j]||OF[1],lane,q0:fbWc(c,pl)?fbFp(c,pl)===2?-7:-5:OF[0][0],keep:j===0||!!fbWc(c,pl),snk:j===0&&fbSnk(pl,OF),td:false,con:cn}); car=t=>R.at(t); t0=1.4; Object.assign(z,{run:1,full:1,car:R.at,yL:R.yL,keep:R.tH,tk:fbTk(key,g,R.yL),pull:(FB_RUN[cn]||{}).pull,jet:fbJet(pl)?1:0}) }
    const L3=fbLine3(c,z), tk=fbTkl(c,pl,i)[0], out=[]; for(let k=0;k<DE.length;k++){ if(k===tk)continue; const m=fbMeet(car,t=>{ const p=R3&&k>=4?R3.defAt(k,t):L3.at("d"+k,t); return R3&&k>=4?[p[0],fbTrue(p[1]/FB_W)]:[p[0],fbTrue(p[1])] },t0,A-1); if(m)out.push([m.z,k]) } return out.sort((x,y)=>x[0]-y[0]) }
  function fbMissNear(L,d,c){ if(typeof ENGINE_V==="undefined"||ENGINE_V<60.95)return;
    /* a match that has been played has it written down, and is shown as it is written. The match in front of you is laid out; the hundreds the league plays in the background keep the table (laying them all out took a season from 16 seconds to over two minutes) */
    if(Array.isArray(d.pn)){ let k=0; c.plays.forEach(p=>{ if(p.t==="pen")return; const e=d.pn[k++]; if(Array.isArray(e)&&c.dri)p._mk=e[4]>=0?c.dri.indexOf(e[4]):-1 }); return }
    if(typeof live==="undefined"||!live||!L||live.g!==L.g)return;
    c.plays.forEach((p,i)=>{ const g=p.g||0; if(p.sl||!(p.t==="run"||p.t==="pass")||p.from+g>=100||!(p._mk>=0)&&!(g>=8&&g<15&&(i*13+Math.round(p.from||0))%3===0))return; try{ const M=fbMissMen(c,p,i); p._mk=M.length?M[0][1]:-1 }catch(e){ if(HL_SPORT&&HL_SPORT.missErr)HL_SPORT.missErr(e) } }) }
  function record(B,P,out){ const K={run:0,pass:1,inc:2,sack:3,scr:4};
    if(ENGINE_V>=44){ const qi=B.ori&&B.ori[0]!=null?B.ori[0]:-1, R=(SEA.roster&&SEA.roster[B.tm])||[], at=n=>R.findIndex(p=>p&&p.n===n);   /* round 136: the passer too, and the scorer by name: one ledger */
      /* round 151: a fifth element, the roster place of the man who missed the tackle on this play, in the
         DEFENDING club's roster (B.dri is the opponent's), or -1. Appended, so every older reader of pn, which
         indexes 0..3, is untouched. */
      /* the record gains the man only at 51: an older career's pn keeps the four it has always held */
      const mri=p=>{ if(typeof ENGINE_V==="undefined"||ENGINE_V<51)return -1;
        const k=p&&p._mk; if(!(k>=0))return -1; const q=B.dri&&B.dri[k]; return q==null?-1:q };
      /* a sixth element at 51: the man who made the sack, in the DEFENDING club, so the panel can name him as it
           names the missed tackle. The sacker is the slot the pitch drives at the quarterback (p.by). */
            /* round 163: the sacker is simply the slot the pitch drives at the quarterback. sideOf picks that slot
               once, weighted by position at engine 56, so this reads the SAME man the animation shows. The weighted
               draw used to live here instead, which made the box right and left the animation driving slot 0 or 3. */
            const dfi=p=>{ if(typeof ENGINE_V==="undefined"||ENGINE_V<51||!p||p.t!=="sack")return -1;
              const q=B.dri&&B.dri[p.by||0]; return q==null?-1:q };
        const rec=P.plays.filter(p=>p.t!=="pen").map(p=>{ const e=[K[p.t],p.spk||p.hail?-1:p.alt?(p.alx||B).rb2:(B.ori&&B.ori[p.rc]!=null?B.ori[p.rc]:-1),p.g,qi,mri(p),dfi(p)]; if(typeof ENGINE_V!=="undefined"&&ENGINE_V>=59.5&&B.dri)fbTkl(B,p,P.plays.indexOf(p)).forEach(k=>e.push(k<0||B.dri[k]==null?-1:B.dri[k])); p._r=e; return e });
      out.forEach(c=>{ if(c.kind==="td")rec.push([c.pass?5:6,at(c.whoN),c.len,qi,mri({_mk:c.mk})]); else if(c.kind==="int"){ const j=c.rcv===2?7:8, pn=c.pkN&&SEA.roster&&SEA.roster[B.opp]?SEA.roster[B.opp].findIndex(p=>p&&p.n===c.pkN):-1 /* the man the line under the play and the box score name (31 December 2026: the live list gave the pick to whoever had that side) */, q=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=51&&B.dri)?pn>=0?pn:B.dri[j]:null;   /* the man who took it: the back the pitch puts on that route */
          rec.push([7,-1,0,qi,-1,q==null?-1:q]) } else if(c.kind==="fum"||c.kind==="downs")rec.push([0,B.ori?B.ori[1]:-1,c.len||0,qi]) });
      return rec }
    const rec=P.plays.filter(p=>p.t!=="pen").map(p=>[K[p.t],p.alt?B.rb2:(B.ori&&B.ori[p.rc]!=null?B.ori[p.rc]:-1),p.g]);
    out.forEach(c=>{ if(c.kind==="td")rec.push([c.pass?5:6,-1,c.len]); else if(c.kind==="int")rec.push([7,-1,0]); else if(c.kind==="fum"||c.kind==="downs")rec.push([0,B.ori?B.ori[1]:-1,c.len||0]) });
    return rec }
  // the lead-up a call showed of this drive (live only): its plays, where they ended and the fourth and N they left
  function leadFor(L,d){ const LS=typeof live!=="undefined"&&live&&L===live&&live.leadShown; return LS&&LS.n===d.n&&LS.start===d.start&&LS.home===!!d.home?LS:null }
  /* the drive after a call: what the lead-up showed, then from where it ended: nothing more for a kick, a punt or a
     turnover on downs; for a fourth down made, the play that made it (a flag on the defense when it was fourth and goal:
     a made fourth and goal the engine carries on with, short of the line) and the rest of the drive from there */
  /* 60.8: a drive with a call that was looked at (54_challenge.js): the plays up to it, the run it was made on, long enough for the first down, and what is left of the drive from there. Nothing before the call may depend on
     how the drive ended: it is drawn before anybody knows */
  function rvPre(d){ if(fbcSl(d.rv)){ const v=d.rv, a=Math.max(1,Math.min(99,d.start)); return {plays:stretch(mulberry32(((d.n||1)*7919+a*131+v.los*17+(d.home?17:29))>>>0),a,v.los,true,v.togo,2).plays,p:slPlay(d)} }
    const at=d.rv.at, a=Math.max(1,Math.min(99,d.start)), N=(d.n||1)*7919+a*131+(d.home?17:29); let best=null;
    for(let k=0;k<11&&!best;k++){ const len=4+((N>>>0)+k*4)%11, los=at-len; if(los<=a)continue; const r=mulberry32((N+len*977)>>>0), P=stretch(r,a,los,false).plays, z=P[P.length-1]; if(!z)continue; const fd=z.g>=z.togo||z.fd, dn=fd?1:z.down+1, tg=fd?Math.min(10,100-los):z.togo-z.g; if(dn<=3&&tg>0&&tg<=len&&(z.from+z.g)===los)best={plays:P,p:{t:"run",g:len,down:dn,togo:tg,from:los,fd:true,rv:1}} }
    return best||{plays:[],p:{t:"run",g:at-a,down:1,togo:Math.min(10,100-a),from:a,fd:true,rv:1}} }
  /* 60.9: the third down thrown to the sideline, as it stands once the coach has had his say: a catch, or nothing gained. sl: how far down the field he came down with it, either way */
  function slPlay(d){ const v=d.rv, ok=!fbcOver(v); return {t:ok?"pass":"inc",g:ok?v.at-v.los:0,sl:v.at-v.los,down:3,togo:v.togo,from:v.los,fd:ok,rv:1,rc:2+(strHash("slr|"+d.n+"|"+v.los+"|"+v.at)>>>0)%2} }
  function rvPlays(L,d,next,B,LS){ const r=mulberry32(((d.n||1)*104729+d.rv.at*131+(d.home?7:13)+31)>>>0), A=LS&&LS.plays&&LS.plays.some(p=>p.rv)?{seen:LS.plays}:rvPre(d), k=d.kind, sl=fbcSl(d.rv), fail=k==="PUNT"||k==="FG"||k==="MISS"||k==="DOWNS", plays=A.seen?A.seen.map(p=>sl&&p.rv?slPlay(d):p):A.plays.concat([A.p]); if(!A.seen){ plays.forEach(p=>{ if(!sl||!p.rv)sideOf(mulberry32(((d.n||1)*31+p.from*131+p.down*7+(d.home?3:5))>>>0),p,B) }); if(!sl){ A.p.rc=1; delete A.p.alt } }
    let end=d.rv.at, left=null, forced=false, conv=false;
    if(sl&&fbcOver(d.rv)){ end=d.rv.los; left=d.rv.togo; const cv=d.cv&&d.cv[0]===end&&end+left<100?d.cv:null; if(cv){ /* they went for it, and made it */ const g4=d.rk?Math.min(15,99-end):Math.min(99-end,Math.max(left,cv[1])), p4=d.rk?fbRkPl(g4,left,end):Object.assign(fitPlay(r,4,left,g4),{down:4,togo:left,from:end,fd:true,fourth:true}); if(p4.g<=0)p4.t="run"; if(p4.t!=="pen")sideOf(r,p4,B); plays.push(p4); const nx=(next||[]).find(c=>c.kind!=="conv"), bs=end+g4, e1=Math.max(1,Math.min(99,nx&&nx.los!=null?nx.los:k==="TD"?100:d.stall!=null?d.stall:d.lost!=null?d.lost:bs)), Z=stretch(r,bs,e1,fail,fail?d.togo:null); Z.plays.forEach(p=>sideOf(r,p,B)); plays.push(...Z.plays); left=Z.left; forced=Z.forced; conv=true; end=e1 } }
    else if(!fbcOver(d.rv)&&k!=="LEAD"){ const nx=(next||[]).find(c=>c.kind!=="conv"); let e1=nx&&nx.los!=null?nx.los:k==="TD"?100:(d.stall!=null?d.stall:d.lost!=null?d.lost:end); e1=Math.max(1,Math.min(99,e1));
      const cv=d.cv&&d.cv[0]>=end&&d.cv[0]+d.cv[1]<100?d.cv:null, go=(a,b,f,tg)=>{ const Z=stretch(r,a,b,f,tg); Z.plays.forEach(p=>sideOf(r,p,B)); plays.push(...Z.plays); forced=forced||Z.forced; return Z.left };
      if(cv){ const tg4=go(end,cv[0],true,cv[1])||cv[1], g4=Math.min(99-cv[0],Math.max(tg4,cv[1])), p4=Object.assign(fitPlay(r,4,tg4,g4),{down:4,togo:tg4,from:cv[0],fd:true,fourth:true}); if(p4.g<=0)p4.t="run"; sideOf(r,p4,B); plays.push(p4); left=go(cv[0]+g4,e1,fail,fail?d.togo:null); conv=true } else left=go(end,e1,fail,fail?d.togo:null); end=e1 }
    return {plays,start:Math.max(1,Math.min(99,d.start)),end,left,forced,conv} }
  /* the run itself, close to, and the look at it again */
  function mkRv(L,d,p){ const c=Object.assign(base(L,d),{kind:"fum",rv:d.rv,pass:false,los:p.from,rcv:1,len:p.g,catchY:p.from+p.g,lane:0.36+((d.n*37+p.from*7)%29)/100,who:""});
    /* in seconds, so that he runs as a man runs: a breath before the snap, the run, the hit and the ball out, and three seconds of scramble */
    const run=0.55+(p.g+7)*0.9144/5.9, out=0.9+run+rvLag(c), B=out+3; c.base=Math.round(B*1000/1.387) /* (what a clip is stretched by at the normal speed) */; c.sn=0.9/B; c.reveal=out/B+0.12; return c }
  /* seconds from the hit to the ball coming loose: out before he is down, or he is down first. It takes him 0.3 to 0.55 to land (measured off the drawn limbs) */
  function rvLag(c){ const h=((strHash("rv|"+c.tm+"|"+c.los+"|"+c.len)>>>0)%15-7)/100; return (c.rv.k==="down")===!!c.rv.wrong?0.13+h*0.6:0.95+h }
  /* 60.9: a catch at the sideline, and was he in? He is thrown it with a yard or two of field left, gets his feet down or doesn't, and goes out over the line. rv.k "in": they called it a catch; "out": they called him out */
  const FB_SLT=1.5;
  function mkSl(L,d,p){ const h=n=>((strHash("sl|"+d.n+"|"+p.from+"|"+p.g+"|"+n)>>>0)%1000)/1000, far=h("s")<0.5, rcv=p.rc===2||p.rc===3?p.rc:far?2:3, cfb=fbcCollege(), y=(cfb?1.25:2.25)+0.2*h("y"), A=Math.max(2.5,1.25+(p.g+7)/8.6)+FB_SLT, B=0.9+A+1.6;
    const c=Object.assign(base(L,d),{kind:"sl",rv:d.rv,pass:true,los:p.from,rcv,len:p.g,catchY:p.from+p.g,lane:(rcv===2?y:FB_W-y)/FB_W,who:"",slA:A}); const inb=(d.rv.k==="in")!==!!d.rv.wrong; c.mg=inb?0.11+0.08*h("m"):-0.03-0.06*h("m"); /* metres of green between his toe and the paint, or how far his toe is on it */ c.one=cfb?1:0;
    c.base=Math.round(B*1000/1.387); c.sn=0.9/B; c.tE=(0.9+A)/B; c.reveal=c.tE; return c }
  const mkCall=(L,d,p)=>p.sl?mkSl(L,d,Object.assign({},p,{g:p.sl})):mkRv(L,d,p);
  function mkRev(L,d,p){ const c=mkCall(L,d,p); return Object.assign(c,{kind:"rev",of:c.kind,b0:c.base,base:3400}) }
  /* a drive's one clip made into its parts, from play k0 on. shown: the look at it has been seen */
  function rvParts(L,d,dc,ri,k0,shown){ /* pre: the plays of the drive that came before this clip. The panel counts them with it; without them a review took a quarterback from 7 of 11 to 4 of 6 */ const part=(a,n)=>{ const c=Object.assign({},dc,{plays:a,pre:dc.plays.slice(0,n)}); ["_reel","_k3","_m3k","_m3s","_shownI"].forEach(k=>delete c[k]); fbTimes(c); c.base=Math.min(16500,Math.max(1,a.length)*1100); return c }, all=dc.plays, A=all.slice(k0,ri), B=all.slice(Math.max(k0,ri+1)), out=[]; if(A.length)out.push(part(A,k0)); if(ri>=k0)out.push(Object.assign(mkCall(L,d,all[ri]),{pre:all.slice(0,ri)})); if(d.rv.flag&&!shown)out.push(Object.assign(mkRev(L,d,all[ri]),{pre:all.slice(0,ri+1)})); if(B.length)out.push(part(B,Math.max(k0,ri+1))); return out }
  function afterLead(L,d,next,LS){ fbProtSet(L,d); const r=mulberry32(((d.n||1)*104729+(d.start||0)*131+(d.home?7:13)+977)>>>0), k=d.kind, fail=k==="PUNT"||k==="FG"||k==="MISS"||k==="DOWNS";
    const plays=LS.plays.slice(); let end=LS.end, left=LS.left, conv=false, forced=!!LS.forced;
    if(!LS.all&&d.cv){ const e0=LS.end, tg4=LS.left||d.cv[1], nx=(next||[]).find(c=>c.kind!=="conv"); let p4;
      if(e0+tg4<100){ const g4=d.rk?Math.min(15,99-e0):Math.min(99-e0,Math.max(tg4,Math.min(90,e0+Math.max(2,d.cv[1]))-e0)); p4=d.rk?fbRkPl(g4,tg4,e0):Object.assign(fitPlay(r,4,tg4,g4),{down:4,togo:tg4,from:e0,fd:true,fourth:true}); if(p4.g<=0)p4.t="run" }
      else { const g=Math.max(1,Math.floor((100-e0)/2)); p4={t:"pen",g,down:4,togo:tg4,from:e0,fd:true,fourth:true,flag:"Defensive pass interference"} }
      if(p4.t!=="pen"&&fbReal())sideOf(mulberry32(((d.n||1)*7919+e0*131+(d.home?3:5))>>>0),p4,LS.B); /* the man who made it: he had no name, and the box gave the catch to nobody */ const bs=e0+p4.g, b=nx&&nx.los!=null?nx.los:k==="TD"?100:(d.stall!=null?d.stall:d.lost!=null?d.lost:bs), e1=Math.max(1,Math.min(99,b));
      const Bz=pfStretch(r,bs,e1,fail,fail?d.togo:null,pfOf(d,1)); Bz.plays.forEach(p=>sideOf(r,p,LS.B)); plays.push(p4,...Bz.plays); left=Bz.left; forced=forced||Bz.forced; conv=true; end=e1 }
    return {plays,start:d.start,end,left,forced,conv} }
  /* the flags a real game has and this one didn't (22 December 2026, night: one penalty a match against about twelve, and backs losing eleven yards on a run so
     that a touchdown's length came out). Any play splits into a flag and the down played again, and still adds up: a run stuffed for nine is holding, ten yards
     back, and a run for one; a false start gives five that the next snap makes good; a man offside takes five off the play after it. What the drive came to, and
     which downs moved the chains, are as they were. Only a game played live from here on: a drive that has them says so (d.hp), and one already kept has its own. */
  function flags(d,pls,i0){ const r=mulberry32(((d.n||1)*15485863+(d.start||0)*2741+(d.home?11:29))>>>0), cfb=typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb", out=[]; let had=0;
    pls.forEach((p,i)=>{ const u=r(), v=r(), deep=p.t==="run"&&p.g<=-5, k=(p.t==="run"||p.t==="pass"); let fl=null;
      if(i>=i0&&k&&!p.fourth&&!p.rv&&had<2){ if((deep&&(p.g>=-13)||u<0.012&&p.g>=-9&&p.g<=4)&&p.from>=12)fl=["Holding",-10,1]; else if(u<0.05&&u>=0.012&&p.from>=7&&p.g+5>0&&p.g<=12)fl=["False start",-5,1]; else if(u<0.078&&u>=0.05&&p.togo>5&&p.g>=5&&p.from<94)fl=[v<0.5?"Offside":"Encroachment",5,0] }
      if(!fl){ out.push(p); return } had++; const g=fl[1];
      out.push({t:"pen",g,down:p.down,togo:p.togo,from:p.from,own:fl[2],flag:fl[0],pre:Math.abs(g)===5?1:0}); out.push(Object.assign({},p,{from:p.from+g,togo:p.togo-g,g:p.g-g})) });
    return had?out:null }
  function mkDrive(L,d,next){ const B=base(L,d), tm=B.tm, R=(SEA.roster&&SEA.roster[tm])||[]; B.cfb=typeof LEAGUE!=="undefined"&&LEAGUE.id==="cfb"; PENS=d.pf!==undefined?[]:B.cfb?[10,15]:[5,15]; FBT=ENGINE_V>=60.99998?FBT61[B.cfb?"cfb":"nfl"]:ENGINE_V>=44?FBT44[B.cfb?"cfb":"nfl"]:null;
    FBTAC=(typeof fbTacOn==="function"&&fbTacOn())?{pp:fbTacPass(SEA,tm),tw:fbTacTw(SEA,tm),prs:fbTacPrs(SEA,B.opp)}:null;
    if(d.atk&&typeof fbaDraw==="function"){ const Z=fbaDraw(d,FBT,FBTAC); if(Z){ FBT=Z.F; FBTAC=Z.X } }   /* 60.995: the way they have gone since the half (61_attack.js) */
    /* the book each side had out that day stays with the drive: a rewatch must not redraw an old game from the book you have now */
    if(typeof live!=="undefined"&&live&&live.g===L.g&&d.pb===undefined&&typeof fbBookOf==="function"){ const a=fbBookOf(SEA,tm).book, b=fbBookOf(SEA,B.opp).dbook; if(a!=="own")d.pb=a; if(b!=="own")d.db=b }
    // the second back: a carry in five or so (the starter's number swapped for his); not when he's already the starter
    // (never a hurt man: hlFit gives the starter back when the backup is out, and then there's no second back)
    const r2=typeof BK==="function"?hlFit(tm,BK(1)):null;
    if(r2!=null&&B.ori&&B.ori[1]!==r2&&R[r2]){ B.rb2=r2; B.rb2n=shirtNo(tm,r2); B.rb2nm=String(R[r2].n).split(" ").slice(-1)[0];
      /* engine 60.5: how the carries are split follows the two men. A star has three in four or more, an even pair share it (it was one in four to the second back at every club) */
      if(fbFinV()){ const a=R[B.ori[1]], gap=(a&&a.r||60)-(R[r2].r||60); B.rb2w=B.cfb?Math.max(0.12,Math.min(0.46,0.33+0.014*(13-gap))):Math.max(0.07,Math.min(0.44,0.25+0.02*(9-gap))); if(fbTru())B.rb2w=B.cfb?Math.max(0.2,Math.min(0.48,0.42+0.012*(13-gap))):Math.max(0.19,Math.min(0.46,0.35+0.015*(9-gap))) } }
    // round 136 (engine 44): who's thrown to, by the club's men's shares (their Route running and Hands), as the box's
    if(ENGINE_V>=44&&B.ori&&typeof fbTgtLean==="function")B.tw=RC.map((rc,j)=>{ const p=B.ori[rc]!=null?R[B.ori[rc]]:null; return p?RCW[j]*(fbTru()&&FBT.lean!==1?Math.pow(fbTgtLean(p),FBT.lean):fbTgtLean(p)):0 });
    /* round 151: and who the ball goes to. Raising every weight to a power sharpens the share onto the best hands
       (feed your best) or flattens it across the side (spread it around), without changing who is on the field. */
    if(FBTAC&&FBTAC.tw!==1&&B.tw){ const q=FBTAC.tw, w=B.tw.map(v=>Math.pow(Math.max(1e-6,v),q)), t=w.reduce((a,b)=>a+b,0)||1;
      B.tw=w.map(v=>v/t*B.tw.reduce((a,b)=>a+b,0)) }
    const LS=leadFor(L,d); let P;
    if(Array.isArray(d.tp)&&d.start!=null){ fbProtSet(L,d); P=tpPlays(d,B); B.tp=1 } else if(d.rv&&d.start!=null&&!(LS&&LS.all)&&!(LS&&LS.plays&&LS.plays.length&&!LS.plays[LS.plays.length-1].rv)){ fbProtSet(L,d); P=rvPlays(L,d,next,B,LS) } else if(LS&&LS.plays){ LS.B=B; P=afterLead(L,d,next,LS) } else P=playsFor(L,d,next,B);
    if(!P)return null;
    const nx=(next||[]).find(c=>c.kind==="downs"); if(nx&&P.left!=null&&P.left!==nx.togo){ nx.togo=P.left; nx.len=Math.min(nx.len,P.left-1) }   // (the engine's own fourth and N is what it left, unless the data can't get there)
    /* round 151: stamp the missed tackle on the play itself, with the index over P.plays UNFILTERED, which is the
       index the frame uses (`i` into c.plays); the record below is built after a filter, so its index is a
       different one and the rule must never be re-derived from it. */
    if(!B.tp&&d.pf===undefined&&(d.hp||fbReal())&&!Array.isArray(d.pn)&&typeof live!=="undefined"&&live&&live.g===L.g||!B.tp&&d.hp){ const F=flags(d,P.plays,LS&&LS.plays?LS.plays.length:0); if(F){ P.plays=F; if(!d.hp)d.hp=1 } }
    if(fbTru())fbSpell(B,P.plays,R);
    P.plays.forEach((p,k)=>{ p._mk=p.sl?-1:fbMissSlot(p.t,k,p.from,p.g) });
    if(d.rv){ const i=P.plays.findIndex(p=>p.rv); if(i>=0)B.rvi=i }
    const c=Object.assign(B,{kind:"drive",plays:P.plays,start:P.start,end:P.end,left:P.left,forced:P.forced,conv:P.conv,base:Math.min(16500,Math.max(1,P.plays.length)*1100),reveal:0.999});
    P.plays.forEach((p,k)=>{ const q=fbShadow(B,p,k); if(q)p.sh=q });
    fbTimes(c);
    fbMissNear(L,d,c); c.rec=record(B,P,next||[]); return c }
  // round 113 (Muse: "#undefined runs for 2 yards", a second back's run with no second back named): a name always
  const who=(c,pl)=>{ if(pl.alt&&(pl.alx||c).rb2nm)return (pl.alx||c).rb2nm;
    const r=pl.alt?1:pl.rc; if(c.onm&&c.onm[r])return c.onm[r];
    const n=c.offN&&c.offN[r]!=null?" #"+c.offN[r]:""; return (r===4?"the tight end":r===5?"the slot receiver":r===1?"the running back":"the receiver")+n };
  // round 120 (Ian: "passes should at some frequency be dropped or deflected"): an incompletion's kind, by hash (no draw,
  // so the play and the box are unchanged): about one in eight dropped and three in ten broken up, as the NFL's are (drops
  // ~4% of targets, passes defensed about a third of incompletions); the rest off target
  const incKind=(c,pl)=>{ const h=strHash(String(c.tm)+"|"+c.start+"|"+(c.plays||[]).indexOf(pl)+"|"+(pl.down||0)+"|inc")%100; return h<13?"drop":h<43?"pbu":h>93&&!pl.hail?"bat":"off" };
  /* 28 December 2026 (Ian, 47: "I haven't seen the ball batted down yet, is that in the game?"): six incompletions in a hundred, two throws in a hundred, never get past the line: a lineman gets a hand up.
     Whose: the end on the side it is thrown to when it goes wide, else the tackle there */
  /* 30 December 2026: how a ball nobody touched went wrong: long, high, wide, short (the picture had these four and the words one), or thrown away, which is one in six of them. key: the play's own */
  const fbMk=key=>FBU("away",key)<0.17?4:Math.floor(((strHash("p3|"+key+"|mk")>>>0)%1000)/1000*4);
  /* metres to a yard of picture, for a height */
  const fbMt=(W,H,c)=>{ const a=P(W,H,c,c.los==null?50:c.los,0.5), b=P(W,H,c,(c.los==null?50:c.los)+10,0.5); return Math.hypot(b[0]-a[0],b[1]-a[1])/9.144 };
  /* one snap in ninety to a man standing back is not a good one: 1 low, 2 high. He gets it, and the play goes on */
  const fbBadSnap=(c,pl,i)=>{ if(driveFrame.oldBs||pl.knee||pl.spk||pl.hail||typeof FBU!=="function")return 0; const u=FBU("bsn",fbKey(c,pl,i)); return u<0.011?(u<0.007?1:2):0 };
  /* and one kick in fifty, one in ten of those pulled wide */
  const fbBadHold=c=>{ if(kickFrame.oldBs||c.ms||typeof FBU!=="function"||!(c.kind==="fg"||c.kind==="miss"))return 0; const u=FBU("bho",c.tm+"|"+c.q+"|"+c.los+"|"+(c.start||0)), n=c.kind==="fg"?0.018:0.1; return u<n?(u<n*0.6?1:2):0 };
  /* what becomes of an ordinary tackle (31 December 2026, Ian: "a lot more pile-ups on tackles", "scrums where they push the runner and the referee blows for forward progress"). sc: he is held up, his line gets behind
     him and shoves, and the whistle goes with him on his feet. Otherwise n: how many more go down on top of him. By the play, so it is the same every time it is drawn */
  const fbPile=(c,pl,i)=>{ if(pl._pl!==undefined)return pl._pl; let R=null; if(!driveFrame.oldPl&&fbMv()&&typeof FBU==="function"&&(pl.t==="run"||pl.t==="sack"||pl.t==="pass")&&!pl.knee&&!pl.spk&&!fbOb(pl)&&!fbSlide(c,pl,i)&&pl.from+pl.g<100){ const u=FBU("pil",fbKey(c,pl,i)), g=pl.g;
      if(pl.t==="run"&&!pl.snk&&g>=1&&g<=4&&u<0.12)R={sc:1,n:0}; else { const p=pl.t==="run"?(g<=3?0.8:g<=7?0.5:0.12):pl.t==="sack"?0.35:g<=5?0.3:0.08, v=FBU("pin",fbKey(c,pl,i)); if(u<p)R={sc:0,n:pl.t==="run"&&g<=3?(v<0.45?3:2):v<0.4?2:1} } }
    Object.defineProperty(pl,"_pl",{value:R,writable:true,configurable:true,enumerable:false}); return R };
  const fbKey=(c,pl,i)=>c.tm+"|"+c.q+"|"+c.start+"|"+(i==null?(c.plays||[]).indexOf(pl):i);
  /* the move a man makes on the one who misses him, or on nobody in particular: by what he is good at, and the number of the play. The words and the 3D man both ask here */
  const fbMvOf=(c,pl,i,miss,q)=>{ const k=pl.t==="scr"?0:pl.rc==null?1:pl.rc, a=(...n)=>fbRt3(c,1,k)(...n), h=n=>FBU("mv",fbKey(c,pl,i),q||0,n), W=miss?{juke:a("jkm","elu"),spin:a("spn"),hurdle:a("jmp","agl")-0.12,dead:a("jkm","acl")-0.08,brk:a("brk","str")}:{juke:a("jkm","elu"),spin:a("spn")-0.04,dead:a("jkm","acl")-0.08,stiff:a("stf"),truck:a("brk","str")-0.1};
    return Object.keys(W).map(n=>[W[n]+0.42*h(n),n]).sort((x,y)=>y[0]-x[0])[0][1] };
  const fbOne=(c,pl,i)=>pl.t==="pass"&&!pl.hail&&!pl.sl&&pl.g>=7&&FBU("one",fbKey(c,pl,i))<0.05*fbRt3(c,1,pl.rc==null?1:pl.rc)("hnd","spc")&&fbAir(fbKey(c,pl,i),pl.g,fbPlayS(pl),pl.rc==null?1:pl.rc)>=6;
  /* a passer who has got what there is goes down feet first and nobody hits him: two in five of the longer ones */
  const fbSlide=(c,pl,i)=>pl.t==="scr"&&pl.g>=4&&!pl.oob&&pl.from+pl.g<99&&!(pl._mk>=0)&&FBU("qsl",fbKey(c,pl,i))<0.42;
  const incBat=(c,pl)=>{ const O=fbShape(c,pl)[0], y=(O[pl.rc==null?1:pl.rc]||O[1])[1]; return y<0.24?0:y<0.5?1:y<0.76?2:3 };
  const incBy=(c,pl)=>{ if(incKind(c,pl)==="bat")return c.dnm&&c.dnm[incBat(c,pl)]||""; const O=fbShape(c,pl)[0], st=O[pl.rc==null?1:pl.rc]||O[1], k=st[1]<0.5?7:8, n=c.dnm&&c.dnm[k]; return n||"" };   // the man the drawing puts on him (his side of the field)
  // round 121 (Ian: "offenses have a playbook they run and defenses different formations ... different teams ran different
  // plays at different frequencies"): each club's own playbook, from its name: the formations it lines up in and the
  // plays it calls, each at its own frequency (one club lives in shotgun spread and RPOs, another under centre with
  // power and play-action). Named in the play's line; the play's result is the drive's own, nothing changes
  const fbPick=(w,h)=>{ let t=w.reduce((a,b)=>a+b,0), z=h%t, i=0; while(z>=w[i]){ z-=w[i]; i++ } return i };   // (the tables and the books: 52_playbook.js)
  /* the shape a named formation lines up in: yards behind the ball and how far across (0 to 1), by the men's own order in
     OFF (the quarterback, the back, the two outside, the tight end, the slot, the five in front) */
  /* (FB_SHAPE, the formations: 52_playbook.js) */
  function fbShape(c,pl){ if(pl._sh)return pl._sh; if(pl.hail){ const O=fbHailO(pl.rc>1?pl.rc:3); return pl._sh=[O,fbHailD(O,100-pl.from)] } const k=fbForm(c,pl); let O=OFF, D=DEF;
    if(k){ const S=FB_SHAPE[k.sub]; if(S)O=(k.sub==="Empty"&&pl.t==="run"?S.map((p,i)=>i===1?[-5.2,0.435]:p):S).concat(OFF.slice(6));
      const slot=[O[4],O[5]].filter(p=>p[0]>-3).sort((a,b)=>Math.abs(b[1]-0.5)-Math.abs(a[1]-0.5))[0]||O[4], wk=[O[4],O[5]].filter(p=>p[0]>-3&&p!==slot)[0], lean=(O[4][1]+O[5][1]-1)*0.06, d=k.dfn, z=DEF.map(p=>p.slice());
      [4,5,6].forEach(i=>z[i][1]+=lean); fbFrontAt(d,z,lean,slot,wk);
      z[7][1]=O[2][1]+0.012; z[8][1]=O[3][1]-0.012;
      /* a back who gets the sack has crept in before the snap (he lined up on his receiver, 22 yards wide, and was still five yards off at the whistle); the safety on his side takes the receiver */
      if(pl.t==="sack"&&pl.by>6){ const k=pl.by, e=z[k][1]>=0.5?1:-1; if(k<9){ const f=(z[9][1]-z[10][1])*e>0?9:10; z[f]=[8,z[k][1]] } z[k]=[k<9?2.6:4.2,0.5+e*(k<9?0.16:0.12)] }
      D=z }
    if(k&&fbFp(c,pl)===2){ O=[[-9.4,0.455],[-7,0.5],[-0.9,0.35],[-0.9,0.65],[-0.6,0.375],[-0.6,0.625]].concat(OFF.slice(6)); D=D.map((p,i)=>i<8?[1,0.36+i*0.04]:i===8?[1.6,0.69]:i===9?[Math.min(9,97-pl.from),0.44]:[Math.min(8,97-pl.from),0.57]) }
    else if(k&&fbFp(c,pl)||pl.flag==="Roughing the kicker"){ O=[[-13,0.5],[-5,0.52],[-0.6,0.06],[-0.6,0.94],[-0.7,0.35],[-0.7,0.65]].concat(OFF.slice(6)); D=D.map(p=>p.slice()); D[7]=[2,0.075]; D[8]=[2,0.925]; D[9]=[Math.min(40,96-pl.from),0.5]; D[10]=[7,0.56] }
    else if(k&&fbWc(c,pl)){ O=O.slice(); O[0]=[-0.6,O[2][1]<0.5?0.13:0.87]; O[1]=[-5,0.5]; if(Math.abs(O[5][1]-O[0][1])<0.09)O[5]=[-1.4,1-O[0][1]*1.9>0?0.3:0.7] }
    if(fbJet(pl)&&pl.rc<4&&k){ const w=O[pl.rc][1]<0.5?-1:1; O=O.slice(); O[pl.rc]=[-0.8,0.5+w*0.23] }   /* split in tight: it has to be there and back before they are on to it */
    if(fbJet(pl)&&pl.rc===5&&k){ const q=O[0][0]<-3, w=O[5][1]<0.5?-1:1; O=O.slice(); O[5]=[q?-3.4:-3.7,0.5+w*0.1] }   /* the jet sweep: he is beside the tackle, at a run, as it is snapped */
    if(k&&fbPsh(pl,O)&&!fbFp(c,pl)&&!fbWc(c,pl)){ /* 31 December 2026 (Ian: "it said behind the push but there wasn't anyone pushing behind the QB"): the back and two more line up right behind him, close enough to get their hands on him */ O=O.slice(); O[1]=[-3.3,0.5]; O[4]=[-2.9,0.457]; O[5]=[-2.9,0.543] }
    return pl._sh=[O,D] }
  const fbPsh=(pl,O)=>!!pl.snk||!fbShape.old&&pl.t==="run"&&pl.rc===0&&!pl.knee&&!pl.spk&&fbSnk(pl,O);
  const fbBk=c=>c.d&&c.d.pb||null, fbDb=c=>c.d&&c.d.db||null;   // the books the two sides had that day, kept with the drive (mkDrive)
  function fbForm(c,pl){ if(ENGINE_V<34||!c.tm||pl.t==="pen"||pl.t==="kneel")return null; if(pl._cl)return {f:FB_FORM[pl._uc][0],fam:pl._uc,sub:pl._fm,dfn:FBK_D[pl._cl.d].f,dl:FBK_D[pl._cl.d].l}; const B=fbBook(c.tm,fbBk(c)), h=strHash("call|"+c.tm+"|"+c.start+"|"+(c.plays||[]).indexOf(pl))>>>0, fam=pl._uc!=null?pl._uc:fbPick(B.fw,h), f=FB_FORM[fam], sub=pl._fm||f[1][fbPick(B.sub[fam],h>>>5)];
    return {f:f[0],fam,sub,dfn:FB_FRONT[fbPick(fbDBook(c.opp,fbDb(c)).w,h>>>17)]} }
  /* the call: one that could have gone where this one went (52_playbook.js), the same for the words and for the picture */
  function fbCon(c,pl,i){ if(pl._con!==undefined)return pl._con; if(pl._cl)return pl._con={n:pl._cl.o,fl:0}; const k=fbForm(c,pl); if(!k)return pl._con=null; if(i==null)i=(c.plays||[]).indexOf(pl); const B=fbBook(c.tm,fbBk(c)), O=fbShape(c,pl)[0], key=c.tm+"|"+c.q+"|"+c.start+"|"+i, u=((strHash("con|"+key)>>>0)%9973)/9973, j=pl.rc==null?1:pl.rc;
    if(fbJet(pl))return pl._con={n:pl.rc===5?"jet sweep":pl.rc===2?"end-around":"reverse"}; if(pl.t==="run")return pl._con=fbRunPick(B,k.fam,Math.abs(fbLn(c,pl,i)),j===0?(fbSnk(pl,O)?"sneak":"keep"):null,u);
    const thr=pl.t==="pass"||pl.t==="inc"; const A9=thr?(pl.t==="inc"?fbIncAir(c,pl,i):fbAir(key,pl.g,fbPlayS(pl),j)):0, Q=fbConPick(B,k.fam,O,thr?j:0,A9,u);
    /* the flea flicker: handed to the back, who turns and pitches it back to the passer. A deep ball off a run fake, about one in twelve of them */ if(Q&&FB_CON[Q.n].pa&&A9>=16&&pl.togo>3&&O[1][0]<-3&&FBU("ff",key)<0.085)Q.ff=1;
    /* the halfback pass (30 December 2026: nobody but the quarterback ever threw one): handed to the back, who pulls up and throws it himself. One in three hundred and fifty or so, once every five games. hb. The box keeps the yards with the quarterback */ else if(fb95()&&Q&&(j===2||j===3)&&pl.togo>2&&O[1][0]<-3&&A9>=8&&!pl.fks&&!pl.lat&&FBU("hbp",key)<0.011)Q.hb=1; return pl._con=Q }
  /* the Wildcat: the back stands where the passer does and takes the snap himself, the passer out wide. One run in seventy, from the shotgun, in the college game one in fifty; the man, the yards and the end are the play's own */
  /* the fake punt: they line up to kick it away on fourth and two or more, the snap goes straight to the man who guards the punter, and he runs. Only an opponent's fourth down that they did go for (your own is your call, and it was not to kick); the yards and the end are the play's own */
  const fbFp=(c,pl)=>{ if(pl._fp!=null)return pl._fp; if(pl.t!=="run"||pl.down!==4||pl.rc!==1&&pl.rc!=null||pl.knee||pl.snk||pl.togo<2||pl.from<28||pl.from>90||!(pl.fourth||pl.no4)||!fbForm(c,pl)||typeof S!=="undefined"&&S&&c.tm===S.myTeam)return pl._fp=0; return pl._fp=FBU("fkp",fbKey(c,pl))<(pl.from>62?0.22:0.4)?pl.from>62?2:1:0 };   /* 2: from where they would kick it, the fake field goal: the holder takes the snap, gets up and goes */
  const fbWc=(c,pl)=>{ if(pl._wc!=null)return pl._wc; if(fbFp(c,pl))return pl._wc=1; if(pl.t!=="run"||pl.rc!==1&&pl.rc!=null||pl.g<-3||!fbForm(c,pl)||fbForm(c,pl).fam!==0)return pl._wc=0; return pl._wc=FBU("wc",fbKey(c,pl))<(fbcCollege()?0.032:0.022)?1:0 };
  /* a man in motion before the snap, on two plays in five as the league has it or more: the slot, along behind the line from the other side when the passer stands off it, else in from wide. He is where the call lines him up as the ball goes. q: seconds to the snap */
  function fbMotion(c,pl,i,O,q){ if(pl.hail||pl.knee||pl.spk||pl.snk||pl.t==="pen"||q<0.02||fbFp(c,pl))return null; const k=5, p=O[k]; if(fbJet(pl)&&pl.rc===5){ const d=p[1]<0.5?-1:1, m=Math.min(13,Math.max(0,q-0.02)*6.6), e=Math.max(0,1-m/9); return m<=0?null:{k,x:p[0]*(e*0.75+0.25),y:Math.max(1.5,Math.min(FB_W-1.5,p[1]*FB_W+d*m))/FB_W,go:m<13} } if(!p||p[0]<-3||FBU("mo",fbKey(c,pl,i))>=0.42)return null; const far=O[0][0]<-3&&FBU("mo2",fbKey(c,pl,i))<0.6, d=p[1]<0.5?1:-1, L=far?17:5, v=far?5.6:3.4, m=Math.min(L,Math.max(0,q-0.12)*v); if(m<=0)return null;
    const y=p[1]*FB_W+(far?d:-d)*m, a=Math.abs(y/FB_W-0.5); return {k,x:Math.min(p[0],far&&a<0.2?-2.1-0.4*(0.2-a)/0.2:p[0]),y:Math.max(1.5,Math.min(FB_W-1.5,y))/FB_W,go:m<L} }
  const fbSnk=(pl,O)=>pl.togo<=1&&pl.g<=3&&O[0][0]>-2.5, fbIncAir=(c,pl,i)=>pl.hail?Math.min(103-pl.from,64):Math.min(99-pl.from,pl.rc===1?1+((i*7+c.start)%7):4+((i*7+c.start)%14));
  function fbCall(c,pl){ if(pl.knee||pl.spk||pl.hail||pl.snk)return ""; const k=fbForm(c,pl), e=k&&fbCon(c,pl), dn=k&&(k.dl?k.dl.replace(/^(?!Cover)./,x=>x.toLowerCase()).replace(/^(zone|all-out)/,"the $1").replace("load the box","a loaded box"):"the "+k.dfn); return e&&fbFp(c,pl)?fbFp(c,pl)===2?"Field-goal formation, fake field goal, the holder keeps it: ":`Punt formation, fake punt against ${dn}: `:e?`${fbWc(c,pl)?"Wildcat":k.f==="Pistol"?k.sub:k.f+", "+k.sub}, ${fbWc(c,pl)?"direct snap":e.ff?"flea flicker":e.hb?"halfback pass":e.n} against ${dn}: `:"" }
  const Q4=n=>["","first","second","third","fourth"][n]||"the";
  /* whose flag it was (Ian, 23 December 2026: "penalties should be against a specific player, not just a team"): a lineman holds or jumps, the front goes offside, a back grabs or
     interferes; the men who are worse at the job it comes from more often. No draw: the same flag is the same man every time. "Holding on Walker (72), Denver" */
  function foulBy(c,pl){ if(pl._fb!==undefined)return pl._fb; const f=String(pl.flag||""), off=!!pl.own; if(f==="Targeting"&&c.d&&c.d.tg!=null&&c.dri){ const k=c.dri.indexOf(c.d.tg); if(k>=0&&c.dnm[k])return pl._fb={nm:c.dnm[k],no:c.defN[k],k}; const p=(SEA.roster[c.opp]||[])[c.d.tg]; if(p)return pl._fb={nm:surnameIn?surnameIn(p.n,{home:c.hm,away:c.aw}):p.n,no:shirtNo(c.opp,c.d.tg),k:9} }   /* the man it put out of the game (core 61_rules ruTarget) */
    const S9=off?(/Delay|ground/i.test(f)?[0]:/shift|Taunt/.test(f)?[1,2,3,4,5]:/interference/.test(f)?[2,3,4,5]:/formation/.test(f)?[2,3,4,5,9,10]:/block/.test(f)?[2,3,4,6,7,8,9,10]:[6,7,8,9,10]):/kicker/.test(f)?[5]:/passer|use of hands/.test(f)?[0,1,2,3]:/Targeting/.test(f)?[4,5,6,9,10]:/Personal|Unnec|Face|Horse|Unsports/.test(f)?[0,1,2,3,4,5,6,9,10]:/Offside|Encroach|Neutral/.test(f)?[0,1,2,3]:[7,8,9,10], K=/Holding/.test(f)&&off?["anc","lat","pbk"]:off||fbpDead(f)?["awr"]:/Personal|Unnec|Face|passer|hands|Horse|Targeting|Unsports/.test(f)?["awr","tkl"]:["mcv","cov","prs"];
    const N=off?c.onm:c.dnm, M=off?c.offN:c.defN; if(!N||!M)return pl._fb=null; const w=S9.map(k=>N[k]?Math.exp((0.5-fbRt3(c,off?1:0,k)(...K))*4):0), t=w.reduce((a,b)=>a+b,0); if(!(t>0))return pl._fb=null; let u=(strHash("foul|"+c.tm+"|"+((c.d&&c.d.n)||0)+"|"+pl.from+"|"+pl.down+"|"+f)>>>0)%9973/9973*t, i=0; while(i<w.length-1&&(u-=w[i])>0)i++; const k=S9[i]; return pl._fb={nm:N[k],no:M[k],k} }
  /* what the ground makes of a play, as its words come up */
  function fbCr(c,pl,i){ if(typeof crMo!=="function")return; const aS=c.home?0:1, dS=1-aS, g=pl.g||0, kk="p|"+c.q+"|"+c.tm+"|"+c.start+"|"+i, cm=(w,s,x)=>crMo(w,s,kk,x); if(pl.knee||pl.spk)return;
    if(pl.t==="pen")return cm("flag",pl.own?dS:aS); if(pl.no4)return cm("take",dS); if(pl.fourth)return cm("big",aS,1.15); if(pl.t==="sack")return cm("big",dS,pl.down>=3?1.15:1); if(g>=20)return cm("big",aS,g>=35?1.2:1); if(pl.down===3&&!pl.fd)return cm("stop",dS,1.2); if(g>=11||pl.fd&&pl.down===3)return cm("good",aS); if(pl.fd)return cm("nice",aS,0.8); if(g<0)return cm("stop",dS,0.8); if(pl.t==="inc"&&(incKind(c,pl)==="pbu"||incKind(c,pl)==="bat"||pl.hail))return cm("nice",dS); if(pl.t==="inc"&&incKind(c,pl)==="drop")cm("short",aS,1.4) }
  /* one play in a line. Each comes with the plain words it used to be (sayAs): the man in the booth knows those */
  function fbTold(c,pl,qb,y){ const g=pl.g, i=(c.plays||[]).indexOf(pl), key=fbKey(c,pl,i), u=n=>FBU("t",key,n), r=who(c,pl), by=incBy(c,pl), mk=pl._mk>=0;
    if(pl.snk)return g>0?sayAs(`${fbSay(fbOf(FB_SNKW,u("s")),{q:qb})} for ${y}`,`${qb} sneaks it for ${y}`):`${qb} is stopped on the sneak`;
    if(pl.t==="inc"){ const k=incKind(c,pl), m={q:qb,r,o:by}; if(k==="drop")return sayAs(fbSay(fbOf(FB_DROPW,u("d")),m),`Dropped! ${r} can't hold on`); if(k==="bat")return by?sayAs(`${fbSay(fbOf(FB_BATW,u("b")),m)}, intended for ${r}`,`Batted down at the line by ${by}, intended for ${r}`):`Batted down at the line, intended for ${r}`;
      if(k==="pbu")return by?sayAs(fbSay(fbOf(FB_PBUW,u("p")),m),`Broken up by ${by}, intended for ${r}`):`Broken up, intended for ${r}`; const z=fbMk(key); return sayAs(`Incomplete. ${fbSay(fbOf(FB_MISSW[z],u("m")),m)}`,`Incomplete, intended for ${r}`) }
    if(pl.t==="sack"){ const b=pl.by||0, o=c.dnm&&c.dnm[b], A=FB_SACKW[b===0||b===3?"edge":b<4?"in":b<7?"lb":"db"]; return o?sayAs(`${fbSay(fbOf(A,u("k")),{o,q:qb})}: sacked, loss of ${y}`,`${qb} sacked, loss of ${y}`):`${qb} sacked, loss of ${y}` }
    const mv=mk?fbOf(FB_MOVEW[fbMvOf(c,pl,i,1)],u("mv")):"", mvs=mv?`, ${mv} and gains ${y}`:` for ${y}`;
    if(pl.t==="scr")return g>0?sayAs(`${qb} ${fbOf(FB_SCRW,u("sc"))}${mvs}${fbSlide(c,pl,i)?", sliding down in front of the hit":""}`,`${qb} scrambles for ${y}`):`${qb} scrambles, no gain`;
    const yL=fbLn(c,pl,i), con=fbCon(c,pl,i), cn=con&&con.n||"";
    if(pl.t==="pass"){ const j=pl.rc==null?1:pl.rc, O=fbShape(c,pl)[0], T=pl.hail?null:con&&(fbRteOf(con.n,j,O[j][0]<-3,con.fl)||[])[0], air=fbAir(key,g,fbPlayS(pl),j), yac=Math.round(g-air), A=FB_THRW[air>=18?"deep":air>=8?"mid":air>=2?"low":"lat"], was=g>0?`${qb} to ${r}, ${y}`:g<0?`${qb} to ${r}, loss of ${y}`:`${qb} to ${r}, no gain`;
      const how=T?" "+fbOf(FB_RTEW[T]||[""],u("r")):"", one=fbOne(c,pl,i)?", one-handed":""; let e=g>0?(mv?`${mvs}`:yac>=9?`, ${yac} of the ${y} after the catch`:`, ${y}`):g<0?`, dropped for a loss of ${y}`:", and he's brought down for no gain"; if(mv)e=e.replace(/^, /,", who ");
      return sayAs(`${qb} ${fbOf(A,u("v"))} ${r}${how}${one}${e}`,was) }
    const w=()=>fbSay(fbOf(FB_WHERE[Math.abs(yL)],u("w")),{s:yL<0?"left":"right"}); if(pl.rc===0)return g>0?sayAs(`${r} ${fbSay(fbOf(FB_KEEPW,u("kp")),{s:yL<0?"left":"right"})}${mvs}`,`${r} runs for ${y}`):g<0?`${r} keeps it, stopped for a loss of ${y}`:`${r} keeps it, no gain`;
    const tk=typeof ENGINE_V!=="undefined"&&ENGINE_V>=59.5&&c.dnm?c.dnm[fbTkl(c,pl,i)[0]]:"", st=tk&&u("tk")<(g<=2?0.7:0.22)?g<=0?` (${tk})`:`, ${fbOf(["brought down by","tackled by","stopped by"],u("tw"))} ${tk}`:"";
    if(g<0)return sayAs(`${r} ${fbOf(FB_RUNN,u("n"))} for a loss of ${y}${st}`,`${r} stopped for a loss of ${y}`); if(!g)return sayAs(`${r} ${fbOf(FB_RUN0,u("n"))}, no gain${st}`,`${r}, no gain`);
    const B=FB_RUNC[cn]&&(fbJet(pl)&&g>0||u("cn")<0.45&&g>1)?FB_RUNC[cn]:FB_RUNW[g<=2?"lo":g<9?"mid":g<20?"hi":"top"]; return sayAs(`${r} ${fbSay(fbOf(B,u("v")),{w:w()})}${mvs}${st}`,`${r} runs for ${y}`) }
  function playText(c,pl){ const g=pl.g, y=Math.abs(g)+" yard"+(Math.abs(g)===1?"":"s"), qb=c.onm&&(pl._con&&pl._con.hb&&c.onm[1]||c.onm[0])||"the quarterback";
    if(pl.t==="pen"){ const F9=foulBy(c,pl); return `${pl.flag} on ${F9?`${F9.nm}${F9.no!=null?" ("+F9.no+")":""}, `:""}${pl.own?c.tm:c.opp}, ${y}, ${pl.fd?(pl.auto===0?"first down":"automatic first down"):Q4(pl.down)+" down again"}${pl.sh&&pl.own&&pl.sh.g>=4&&!/Taunt/.test(pl.flag)?`, and the ${pl.sh.g} yards don't count`:""}` }
    const TO=pl.stop===2||pl.stop===3?" \u00b7 TIMEOUT, "+(pl.stop===2?c.tm:c.opp)+(z=>z===0?" (their last)":" ("+z+" left)")(pl.to2[(pl.stop===2)===!!c.home?0:1]):pl.stop===4?" \u00b7 Two-minute warning":pl.oob&&pl.end>=pl.sec-pl.live||fbOb(pl)?" \u00b7 out of bounds":"";
    let s=pl.knee?`${qb} takes a knee`:pl.spk?`${qb} spikes it to stop the clock`:pl.hail&&pl.t==="inc"?`HAIL MARY! ${qb} heaves it for the end zone, and it is knocked down`:fbTold(c,pl,qb,y);
    // round 120 (Ian: "are fumbles ever recovered by the team that fumbled?"): the engine's fumbles are the lost ones (a
    // turnover ends the drive). The NFL's other half, the ball coming loose and his own side falling on it, about one
    // run or catch in 80 (≈0.7 a team a game), shown in the play's line by hash: nothing in the play or the box changes
    if((pl.t==="run"||pl.t==="pass")&&!pl.fourth&&!pl.knee&&!pl.no4&&strHash(String(c.tm)+"|"+c.start+"|"+(c.plays||[]).indexOf(pl)+"|fum")%80===0)
      s+=` · FUMBLE! ${pl.t==="run"?who(c,pl):who(c,pl)} loses it, and ${c.onm&&c.onm[2]&&pl.rc!==2?c.onm[2]:"a team-mate"} falls on it`;
    s=fbCall(c,pl)+s; if(pl.fks)s="FAKE SPIKE! "+s; if(pl.lat)s+=", and it goes from hand to hand across the field until they are brought down";
    if(pl.fourth)s=`FOURTH DOWN, MADE! ${s}`; else if(pl.no4&&!pl.knee)s=`FOURTH DOWN, STOPPED! ${s}`; else if(pl.fd)s+=" · FIRST DOWN"; if(fbFree(c,pl,(c.plays||[]).indexOf(pl))&&fbFreeBy(c,pl))s+=pl._fre===2?" · The holding is declined: fourth down":" · A free play: the offside is declined"; return s+TO }
  /* round 111 (Ian: "Slow should be real time"): each snap on real seconds: the men set and the snap (FB_PRE; the 25 to
     40 seconds of a real huddle are the one thing not in real time), the play at real speed (a run about 2.5 s and a
     second for every 7 yards, a pass about 3 s to the throw and a second for every 9 yards after, the incompletion 3.5 s),
     then the whistle. The drive's clip runs the sum on the full match's pace (fullRT). */
  const FB_PRE=3.4, FB_POST=2.6;   /* 22 December 2026 (Ian: "it usually doesn't actually show someone get tackled to the ground"): the film cut to the next snap 0.6 s after the whistle and he was still on his way down; the 0.6 s come off the walk back */
  /* 25 December 2026, from the league's published tracking (docs/REAL-MOVEMENT-DATA.md): the ball leaves his hand 2.8 s after the snap on average (it was 2.1), a back takes 2.8 s to reach the line
     (2.2), a sack about 4.4 (every one was 2.8, as quick as the twenty quickest of a season). A play is as long as its parts: the throw, the flight, the run after it */
  const fbRunL=g=>0.14+Math.min(g,15)/8.4+Math.max(0,g-15)/8.8;
  function fbPlayS(pl){ if(pl.knee)return 1.8; if(pl.spk)return 1.5; if(pl.hail&&pl.t==="inc")return fbHailT(pl.from)+1.15; const g=Math.abs(pl.g||0), h=((strHash("ps|"+pl.from+"|"+pl.down+"|"+pl.togo+"|"+pl.g+"|"+pl.t)>>>0)%1000)/1000; return pl.t==="pen"?(pl.sh?fbPlayS(pl.sh)+1.5:2.4):pl.t==="run"?(pl.rc===0?2.4+g/7:pl.rc>1?(pl.rc===5?2.5:3.4)+0.3*h+g/7.6:pl.g>0.6?2.5+0.6*h+fbRunL(g):2.7+0.5*h+g/7):pl.t==="scr"?4.6+0.4*h+g/7:pl.t==="sack"?3.4+2*h:pl.t==="pass"?(pl.lat?6.6:3.55)+0.9*h+g/11.8:pl.t==="inc"?4.2+0.8*h:3 }
  function fbTimes(c){ let at=0; c.pT=c.plays.map(pl=>{ const a=fbPlayS(pl), w=FB_PRE+a+FB_POST, o={at,w,snap:FB_PRE/w,done:(FB_PRE+a)/w}; at+=w; return o }); c.rtS=Math.max(1,at); c.pTot=at; c.needS=c.pT.reduce((t,q,i,A)=>t+q.w-(FB_PRE-0.7)-(i===A.length-1?0:0.35),0) }
  /* what is worth watching (hlReel): each snap from the set to the whistle; the huddle and the walk back are cut */
  function fbReel(c){ const r=hlReelShare(c); if(c._reel&&c._reel.r===r)return c._reel.W; const n=c.plays.length;
    const B=c.plays.map((pl,i)=>{ const q=c.pT[i]; return {a:q.at+FB_PRE-0.7,b:q.at+q.w-(i===n-1?0:0.35),w:i===n-1?9:(pl.fourth?1:0)+(pl.fd?0.3:0)+Math.min(1,Math.abs(pl.g||0)/20)+(pl.t==="sack"||pl.t==="pen"?0.3:0)+((strHash("beat|"+c.tm+"|"+c.start+"|"+i)>>>0)%100)/160} });
    c._reel={r,W:hlReel(B,0,c.pTot,c.pTot*r,{gap:1.2})}; return c._reel.W }
  /* the score bug every football telecast has (23 December), for the 3D view: the quarter and its clock running, the ball's
     side, the down, the spot and the timeouts. The clock is the page's own (fbClockF); the timeouts are the engine's, which
     counts them from the finish on, and nobody has used one before that */
  function fbStamp(cs,d,x0,x1,pv,sc){ let seen=0;   /* sc: the seconds left the call itself read out: where the stretch before it ends, and the one after it starts */ const T=pv&&pv.toH!=null&&d.q<5?[pv.toH,pv.toA]:[3,3]; const lone=!cs.some(c=>c&&c.kind==="drive"); /* highlights only: a touchdown shown without its drive stood at the time the drive began (Instinct, 24 December) */ cs.forEach(c=>{ if(!c)return; if(c.kind==="drive"||lone&&!c.open&&!c.ko)seen=1; const f=fbFinV()&&d.q<5, hf=l=>l!=null&&l>=1800, nh=f&&pv&&pv.left!=null&&d.left!=null&&hf(pv.left)&&pv.left===1800; if(f&&Array.isArray(d.tp)){ const z=tpLast(d), fin=d.left!=null?Math.max(0,d.left-(d.q<=2?1800:0)):0; if(!c.xp&&!c.ko&&!c.open){ if(c.kind==="punt")c.tk=[Math.min(z?z[6]-z[8]:fin+9,fin+9),9]; else if(z&&c.kind!=="drive")c.tk=[z[6],z[8]] } if(c.kind!=="drive"&&c.tk&&d.toH!=null)c.to3=[d.toH,d.toA] }
    c.bk={f:f?1:0,q:d.q,x0,x1,at:c.kind==="drive"?null:seen?x1:x0,to:nh?[3,3]:T,f0:sc!=null&&x0%1?x0:Math.floor(x0),l0:sc!=null&&x0%1?sc:pv&&pv.left!=null?pv.left:f?3600:null,l1:sc!=null&&x1%1?sc:d.left!=null?d.left:null}; if(!seen&&d.q<5&&c.bk.l0!=null&&c.hd)c.hd="Q"+fbQAt(c.bk,x0,d.q)+" "+fbClkAt(c.bk,x0)+" \u00b7 drive "+(Math.floor(x0)+1) }) }
  /* the page's clock at a point of the drive: the engine's own seconds where it recorded them (the finish), the model of the rest */
  /* 23 December, from a whole game filmed: where the engine's seconds begin, the drive before ran on the model to another time (2:37, then 3:00 again), and
     a quarter's last drive stood at 0:00 with three snaps to play. The model now meets the engine's first figure, and spends the quarter's last drive evenly */
  /* 60.5: every drive carries the seconds left when it ended, so the clock is read off them and the quarter off the clock (a drive runs through the end of the first and the third) */
  const fbLeftAt=(b,w)=>{ const x=Math.min(b.x1,w), l1=b.l1!=null?b.l1:b.l0, u=b.x1>b.f0?(x-b.f0)/(b.x1-b.f0):1; return hlLerp(b.l0,l1,Math.max(0,Math.min(1,u))) };
  const fbQC=(l,qd)=>{ l=Math.max(0,Math.round(l)); const q=Math.max(1,Math.min(qd||4,5-Math.ceil(l/900))), v=Math.max(0,Math.min(900,l-(4-q)*900)); return [q,Math.floor(v/60)+":"+String(v%60).padStart(2,"0")] };
  /* and in the last possessions of a half every snap has its own second. u: how far through play i the picture is */
  const tpClk=(c,i,u)=>{ const pl=c.plays[i], T=c.pT[i], tt=u*T.w, sn=T.snap*T.w, dn=T.done*T.w, p0=i?c.plays[i-1]:null, E=pl.sec-pl.live;
    if(tt<sn)return p0&&!p0.stop?Math.max(pl.sec,Math.min(p0.sec-p0.live-FB_POST,pl.sec+sn-tt)):pl.sec; if(tt<dn)return pl.sec-pl.live*(tt-sn)/Math.max(0.1,dn-sn); return pl.end>=E?E:pl.stop&&tt>dn+1.1?pl.end:Math.max(pl.end,E-(tt-dn)) };
  function fbNow(c,o){ const b=c.bk, h=c.q<=2?1800:0; if(c.tp&&o.i!=null&&o.u!=null)return fbQC(h+tpClk(c,o.i,o.u),c.q); if(c.tk)return fbQC(h+Math.max(0,c.tk[0]-c.tk[1]*Math.max(0,Math.min(1,((c._t||0)-0.2)/0.6))),c.q);
    if(o.i!=null&&c.plays){ const a=fbLeftAt(b,hlLerp(b.x0,b.x1,fbGone(c,o.i))), z=fbLeftAt(b,hlLerp(b.x0,b.x1,fbGone(c,o.i+1))); return fbQC(Math.max(Math.min(a,z),a-(o.el||0)),c.q) } return fbQC(fbLeftAt(b,b.at==null?b.x1:b.at),c.q) }
  const fbToNow=(c,o)=>{ if(c.to3)return c.to3; if(!c.tp||o.i==null)return c.bk?c.bk.to:[3,3]; const p=c.plays[o.i], T=c.pT[o.i]; return (o.u||0)*T.w>T.done*T.w+1.1?p.to2:p.to };
  /* the quarter that clock belongs to: a kick in the last seconds of one is not in the next */
  const fbQAt=(b,w,q)=>b&&b.f?fbQC(fbLeftAt(b,w),b.q)[0]:q;
  const fbClkAt=(b,w)=>{ if(b.f)return fbQC(fbLeftAt(b,w),b.q)[1]; const x=Math.min(b.x1,w), T=DRIVES_PER_TEAM*2, D=Math.floor(b.x0), S=z=>{ const q=z.split(":"); return q[0]*60+ +q[1] };
    const l0=b.l0==null&&b.l1!=null?Math.max(b.l1,S(fbClockF(b.q,D,T))+(4-b.q)*900):b.l0;
    if(l0!=null&&b.l1!=null&&typeof fbClockOf==="function"){ const n=b.f0, u=b.x1>n?(x-n)/(b.x1-n):1; return fbClockOf(b.q,hlLerp(l0,b.l1,Math.max(0,Math.min(1,u)))) }
    if(Math.floor(D/(T/4))!==Math.floor((D+1)/(T/4))){ const v=Math.max(5,Math.round(S(fbClockF(b.q,D,T))*(1-Math.min(1,x-D)))); return Math.floor(v/60)+":"+String(v%60).padStart(2,"0") }
    return fbClockF(b.q,x,T) };
  /* what each play of a drive takes off the clock (Ian, 27 December 2026: "Is the clock accounting for whether it was an incomplete pass"; it was not, a drive's seconds were shared out evenly). A play costs the seconds it is live. After a run, a catch
     or a sack the clock goes on through the huddle; an incompletion, a flag and the end of a drive stop it. What the drive took in all is the engine's and stays as it was. Gives the share of it gone when play i begins */
  const fbDead=pl=>!pl||pl.t==="inc"||pl.t==="pen";
  const fbGone=(c,i)=>{ const n=c.plays.length; if(fbGone.old)return i/n; if(!c._cw){ const b=c.bk, S=z=>{ const q=String(z).split(":"); return q[0]*60+ +q[1]||0 }, tot=b&&b.f?Math.max(0,fbLeftAt(b,b.x0)-fbLeftAt(b,b.x1)):b&&!c.ot&&c.q<5&&typeof fbClockF==="function"&&ENGINE_V>=7?Math.max(0,S(fbClkAt(b,b.x0))-S(fbClkAt(b,b.x1))):0;
      const lv=c.plays.map((pl,k)=>pl.t==="pen"&&fbpDead(pl.flag)?0:c.pT?Math.max(2,(c.pT[k].done-c.pT[k].snap)*c.pT[k].w):5.5), run=c.plays.map((pl,k)=>k<n-1&&!fbDead(pl)?1:0), L=lv.reduce((a,v)=>a+v,0), R=run.reduce((a,v)=>a+v,0);
      const h9=R?Math.max(0,(tot-L)/R):0, h=Math.min(h9,38), w=lv.map((v,k)=>v+run[k]*h), ex=Math.max(0,tot-w.reduce((a,v)=>a+v,0))*(tot>L?1:0), W=w.reduce((a,v)=>a+v,0)+ex||1; /* the play clock is 40 seconds, so no huddle takes more (1 January 2027: one in six took over 50, once 110 and more). What the engine's drive took beyond that goes by while the ball changes hands, before the first snap: an extra point or a punt comes straight after the last play. After a call in the middle of a drive, half before and half after */ let a=b&&b.x0%1?ex/2:ex; c._cw=[a/W]; w.forEach(v=>{ a+=v; c._cw.push(a/W) }) } return c._cw[Math.min(n,i)] };
  function fbTop(c,text,o){ if(typeof M3==="undefined"||!M3.rec||hlBug.old)return text; const b=c.bk, ok=b&&!c.ot&&c.q<5&&typeof fbClockF==="function"&&ENGINE_V>=7, at=w=>fbClkAt(b,w), S=z=>{ const q=z.split(":"); return q[0]*60+ +q[1] };
    /* while the ball is live the clock runs a second a second; what the huddle takes goes by at the cut to the next snap */
    const N=ok&&b.f?fbNow(c,o):null; let clk=N?N[1]:ok?at(b.at==null?b.x1:b.at):""; if(!N&&ok&&o.i!=null){ const a=S(at(hlLerp(b.x0,b.x1,c.plays?fbGone(c,o.i):o.i/o.n))), z=S(at(hlLerp(b.x0,b.x1,c.plays?fbGone(c,o.i+1):(o.i+1)/o.n))), v=Math.max(Math.min(a,z),Math.round(a-o.el)); clk=Math.floor(v/60)+":"+String(v%60).padStart(2,"0") }
    /* the page's own header reads the same clock as the score bug (a tester, round 174: 15:00 above, 14:54 in the picture) */
    /* (written when the bug is drawn, hlBug: the picture runs a moment behind) */
    m3Hint({fb:{q:c.ot?"OT":"Q"+(N?N[0]:c.q),clk,pos:o.pos==null?null:o.pos,dn:o.dn||"",at:o.at||null,to:N?fbToNow(c,o):b?b.to:[3,3],dr:c.ck?c.ck.n:null}}); return o.t||null }
  const fbSpot=(c,los)=>{ const y=Math.round(los); return y===50?["","50"]:y<50?[c.tm,y]:[c.opp,100-y] };
  const FBCHN=[0.14,0.2];   /* how often a play that ends right at the line is measured: about once a game */
  /* a flag in the middle of a play doesn't stop it (Ian, 31 December 2026: "The play should play out and then only after the fact should the penalty be announced"): what happened under it. Nobody's numbers: an official's yards are the record's, and this is only the picture. Flags that come before the snap still stop it there */
  function fbShadow(B,pl,k){ if(pl.t!=="pen"||pl.pre||fbpDead(pl.flag)||pl.flag==="Roughing the kicker"||driveFrame.oldPn)return null; const r=mulberry32(strHash("shp|"+B.tm+"|"+B.start+"|"+pl.from+"|"+k+"|"+pl.flag+"|"+pl.down+"|"+pl.g)>>>0), f=pl.flag||"", room=96-pl.from, sh={down:pl.down,togo:pl.togo,from:pl.from,fd:false};
    const go=(t,g)=>{ g=Math.round(Math.min(g,room)); sh.t=g<=0&&t==="pass"?"inc":t; sh.g=sh.t==="inc"?0:g };
    if(pl.own){ if(/ground/i.test(f))go("inc",0); else if(/Taunt/.test(f))go("run",1+r()*2); else if(/interference|Ineligible|formation|shift/.test(f))go("pass",5+r()*15); else go(r()<0.6?"run":"pass",5+r()*11) }
    else if(/interference|Roughing the passer|contact/.test(f))go("inc",0); else if(/holding|hands/i.test(f))go(r()<0.7?"inc":"run",1+r()*2); else go("run",r()*3);
    sideOf(r,sh,B); return sh }
  const fbShU=(c,i)=>{ const T=c.pT[i]; return T.snap+fbPlayS(c.plays[i].sh)/T.w };
  function driveFrame(x,W,H,c,t){ const tt=t;
    if(!c.plays.length)return;
    if(c.pT&&hlReelOn()){ const z=hlReelAt(fbReel(c),t); t=Math.min(1,z[0]/c.pTot); hlReelCut("f|"+c.tm+"|"+c.q+"|"+c.start+"|"+c.plays.length,z[1],z[1]>0) }
    let n=c.plays.length, f=Math.min(0.9999,t)*n, i=Math.floor(f), u=f-i;
    if(c.pT){ const T=Math.min(0.9999,t)*c.pTot; i=c.pT.findIndex(q=>T<q.at+q.w); if(i<0)i=n-1; u=Math.max(0,Math.min(1,(T-c.pT[i].at)/c.pT[i].w)); f=i+u }
    /* a quarter ends in the middle of a drive: the next play is at the other end of the field, and the picture goes there at a cut, as on television */
    { const v=i?fbTurn(c,i-1):0; if(fbTurn(c,i)!==v&&i&&typeof M3!=="undefined"&&M3.rec)m3Hint({cutk:"ends|"+c.start+"|"+i}) } endZones(x,W,H,c);
    // round 113: the header's clock runs play by play (fbClockF), from where the drive started to where the next one starts
    if(c.ck&&c._ckI!==i&&typeof fbClockF==="function"&&ENGINE_V>=7){ c._ckI=i; const x=c.ck.x0+(c.ck.s||(c.ck.x0%1?0.3:1))*fbGone(c,i), N=c.bk&&c.bk.f?fbNow(c,{i,u:c.pT?c.pT[i].snap:0}):null, k=N?"Q"+N[0]+" "+N[1]+" \u00b7 drive "+c.ck.n:"Q"+c.ck.q+" "+(c.bk&&typeof M3!=="undefined"&&M3.rec?fbClkAt(c.bk,x):fbClockF(c.ck.q,c.ck.x0%1?Math.min(c.ck.n,x):x,DRIVES_PER_TEAM*2))+" \u00b7 drive "+c.ck.n; if(N)c._qn=N[0]; c.hd=k;
      try{ if(typeof live!=="undefined"&&live&&!live.done){ const e=document.querySelector(".wlabel"); if(e)headLive(e,k) } }catch(e){} }
    if(c.pT&&typeof M3!=="undefined"&&M3.rec&&fbStand(x,W,H,c,i,u))return;
    if(c.pT&&c.plays[i].sh&&!driveFrame.inS){ const p0=c.plays[i], T=c.pT[i], d0=T.done, uS=fbShU(c,i), uE=uS+0.8/T.w; if(u<uE){ c.plays[i]=p0.sh; T.done=uS; driveFrame.inS=1; try{ driveFrame(x,W,H,c,tt) }finally{ c.plays[i]=p0; T.done=d0; driveFrame.inS=0 }
        /* the yellow flag comes in from the side about half way through it, and lies there */
        const a=(u-T.snap)*T.w, k=Math.max(0,Math.min(1,(a-fbPlayS(p0.sh)*(/olding|block|Chop|Tripp/i.test(p0.flag)?0.4:0.62))/0.7)); if(k>0){ if(M3.rec)m3Hint({flag:[1.5,k<1?Math.max(0,Math.sin(k*Math.PI)*2.6+1.4*(1-k)):0,hlLerp(0.2,0.42,k)]}); else { const [fx,fy]=P(W,H,c,p0.from+1.5,hlLerp(0.15,0.42,k)), sz=Math.max(5,W/90); x.save(); x.fillStyle="#F2D24B"; x.fillRect(fx-sz/2,fy-sz/2-Math.sin(k*Math.PI)*H*0.08,sz,sz); x.restore() } } return } }
    const pl=c.plays[i], [OF,DE]=fbShape(c,pl), r=Math.max(4.5,W/100), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0];
    const snap=c.pT?c.pT[i].snap:0.18, done=c.pT?c.pT[i].done:0.84, s=Math.max(0,Math.min(1,(u-snap)/(done-snap))), e=hlEase(s), los=pl.from, gain=pl.g, tgt=los+gain, j=pl.rc==null?1:pl.rc, th=0.4, th0=th;
    { if(typeof m3Hint==="function"&&M3.rec)m3Hint({togo:los+pl.togo<100?pl.togo:100-los,d3:!c.home&&pl.down===3&&u<snap?1:0,d3k:c.start+"|"+i}); const a=P(W,H,c,los,0.02), b=P(W,H,c,los,0.98), g1=P(W,H,c,Math.min(100,los+pl.togo),0.02), g2=P(W,H,c,Math.min(100,los+pl.togo),0.98); x.save(); x.lineWidth=typeof M3!=="undefined"&&M3.rec?W/560:Math.max(2,W/260);
      x.strokeStyle="rgba(80,150,255,.85)"; x.beginPath(); x.moveTo(a[0],a[1]); x.lineTo(b[0],b[1]); x.stroke(); if(los+pl.togo<100){ x.strokeStyle="rgba(242,210,75,.9)"; x.beginPath(); x.moveTo(g1[0],g1[1]); x.lineTo(g2[0],g2[1]); x.stroke() } x.restore(); if(typeof M3!=="undefined"&&M3.rec&&pl.t!=="kick"&&pl.down&&strHash("tv|"+c.tm+"|"+c.start+"|"+i)%9!==0)fbGrass(x,W,H,c,pl,los,ink) }
    if(pl.t==="pen"){   // the snap, a whistle, a yellow flag at the line; the ball moves on and the chains with it
      const m=(pl.pre?0.22:1)*Math.min(1,s*3)*(1-Math.max(0,(s-0.5)*2)), bxp=los+(u>=done?gain:0);
      let dP=DE.map((p,k)=>[bxp+p[0]+m*(k<4?-0.6:0.8),p[1]]), oP=OF.map((p,k)=>[bxp+p[0]+m*(k>=6?0.6:k>=2?1.5:0),p[1]]);
      /* the 3D view (24 December 2026: both lines stood blocking one another with the ball on the ground, and then came the flag). A false start or a man offside: everybody is set, the guilty man goes, the whistle, and
         they come up out of their stances. Any other flag: the ball is snapped, the quarterback drops, the receivers are off the line and covered, and it comes in while they play */
      const F3=fbMv()&&!!c.pT, w3p=F3?c.pT[i].w:0, a3=F3?(u-snap)*w3p:0, A3p=F3?(done-snap)*w3p:0, dead3=fbpDead(pl.flag), who3=F3&&dead3?foulBy(c,pl):null, up3=(o,k)=>who3&&o===(pl.own?1:0)&&k===who3.k?0:0.5+((strHash("up|"+c.start+"|"+i+"|"+o+"|"+k)>>>0)%100)/110;
      const rk9=F3&&pl.flag==="Roughing the kicker"; let bx3=los, by3=0.5, own3p=0, lf3=0; if(F3){ const ez=v=>hlEase(Math.max(0,Math.min(1,v))), go=gain*ez((a3-A3p-0.1)/Math.max(0.6,(1-done)*w3p-0.2)); bx3=los+go;
        if(dead3){ const hop=(o,k)=>up3(o,k)===0?(o?-0.8:-1.7)*ez(a3/0.3)*(1-0.75*ez((a3-0.9)/0.9)):0, st=k=>0.5*ez((a3-1-k*0.05)/1.2); dP=DE.map((p,k)=>[los+go+p[0]+hop(0,k)+(k<4?st(k):0),p[1]]); oP=OF.map((p,k)=>[los+go+p[0]+hop(1,k)-(k>=6?st(k-6):0),p[1]]) }
        else { const ra=Math.max(0,Math.min(a3,2)), rn=v=>v<0.7?v*v/1.4:v-0.35, off3=Math.max(0,a3-2), run=k=>7*rn(Math.max(0,ra-0.06*(k%3)))+1.6*(1-Math.exp(-off3*1.6)), bk=1-ez((a3-A3p)/1.1);
          oP=OF.map((p,k)=>k===0?[los+go+hlLerp(p[0],Math.min(p[0],-6.6),ez(ra/1.5)),p[1]]:k===1?[los+go+hlLerp(p[0],-4.4,ez(ra/1.3)),hlLerp(p[1],0.5+(p[1]<0.5?-0.05:0.05),ez(ra/1.3))]:k>=6?[los+go+p[0]-1.1*ez(ra/0.9),p[1]]:[los+go+p[0]+run(k)*bk,p[1]]);
          dP=DE.map((p,k)=>k<4?[los+go+p[0]-0.75*ez((ra-0.1)/0.9),p[1]]:k<7?[los+go+p[0]+2.6*ez(ra/1.6)*bk,p[1]]:[los+go+p[0]+run(k)*0.8*bk,p[1]]); if(rk9){ /* the kick is away, and a man off the edge runs into the kicker (30 December 2026) */ const w=ez(a3/1.5), q=Math.max(0,Math.min(1,(a3-1.25)/3)); dP[3]=[hlLerp(dP[3][0],los-12.6,w),hlLerp(dP[3][1],0.51,w)]; if(a3>0&&a3<0.5){ bx3=hlLerp(los,los-13,a3/0.5); lf3=(0.3+0.9*Math.sin(Math.PI*a3/1)) } else if(a3>=0.5&&a3<1.25){ own3p=1; bx3=oP[0][0]; by3=oP[0][1] } else if(a3>=1.25){ bx3=los-12+48*q; by3=0.5+0.06*q; lf3=0.4+58*q*(1-q) } }
            else if(a3>0.12&&a3<A3p){ own3p=1; bx3=oP[0][0]; by3=oP[0][1] } } }
      const Sd=!!pl.sh, Q0=Sd?driveFrame.st:null; if(Q0&&Q0.c===c&&Q0.rk===hlRk()&&Q0.off&&Q0.off.length===oP.length){ oP=Q0.off.map(q=>q.slice()); dP=Q0.def.map(q=>q.slice()); own3p=0; bx3=los+gain }
      // round 108: a flag's men walk to their places too (the cap below), and leave the next play where they stood
      if(typeof ENGINE_V==="undefined"||ENGINE_V>=22){ const Q=driveFrame.st, dt=Q&&Q.c===c&&Q.rk===hlRk()&&t>=Q.t?(c.pT?(t-Q.t)*c.pTot*FB_VRUN/FB_VMAX:(t-Q.t)*n):-1;
        if(dt>=0&&dt<0.25){ const lim=FB_VMAX*dt, cap=(o,q)=>{ const dx=q[0]-o[0], dy=(q[1]-o[1])*53.3, mm=Math.hypot(dx,dy); return mm>lim&&mm>0?[o[0]+dx*lim/mm,o[1]+dy*lim/mm/53.3]:q }; dP.forEach((q,k)=>dP[k]=cap(Q.def[k],q)); oP.forEach((q,k)=>oP[k]=cap(Q.off[k],q)) } if(fbFlat2()){ fbIn(dP); fbIn(oP) }
        driveFrame.st={rk:hlRk(),c,t,off:oP.map(q=>q.slice()),def:dP.map(q=>q.slice())}; driveFrame.pos={off:oP,def:dP,nCl:0,lagM:0,n} }
      dP.forEach((p,k)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",c.defN?{num:c.defN[k]}:null); if(rk9&&k===3&&a3>0){ if(a3>1.3)m3Ev("dive","rkh|"+c._m3k+"|"+i) } else if(F3)pose3(c,0,k,a3<(dead3?up3(0,k):0),!dead3&&a3<2.05) });
      oP.forEach((p,k)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)",rk9&&k===0?"P":"",rk9&&k===0?{num:stNums(c.tm).h}:c.offN?{num:c.offN[k]}:null); if(rk9&&k===0&&a3>1.5)m3Ev("fall","rkf|"+c._m3k+"|"+i); if(F3){ if(!(rk9&&k===0))pose3(c,1,k,a3<(dead3?up3(1,k):0),!dead3&&a3<2.05); if(k===0&&own3p){ m3Own(); if(!rk9&&!fbPass3b.bent)m3Part("q") /* he backs up with his eyes on the field: he turned his back on it and stood so till the flag (31 December 2026) */ } } });
      if(F3&&own3p){ bx3=oP[0][0]; by3=oP[0][1] }
      const [qx,qy]=F3?P(W,H,c,bx3,by3):P(W,H,c,bxp,0.5); hlBall(x,qx,qy,r*0.55,lf3?lf3*Math.abs(P(W,H,c,los+10,0.5)[0]-P(W,H,c,los,0.5)[0])/9.144:0,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406"});
      if(u>=snap+0.08&&!(Sd&&M3.rec)){ const k=Sd?1:Math.min(1,(u-snap-0.08)/0.25), [fx,fy]=P(W,H,c,los+1.5,hlLerp(0.15,0.42,k)); x.save(); x.fillStyle="#F2D24B"; x.strokeStyle="rgba(0,0,0,.5)"; x.lineWidth=1;
        const sz=Math.max(5,W/90); x.translate(fx,fy-Math.sin(k*Math.PI)*H*0.08); x.rotate(k*6); x.fillRect(-sz/2,-sz/2,sz,sz); x.strokeRect(-sz/2,-sz/2,sz,sz); x.restore() }
      /* the 3D view: the flag comes in, the whistle, and the referee turns to the stand and makes the call; the game's clock waits for him */
      let ann=0; if(typeof M3!=="undefined"&&M3.rec){ const pw=done-snap, k=Math.min(1,(u-snap-pw*0.25)/(pw*0.45)), up=Sd?u<done:u>=snap+pw*0.25&&u<done, st=(Sd||u>=snap+pw*0.78)&&u<done?m3Stop("flag|"+i,5600):-1; ann=st>=0;
        const kd=/Too many/.test(pl.flag)?"men":/ground/i.test(pl.flag)?"ground":/shift/.test(pl.flag)?"shift":/Tripp/.test(pl.flag)?"trip":/Chop/.test(pl.flag)?"chop":/Taunt|Unsports/.test(pl.flag)?"unsp":/Horse/.test(pl.flag)?"collar":/Targeting/.test(pl.flag)?"target":/Personal|ough/.test(pl.flag)?"pf":/interference/.test(pl.flag)?"pi":/contact/.test(pl.flag)?"contact":/Delay/.test(pl.flag)?"delay":/Face|hands/.test(pl.flag)?"mask":/Ineligible/.test(pl.flag)?"cap":/False|formation/.test(pl.flag)?"fstart":/Offside|Encroach|Neutral/.test(pl.flag)?"offside":"hold", yd=Math.abs(gain);
        m3Hint({los:1,kn:1,dir:fbLh(c)?-1:1,pre:c.pT&&u<snap,tv:strHash("tv|"+c.tm+"|"+c.start+"|"+i)%9!==0,wk:c.pT&&u<snap?[u*c.pT[i].w,(snap-u)*c.pT[i].w,i,c.home?0:1]:null,flag:up&&Sd?[1.5,0,0.42]:up?[1.5,Math.max(0,Math.sin(Math.max(0,k)*Math.PI)*2.6+1.4*(1-k)),hlLerp(0.2,0.42,Math.max(0,k))]:null});
        if(ann&&st>3.1&&typeof m3Rx==="function"&&m3RxPick("fl|"+c.tm+"|"+c.start+"|"+i,5)<2)m3Rx(!!pl.own===!!c.home?0:1,m3RxPick("fm|"+c.tm+"|"+c.start+"|"+i,2)?"rail":"whyo",st-3.1,"Wants another look at that"); else if(ann)m3Hint({cut:"ref",sig:{k:kd,t:st,t0:0.35,t1:2.7,d2:(fbLh(c)?1:-1)*(pl.own?-1:1),id:c._m3k+"|"+i,who:(F9=>F9&&{tm:pl.own?c.tm:c.opp,nm:F9.nm,no:F9.no})(foulBy(c,pl)),a:(F9=>pl.flag+(F9?": "+(F9.no!=null?F9.no+" ":"")+F9.nm:""))(foulBy(c,pl)),b:(pl.own?c.tm:c.opp)+", "+yd+" yard"+(yd===1?"":"s")+(pl.fd?(pl.auto===0?", first down":", automatic first down"):", still "+Q4(pl.down)+" down"),ink:"#F2D24B"}}) }
      const ord=["","1st","2nd","3rd","4th"][pl.down], spotTxt=los<50?"own "+Math.round(los):los===50?"midfield":"their "+Math.round(100-los), togo=los+pl.togo>=100?"goal":pl.togo;
      hlCaption(x,W,H,fbTop(c,`${c.ot?"OT":"Q"+(c._qn||c.q)} \u00b7 ${c.tm} \u00b7 ${ord} & ${togo} at ${spotTxt}`,{i,n,u,el:c.pT?Math.max(0,u-(i&&fbDead(c.plays[i-1])||!i?snap:0))*c.pT[i].w:0,pos:c.home?0:1,dn:ord+" & "+togo,at:fbSpot(c,los)}),u>=done?(fbCr(c,pl,i),playText(c,pl)):ann||(c._m3s&&c._m3s["flag|"+i])?null:u>=snap+0.08?"FLAG ON THE PLAY":null,null); fbFeed(c,i,u>=done); return }
    /* taking a knee, and the spike (60.5): up under the centre, the snap, and it is over in a second and a half. Nobody rushes and nobody runs a route; the line comes up out of its stance and leans */
    if(pl.knee||pl.spk){ const w=c.pT?c.pT[i].w:4, a=(u-snap)*w, ez=v=>hlEase(Math.max(0,Math.min(1,v))), sn=ez(a/0.25), up=(o,k)=>0.55+((strHash("kn|"+c.start+"|"+i+"|"+o+"|"+k)>>>0)%100)/160, on=OF[0];
      const dP=DE.map((p,k)=>[los+p[0]-(k<4?0.35*ez(a/0.5):0.5*ez((a-0.4)/1.2)),p[1]]), oP=OF.map((p,k)=>k===0?[los+hlLerp(p[0],pl.knee?-2.7:-3.1,ez((a-0.05)/0.7)),p[1]]:[los+p[0]+(k>=6?0.25*ez(a/0.5):0),p[1]]);
      const Q=driveFrame.st, dt=Q&&Q.c===c&&Q.rk===hlRk()&&t>=Q.t&&c.pT?(t-Q.t)*c.pTot*FB_VRUN/FB_VMAX:-1; if(dt>=0&&dt<0.25){ const lim=FB_VMAX*dt, cap=(o,q)=>{ const dx=q[0]-o[0], dy=(q[1]-o[1])*53.3, m=Math.hypot(dx,dy); return m>lim&&m>0?[o[0]+dx*lim/m,o[1]+dy*lim/m/53.3]:q }; dP.forEach((q,k)=>dP[k]=cap(Q.def[k],q)); oP.forEach((q,k)=>oP[k]=cap(Q.off[k],q)) } if(fbFlat2()){ fbIn(dP); fbIn(oP) }
      driveFrame.st={rk:hlRk(),c,t,off:oP.map(q=>q.slice()),def:dP.map(q=>q.slice())}; driveFrame.pos={off:oP,def:dP,nCl:0,lagM:0,n};
      const q=oP[0], own=a>0.12&&(pl.knee||a<0.95), rel=pl.spk?Math.max(0,Math.min(1,(a-0.95)/0.22)):0, mz=()=>{ const A=P(W,H,c,los,0.5), B=P(W,H,c,los+10,0.5); return Math.hypot(B[0]-A[0],B[1]-A[1])/9.144/W }; let bx=los, by=0.5, z=0;
      if(a>0){ bx=own?q[0]:los; if(pl.spk&&a>=0.95){ const s2=Math.max(0,Math.min(1,(a-1.17)/0.7)); bx=q[0]+0.9*rel+1.5*s2; z=(rel<1?1.9*(1-rel):0.9*Math.sin(Math.PI*s2)*(1-s2*0.3))*mz() } }
      dP.forEach((p,k)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)","",c.defN?{num:c.defN[k]}:null); if(M3.rec)pose3(c,0,k,a<up(0,k),false) });
      oP.forEach((p,k)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)","",Object.assign(c.offN?{num:c.offN[k]}:{},k===0&&W>=420&&c.onm?{sub:c.onm[0]}:{})); if(M3.rec){ if(k===0&&pl.knee&&a>0.55&&u<done+0.12)m3Pose("kneel",Math.min(1,(a-0.55)/0.45)); else pose3(c,1,k,a<(k===0?0.05:up(1,k)),false); if(k===0&&own)m3Own() } });
      const [qx,qy]=P(W,H,c,bx,by); hlBall(x,qx,qy,r*0.55,z*W,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406"}); m3Hint({los:1,kn:1,dir:fbLh(c)?-1:1,pre:u<snap,wk:c.pT&&u<snap?[u*w,(snap-u)*w,i,c.home?0:1]:null}); if(pl.spk&&u>=done&&c.pT&&M3.rec)m3Hint({sig:{k:"inc",t:(u-done)*w,t0:0.25,t1:1.3,d:fbLh(c)?1:-1,id:c._m3k+"s"+i}});
      const ord=["","1st","2nd","3rd","4th"][pl.down], sp=los<50?"own "+Math.round(los):los===50?"midfield":"their "+Math.round(100-los), tg=los+pl.togo>=100?"goal":pl.togo; hlCaption(x,W,H,fbTop(c,`Q${c._qn||c.q} \u00b7 ${c.tm} \u00b7 ${ord} & ${tg} at ${sp}`,{i,n,u,pos:c.home?0:1,dn:ord+" & "+tg,at:fbSpot(c,los)}),u>=done?playText(c,pl):null,null); fbFeed(c,i,u>=done); c._shownI=u>=done?i+1:i; return }
    const thr=pl.t==="pass"||pl.t==="inc", k0=thr?(OF[j]||OF[1])[1]<0.5?7:8:-1; if(fbMv()&&c.pT&&(thr||pl.t==="scr"||pl.t==="sack")&&!pl._r3){ const ik=pl.t==="inc"?incKind(c,pl):null;
      pl._r3=fbPlan3(c,pl,i,OF,DE,ik); if(fbOne(c,pl,i))pl._r3.one=1 }
    const R3=fbMv()&&c.pT&&pl._r3||null, ts=R3?s*R3.A+(u>done?(u-done)*c.pT[i].w:0):0, sC=R3&&thr?R3.tC/R3.A:0.78, sT=R3&&thr?R3.tT/R3.A:th0;
    const k3=R3&&thr?R3.hk:k0, st=OF[j]||OF[1], lane=0.5+fbLn(c,pl,i)*0.09, q0=fbWc(c,pl)?fbFp(c,pl)===2?-7:-5:OF[0][0], tm=ts>(R3?R3.A:1e9)?R3.A+(1-Math.exp(-(ts-R3.A)*2.2))/2.2:ts, tb=R3&&R3.how==="catch"?tm:ts;
    const w3=fbMv()&&c.pT&&u>=snap&&(thr?R3:pl.t==="run"||(pl.t==="scr"||pl.t==="sack")&&R3), A3=fbPlayS(pl), t3=s*A3+(u>done?(u-done)*c.pT[i].w:0);
    if(w3&&!pl._l3){ const key=c.tm+"|"+c.q+"|"+c.start+"|"+i, td=los+gain>=100, qa=R3?t=>{ const p=R3.offAt(0,t); return [p[0],fbTrue(p[1]/FB_W)] }:null, z={key,O:OF,D:DE,A:A3,g:gain,j,mk:pl._mk>=0?pl._mk:null};
      if(pl.t==="run"){ const R=pl._run=fbRun3({A:A3,g:gain,st,lane,q0,keep:j===0||!!fbWc(c,pl),snk:j===0&&fbSnk(pl,OF),td,oob:fbObOk(c,pl),con:(fbCon(c,pl,i)||{}).n}); Object.assign(z,{run:1,full:1,car:R.at,yL:R.yL,keep:R.tH,tk:td?-1:fbTk(key,gain,R.yL),pull:(FB_RUN[(fbCon(c,pl,i)||{}).n]||{}).pull,push:fbPsh(pl,OF)?1:0,jet:fbJet(pl)?1:0}) }
      else if(pl.t==="scr"){ const R=pl._run=fbScr3({A:A3,g:gain,lane,q:qa,td}); Object.assign(z,{q:R.at,tT:R.tS,ball:R.at}); if(!td)pl._sk=fbScrD(R3,R,A3,pl._mk>=0?pl._mk:-1) }
      else if(pl.t==="sack"){ const g0=Math.min(-1,gain), sy=((strHash("sk|"+key)>>>0)%100/100-0.5)*3, at=t=>{ const p=qa(Math.min(t,A3)), w=hlEase(Math.max(0,Math.min(1,(t-1.1)/Math.max(0.4,A3-1.1)))), x=t>A3?0.5*(1-Math.exp(-(t-A3)*5)):0; return [p[0]+(g0-p[0])*w-x,p[1]+(sy-p[1])*w] }; pl._run={at}; Object.assign(z,{q:at,by:pl.by||0}) }
      else Object.assign(z,{q:qa,tT:R3.tT,ev:R3.ev,bat:R3.how==="bat"?incBat(c,pl):-1,ball:t=>{ const b=R3.ballAt(Math.min(t,R3.A)); return [b[0],fbTrue(b[1]/FB_W)] }});
      pl._l3=fbLine3(c,z); if(z.bat>=0){ /* where his hand is as it comes by: thrown at 20 yards a second, and never nearer than a yard and a half to the passer */ const id="d"+z.bat, T0=R3.tT, q=R3.offAt(0,T0), at=t=>{ const p=pl._l3.at(id,t); return [p[0]-0.25,p[1]*FB_W] }; let tb=T0+0.1; while(tb<T0+0.5&&Math.hypot(at(tb)[0]-q[0]-0.5,at(tb)[1]-q[1]-0.2)>20*(tb-T0))tb+=0.01; const p=at(tb); R3.bat({t:tb,p:[p[0],p[1],2.36]}); R3.tB=tb } if(typeof HL_SPORT!=="undefined"&&HL_SPORT&&HL_SPORT.l3log)HL_SPORT.l3log(z,pl._l3) }
    const L3=w3&&pl._l3||null, un3=p=>[los+p[0],fbFlat(p[1])], at3=(id,t)=>{ const p=L3.at(id,t); return [los+p[0],p[1]] };
    const off9=k=>R3?fbUn(los,R3.offAt(k,tm)):null, qbAt=[los+hlLerp(q0,-7,hlEase(Math.min(1,s/th))),0.5];
    const deep=pl.t==="inc"?Math.min(99-los,8+((i*7)%11)):0;
    let carrier=null, bx=los, by=0.5, z=0;
    if(pl.t==="run")carrier=[hlLerp(los+st[0],tgt,e),hlLerp(st[1],lane,Math.min(1,e*1.5))];
    else if(pl.t==="scr")carrier=s<th?qbAt:[hlLerp(qbAt[0],tgt,hlEase((s-th)/(1-th))),hlLerp(0.5,lane,hlEase((s-th)/(1-th)))];
    else if(pl.t==="sack")carrier=[s<0.35?hlLerp(los+q0,los-6.8,hlEase(s/0.35)):hlLerp(los-6.8,Math.min(los-1,tgt),Math.min(1,(s-0.35)/0.35)),0.5];
    else if(pl.t==="pass")carrier=[hlLerp(los+st[0],tgt,e),hlLerp(st[1],lane,Math.min(1,e*1.3))];
    else carrier=[hlLerp(los+st[0],los+deep,e),hlLerp(st[1],st[1]<0.5?0.22:0.78,Math.min(1,e*1.2))];
    if(R3&&thr&&u>=snap)carrier=fbUn(los,R3.offAt(j,tm)); else if(L3&&pl._run)carrier=un3(pl._run.at(t3));
    if(u<snap){ bx=los; by=0.5 }
    else if(R3&&thr){ const q=s<sT?R3.offAt(0,ts):R3.ballAt(tb), v=fbUn(los,q); bx=v[0]; by=v[1]; if(s>=sT){ fbHint3(R3,ts,q); if(fbFlat2())z=fbLift(R3,ts) } }
    else if(pl.t==="pass"||pl.t==="inc"){ if(s<th){ bx=qbAt[0]; by=0.5 } else { const k=Math.min(1,(s-th)/(0.78-th)); const ik=pl.t==="inc"?incKind(c,pl):null, aim=ik==="drop"?carrier:ik==="bat"?[los-2.2,0.5+(carrier[1]-0.5)*0.12]:ik==="pbu"?[carrier[0]+0.7,carrier[1]]:pl.t==="inc"?[los+deep+1.5,carrier[1]+(carrier[1]<0.5?-0.03:0.03)]:carrier;
        bx=hlLerp(qbAt[0],aim[0],k); by=hlLerp(0.5,aim[1],k); z=k<1?Math.sin(k*Math.PI)*0.05:0;
        if(pl.t==="inc"&&k>=1){ const a=Math.min(1,(s-0.78)*5);
          if(ik==="drop"){ bx=aim[0]+0.3*a; by=aim[1]; z=Math.max(0,0.012*(1-a)) }   // it reaches him, and goes down at his feet
          else if(ik==="bat"){ bx=aim[0]+0.5*a; by=aim[1]+(aim[1]<0.5?-0.03:0.03)*a; z=Math.sin(a*Math.PI)*0.02 }   // a lineman's hand, before it is past the line
          else if(ik==="pbu"){ bx=aim[0]+0.8*a; by=aim[1]+(aim[1]<0.5?-0.04:0.04)*a; z=Math.sin(Math.min(1,a)*Math.PI)*0.03 }   // the hand gets there first: up and away
          else { bx=aim[0]+Math.min(1.5,(s-0.78)*8); by=aim[1] } } } }
    else { bx=carrier[0]; by=carrier[1] }
    const ffT=R3&&R3.ff&&thr&&u>=snap?R3.tT:0; if(ffT&&ts<ffT*0.72){ const a=off9(1), w=ts<ffT*0.24?0:ts<ffT*0.34?(ts/ffT-0.24)/0.1:ts<ffT*0.5?1:1-(ts/ffT-0.5)/0.22; if(a){ z=ts>ffT*0.5?Math.sin(w*Math.PI)*0.014:0; bx=hlLerp(bx,a[0],w); by=hlLerp(by,a[1],w) } } const fkP=!!(R3&&R3.pa&&u>=snap&&t3<0.95); /* the fake to the back, before he drops */ const fk3=!!(L3&&pl.t==="run"&&j===0&&u>=snap&&t3<(pl._run.tH||0)+0.12); const give=pl.t==="run"&&j!==0&&u>=snap&&(L3?t3<pl._run.tG:s<0.13); if(give){ bx=los+q0; by=0.5; if(L3&&pl._run.rev&&t3>0.55){ const o1=un3(pl._run.b1([OF[1][0],fbTrue(OF[1][1])])(t3)), w=Math.min(1,(t3-0.55)/0.2); bx=hlLerp(bx,o1[0],w); by=hlLerp(0.5,o1[1],w) } const T9=L3&&pl._run.toss; if(T9&&t3>T9[0]){ const w=(t3-T9[0])/(T9[1]-T9[0]); bx=hlLerp(bx,carrier[0],w); by=hlLerp(0.5,carrier[1],w); z=Math.sin(w*Math.PI)*0.012 } }   // the quarterback has it before he hands it on
    /* 31 December 2026: a shotgun snap was over in an eighth of a second and the ball was already the quarterback's, so it jumped the last two metres into his hands. It flies back to him now, 0.42 s of it, in nobody's hands;
       and one in ninety is a bad one: low and skipping, or high */
    const sf9=M3.rec&&q0<-3&&u>=snap&&!driveFrame.oldBs?(b=>({b,k:t3/(b?0.6:0.42)}))(fbBadSnap(c,pl,i)):null, SF9=!!sf9&&sf9.k<1;
    if(SF9){ const k=sf9.k, bs9=sf9.b, m9=fbMt(W,H,c)/W; bx=hlLerp(los-0.4,bx,k); by=hlLerp(0.5,by,k)+(bs9?(bs9>1?0.3:-0.5)*Math.sin(k*Math.PI)*0.02:0); z=(bs9>1?0.3+0.8*k+1.25*Math.sin(k*Math.PI*0.95):bs9?0.12+0.9*Math.pow(k,3)+0.4*Math.abs(Math.sin(k*Math.PI*2))*(1-k*0.5):0.3+0.75*k+0.32*Math.sin(k*Math.PI))*m9; m3Hint({sf:1}); if(bs9)m3Hint({bsn:bs9}) }
    else if(sf9&&sf9.k<1.22&&!(thr&&s>=sT))z=1.05*fbMt(W,H,c)/W;   /* in his hands at the height it came to them */
    else if(u>=snap&&s<0.05&&!sf9){ const k=s/0.05; bx=hlLerp(los-0.4,bx,k); by=hlLerp(0.5,by,k); z=Math.sin(k*Math.PI)*0.006*Math.min(1,-q0/5) }   // the snap goes back through the air
    const off=OF.map((p,k)=>{ let yd=los+p[0], y=p[1]; if(u>=snap){ if(k===j)return carrier; if(k===0&&(pl.t==="pass"||pl.t==="inc"))return qbAt; if(k>=6)yd+=s*1.2; else if(k>=1)yd+=s*Math.min(8,Math.max(2,gain)*0.6) } return [yd,y] });
    const def=DE.map((p,k)=>{ let yd=los+p[0], y=p[1]; if(u>=snap){ const w=k<4?0.2:0.5*s; yd=hlLerp(yd,bx,w*0.7); y=hlLerp(y,by,w) } return [yd,y] });
    if(R3&&u>=snap)for(let k=thr?0:1;k<6;k++)off[k]=k===j&&L3&&pl._run?carrier:fbUn(los,R3.offAt(k,tm));
    /* the last play from too far away: he is caught in front of, and he pitches it across to a team-mate running with him, who gives it back before they have him (30 December 2026) */
    let LT9=-2; if(R3&&pl.lat&&R3.how==="catch"&&ts>R3.tC&&R3.A-R3.tC>2){ const T=R3.A-R3.tC, pA=R3.tC+0.34*T, pB=R3.tC+0.7*T, e9=(a,b)=>hlEase(Math.max(0,Math.min(1,(ts-a)/(b-a)))), X=off[j].slice(); let m=pl._la; if(m==null){ let bd=1e9; const q=R3.C; for(let k=1;k<6;k++)if(k!==j){ const p=R3.offAt(k,R3.tC), d=Math.hypot(p[0]-q[0],p[1]-q[1])+(k===1?6:0); if(d<bd){ bd=d; m=k } } pl._la=m; pl._ls=R3.offAt(m,R3.tC)[1]<q[1]?-1:1 }
      const sd=pl._ls, S1=[-3.2,sd*4.2/53.3], c1=e9(R3.tC,pA), c2=e9(pA,pA+0.8), c3=e9(pB,pB+0.9), a0=off[m]; const o1=[S1[0]*(1-c2)-2.6*c3,S1[1]*(1-c2)+sd*3.4/53.3*c3], oj=c2>0?[-2.9*(c2-e9(pB-0.1,pB+0.7)),-sd*3.8/53.3*(c2-e9(pB-0.1,pB+0.7))]:[0,0];
      off[m]=[hlLerp(a0[0],X[0]+o1[0],c1),hlLerp(a0[1],X[1]+o1[1],c1)]; off[j]=[X[0]+oj[0],X[1]+oj[1]]; const fl=(a,b,w)=>{ bx=hlLerp(a[0],b[0],w); by=hlLerp(a[1],b[1],w); z=Math.sin(w*Math.PI)*0.012; LT9=-1 };
      if(ts<pA)LT9=-2; else if(ts<pA+0.4)fl(off[j],off[m],(ts-pA)/0.4); else if(ts<pB){ LT9=m; bx=off[m][0]; by=off[m][1] } else if(ts<pB+0.4)fl(off[m],off[j],(ts-pB)/0.4); else { bx=off[j][0]; by=off[j][1] } }
    /* the halfback pass: the two of them meet, and each goes on as the other: the back drops and throws, the quarterback runs out where the back would have */
    const hbT=R3&&thr&&u>=snap&&pl._con&&pl._con.hb?R3.tT*0.42:0, HB9=hbT&&ts>=hbT; if(hbT){ const m=0.5*m3Bump(ts,hbT-0.62,hbT-0.02,hbT+0.02,hbT+0.62), a=off[0], b=off[1], dy=0.011*(b[1]<a[1]?-1:1); off[0]=[hlLerp(a[0],b[0],m),hlLerp(a[1],b[1],m)-(HB9?-1:1)*dy*2*m]; off[1]=[hlLerp(b[0],a[0],m),hlLerp(b[1],a[1],m)+(HB9?-1:1)*dy*2*m]; if(ts<R3.tT){ bx=off[0][0]; by=off[0][1] } }
    const mo9=c.pT&&u<snap?fbMotion(c,pl,i,OF,(snap-u)*c.pT[i].w):null; if(mo9)off[mo9.k]=[los+mo9.x,mo9.y];
    fbTrench(off,def,los,u<snap,s,pl.t==="run",bx,by,DE);
    if(R3&&u>=snap)for(let k=4;k<11;k++)def[k]=fbUn(los,R3.defAt(k,tm));
    if(L3){ const all=pl.t==="run"; for(let k=all?1:6;k<11;k++)if(k!==j)off[k]=at3("o"+k,t3); if(all&&pl._run.b1)off[1]=un3(pl._run.b1([OF[1][0],fbTrue(OF[1][1])])(t3)); for(let k=0;k<(all?11:4);k++)def[k]=at3("d"+k,t3); if(pl.t==="sack"&&pl.by>3)def[pl.by]=at3("d"+pl.by,t3) }
    /* the free play (30 December 2026): the count draws him over the line, the flag is out before the throw, and the offense has nothing to lose. It went for more than the five yards, so the offside is declined: the play is what it was */
    const FR9=u>=snap-0.5&&fbFree(c,pl,i)?fbFreeBy(c,pl):null, fr3=FR9&&c.pT?(u-snap)*c.pT[i].w:-9; if(FR9&&pl._fre===1&&M3.rec&&fr3>-0.4&&fr3<1.1){ const w9=fr3<0?hlEase((fr3+0.4)/0.4):1-hlEase(fr3/1.1); def[FR9.k]=[def[FR9.k][0]-1.25*w9,def[FR9.k][1]] }
    if(L3&&(pl.t==="sack"||pl.t==="run")){}
    else if(pl.t==="sack"){ const k=pl.by||0, w=Math.min(1,s/0.7); def[k]=[hlLerp(los+DE[k][0],carrier[0]+0.6,w),hlLerp(DE[k][1],0.5+0.02,w)] }
    else if(pl._sk&&u>=snap){ for(let k=4;k<11;k++)def[k]=fbUn(los,pl._sk.at(k,t3)) }
    else if(R3&&thr){}   // the coverage is in the play already
    else if(pl.t==="inc"&&u>=snap){ const k=carrier[1]<0.5?7:8; def[k]=[carrier[0]+0.9,carrier[1]+(carrier[1]<0.5?0.03:-0.03)] }   // the man on him, there when it arrives
    // and he's brought down. Round 113 (Ian, Muse: "a receiver tackled with no one close"): the tackler closes on him
    // through the play, so he's there when it ends (he was put there at the end and his legs couldn't get him there: 13% of
    // tackles had nobody within 5 yards); for a pass, from the catch
    else if(u>=snap&&(pl.t==="run"||pl.t==="pass"||pl.t==="scr")){ const k=pl.t==="pass"?(carrier[1]<0.5?7:8):5, a0=pl.t==="pass"?0.62:0.25, w=u>=done?1:hlEase(Math.max(0,Math.min(1,(s-a0)/(1-a0))));
      if(w>0)def[k]=[hlLerp(def[k][0],carrier[0]+0.6,w),hlLerp(def[k][1],carrier[1]+0.02,w)] }
    /* round 114 (Ian: broken tackles): on a long gain (15 yards or more, two plays in three, chosen by the play) a man
       closes on the carrier, the carrier cuts away from him and he goes down where he missed (marked MISSED). Drawing
       only: the gain is the engine's. */
    let missK=-1; c._m3k=c._m3k||"d"+(driveFrame._n=(driveFrame._n||0)+1);
    const tk=los+gain>=100?-1:pl.t==="sack"?(pl.by||0):pl.t==="pass"?(R3?k3:carrier[1]<0.5?7:8):pl.t==="run"?(pl._l3&&pl._l3.tk>=0?pl._l3.tk:5):pl.t==="scr"?(pl._sk?pl._sk.tk:5):-1;   // who brings him down (nobody, in the end zone)
    let mt3=null; if(u>=snap&&pl._mk>=0&&L3&&!driveFrame.oldMk&&off[j]&&(pl.t==="run"||pl.t==="scr"||pl.t==="pass"&&R3)){ const dk=pl._mk;
      if(pl._mt===undefined){ const car=pl.t==="pass"?q=>{ const p=R3.offAt(j,q); return [p[0],fbTrue(p[1]/FB_W)] }:q=>pl._run.at(q), man=q=>{ if(R3&&dk>=4){ const p=R3.defAt(dk,q); return [p[0],fbTrue(p[1]/FB_W)] } const p=L3.at("d"+dk,q); return [p[0],fbTrue(p[1])] }; Object.defineProperty(pl,"_mt",{value:fbMeet(car,man,pl.t==="pass"?R3.tC+0.5:pl.t==="scr"?pl._run.tS+0.8:1.4,A3-1),writable:true,configurable:true,enumerable:false}) }
      mt3=pl._mt; if(mt3){ const q=t3-mt3.t, w=fbMeetW(mt3,t3), y=[los+mt3.to[0],fbFlat(fbWide(mt3))], cw=fbCutW(mt3,t3); def[dk]=[hlLerp(def[dk][0],y[0],w),hlLerp(def[dk][1],y[1],w)]; if(cw>0&&u<done+0.02){ const y0=off[j][1], y1=fbFlat(fbTrue(y0)-mt3.sd*FB_CUT*cw); off[j]=[off[j][0],y1]; if(pl.t!=="pass"||t3>=R3.tC)by+=y1-y0 } if(q>-0.45&&q<1.2)missK=dk } }
    if(u>=snap&&pl._mk>=0&&!mt3){ const bk=pl._mk, mT=pl.t==="run"?0.45:R3&&thr?hlLerp(sC,1,0.45):0.76, kk=pl.t==="run"?1.5:1.3,
        mp=R3&&thr?fbUn(los,R3.offAt(j,mT*R3.A)):L3&&pl._run?un3(pl._run.at(mT*A3)):[hlLerp(los+st[0],tgt,hlEase(mT)),hlLerp(st[1],lane,Math.min(1,hlEase(mT)*kk))], side=mp[1]<0.5?1:-1;
      if(s<mT){ const w=hlEase(Math.max(0,Math.min(1,(s-(pl.t==="run"?0.08:0.55))/(mT-(pl.t==="run"?0.08:0.55))))); def[bk]=[hlLerp(def[bk][0],mp[0]+0.5,w),hlLerp(def[bk][1],mp[1]-side*0.012,w)] }
      else { const w=hlEase(Math.min(1,(s-mT)/0.1)); def[bk]=[hlLerp(mp[0]+0.5,mp[0]-0.5,w),mp[1]-side*0.02]; if(s<mT+0.3)missK=bk }
      const jk=s>mT-0.06&&s<mT+0.14?Math.sin(Math.PI*(s-mT+0.06)/0.2)*0.035*side:0;
      if(jk&&off[j]){ off[j]=[off[j][0],off[j][1]+jk]; if(pl.t==="run"||s>=sC)by+=jk } }
    /* 22 December 2026 (Ian: "adding things like jukes and stiffarms would be great too"): the man with the ball makes somebody miss in the open field on
       most good runs and catches, not only where a tackle is marked missed: which move is his own ratings (m3Man), when and which way the play's */
    let mv3=-1; if(fbMv()&&c.pT&&u>=snap&&u<done&&!(pl._mk>=0)&&gain>=3&&(pl.t==="run"||pl.t==="scr"||pl.t==="pass"&&R3)&&off[j]){ const h=q=>((strHash("mv|"+c.tm+"|"+c.start+"|"+i+"|"+q)>>>0)%1000)/1000, a0=pl.t==="pass"?R3.tC+0.25:pl.t==="scr"&&pl._run?pl._run.tS+0.7:1.35, a1=A3-0.55, nm=gain>=14?2:1;
      if(a1>a0&&h("on")<0.8)for(let q=0;q<nm;q++){ const tM=a0+(a1-a0)*(q+0.15+0.7*h("t"+q))/nm; if(t3>=tM&&t3<tM+0.7)mv3=q; const w=t3-tM+0.1; if(w>0&&w<0.6){ let nd=1e9, sy=h("s"+q)<0.5?1:-1; def.forEach(p=>{ const dx=p[0]-off[j][0], dy=(p[1]-off[j][1])*FB_W, m=Math.hypot(dx,dy); if(dx>-0.5&&m<nd&&m<5){ nd=m; sy=dy>0?-1:1 } }); const sk="sd"+q; if(pl[sk]==null)Object.defineProperty(pl,sk,{value:sy,writable:true,configurable:true,enumerable:false}); const e=Math.sin(Math.PI*w/0.6)*0.017*pl[sk]; off[j]=[off[j][0],off[j][1]+e]; by+=e } } }
    /* 23 December 2026: the seconds after the whistle. The line froze in its blocks until the picture cut away; now each man lets go in his own time,
       stands up and goes back to the new line, the big men walking, the backs and receivers at a jog; two or three look in on the pile first */
    const pw=fbMv()&&c.pT&&u>=done&&pl.t!=="pen"?(u-done)*c.pT[i].w:-1, hp=q=>((strHash("pw|"+c.start+"|"+i+"|"+q)>>>0)%1000)/1000;
    if(pw>=0&&!driveFrame.oldP){ const L1=pl.t==="inc"?los:Math.max(1,Math.min(99,los+(pl.g||0))), jd=pl.t==="inc"?-1:pl.t==="sack"?0:j, spot=jd>=0&&off[jd]?off[jd].slice():null;
      const go=(A,o)=>A.forEach((p,k)=>{ if(o?k===jd:k===tk)return; const big=o?k>=6:k<4, q=(o?"o":"d")+k, near=spot&&!big&&Math.hypot(p[0]-spot[0],(p[1]-spot[1])*FB_W)<7&&hp(q+"n")<0.6;
        const to=near?[spot[0]+(o?-1.5:1.6),spot[1]+(p[1]>spot[1]?1.6:-1.6)/FB_W]:[L1+(o?-6:4.5)+(hp(q+"x")-0.5)*2,0.5+(p[1]-0.5)*(big?0.8:0.62)], dx=to[0]-p[0], dy=(to[1]-p[1])*FB_W, m=Math.hypot(dx,dy), v=near?2.6:big?1.5+0.5*hp(q+"v"):2.2+1.8*hp(q+"v"), s0=Math.max(0,pw-0.25-0.7*hp(q)), tr=Math.min(m*0.9,v*(s0-0.45*(1-Math.exp(-s0/0.45))));
        if(m>0.3&&tr>0)A[k]=[p[0]+dx*tr/m,p[1]+dy*tr/m/FB_W] }); go(off,1); go(def,0) }
    /* the 3D body throws himself over the last yard or two; a dot takes it as a step */
    if(fbFlat2()&&c.pT&&u>=snap&&tk>=0&&def[tk]){ const m=off[pl.t==="sack"?0:j], w=hlEase(Math.max(0,Math.min(1,(t3-A3+0.55)/0.5))), dx=def[tk][0]-m[0], dy=(def[tk][1]-m[1])*FB_W, d=Math.hypot(dx,dy); if(w>0&&d>1.3){ const e=(d-1.3)*w/d; def[tk]=[def[tk][0]-dx*e,def[tk][1]-dy*e/FB_W] } }
    if(fbFlat2()&&c.pT&&u>=snap)fbApart(off,def,u<done||pl.t!=="inc"?(pl.t==="sack"?0:j):-1,c,t*c.pTot);
    const pl9=M3.rec&&c.pT&&u>=snap&&tk>=0?fbPile(c,pl,i):null, jp=pl.t==="sack"?0:j, w9=pl9?(u-done)*c.pT[i].w:-9; let PG=null;
    if(pl9&&w9>(pl9.sc?-1.05:-0.45)&&off[jp]){ const at=off[jp], D9=(p)=>Math.hypot(p[0]-at[0],(p[1]-at[1])*FB_W);
      if(!pl9.o){ const near=(A,no,n,mx)=>A.map((p,k)=>[D9(p),k]).filter(q=>!no.includes(q[1])&&q[0]<mx).sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]); pl9.d=near(def,[tk],pl9.sc?3:pl9.n,pl9.sc?6:4.6); pl9.o=near(off,[jp,0],pl9.sc?4:pl9.n>2?1:0,pl9.sc?6.5:4); if(pl9.sc&&(pl9.d.length<2||pl9.o.length<2)){ pl9.sc=0; pl9.d=pl9.d.slice(0,1); pl9.o=[] } }
      const sc=pl9.sc, w=hlEase(Math.max(0,Math.min(1,(w9+(sc?1.05:0.45))/(sc?0.8:0.75))))*(1-hlEase(Math.max(0,Math.min(1,(w9-(sc?0.75:2.7))/1.4)))), put=(A,k,x,y)=>{ A[k]=[hlLerp(A[k][0],at[0]+x,w),hlLerp(A[k][1],at[1]+y/FB_W,w)] };
      pl9.d.forEach((k,q)=>sc?put(def,k,0.95+0.25*(q%2),[-0.62,0.68,0][q]):put(def,k,[0.62,-0.2,0.75][q],[0.62,-0.72,-0.35][q])); pl9.o.forEach((k,q)=>sc?put(off,k,-0.95-0.55*(q>>1),[-0.42,0.45,-0.85,0.9][q]):put(off,k,-0.85,0.45)); PG={sc,w9,d:pl9.d,o:pl9.o};
      if(sc&&w9>0&&w9<0.3)m3Hint({whs:c._m3k+"|"+i+"|fp"}); if(sc&&w9>0&&w9<1.3||!sc&&pl9.n>1&&w9>0.5&&w9<3)m3Hint({pil:[w9,sc?1:0]}) }
    if(fbFlat2()){ fbIn(off); fbIn(def) }
    /* they walk up to the line as men do, and get down into their stance as the snap nears, the line first */
    const setS=(o,k)=>u<snap&&!(o&&mo9&&mo9.go&&k===mo9.k)&&(!c.pT||!M3.rec||driveFrame.oldP||(snap-u)*c.pT[i].w<((o?k>=6:k<4)?1.55:1.15)+0.5*hp((o?"o":"d")+k+"s"));
    const rel=(o,k)=>pw>=0&&!driveFrame.oldP&&pw>0.15+0.5*hp((o?"o":"d")+k);
    // round 108 (engine 22): between snaps the men walk back to the line and set (they were at the next snap in a frame:
    // the carrier forty yards downfield one frame, in the backfield the next); in a play nobody outruns his legs. The cap
    // is in yards a play of the drive's own clock, so every speed keeps up; seeking starts afresh.
    if(typeof ENGINE_V==="undefined"||ENGINE_V>=22){ const Q=driveFrame.st, dt=Q&&Q.c===c&&Q.rk===hlRk()&&t>=Q.t?(c.pT?(t-Q.t)*c.pTot*FB_VRUN/FB_VMAX:(t-Q.t)*n):-1; let nCl=0, lagM=0;
      if(dt>=0&&dt<0.25){ const lim=FB_VMAX*dt*(L3&&M3.rec?1.8:1), cap=(o,q)=>{ const dx=q[0]-o[0], dy=(q[1]-o[1])*53.3, m=Math.hypot(dx,dy); if(m>lim&&m>0){ nCl++; lagM+=m-lim; return [o[0]+dx*lim/m,o[1]+dy*lim/m/53.3] } return q };
        off.forEach((p,k)=>{ off[k]=cap(Q.off[k],p) }); def.forEach((p,k)=>{ def[k]=cap(Q.def[k],p) });
        /* the man who was brought down and the man who did it get up before they walk back */
        if(fbMv()&&c.pT&&i>0&&u<snap&&u*c.pT[i].w+FB_POST<3.05){ const q=c.plays[i-1], jq=q.t==="sack"?0:q.rc==null?1:q.rc, dq=q.t==="sack"?q.by||0:q.t==="pass"?(q._r3?q._r3.hk:-1):q.t==="run"||q.t==="scr"?5:-1; if(dq>=0){ off[jq]=Q.off[jq].slice(); def[dq]=Q.def[dq].slice() } }
        if(u>=snap&&((pl.t==="run"&&!give)||pl.t==="scr"||pl.t==="sack"||(pl.t==="pass"&&s>=sC))&&off[j]){ const h=R3&&thr?[bx-carrier[0],by-carrier[1]]:[0,0]; bx=off[j][0]+h[0]; by=off[j][1]+h[1] } }   // the ball stays in his hands
      driveFrame.st={rk:hlRk(),c,t,off:off.map(p=>p.slice()),def:def.map(p=>p.slice())}; driveFrame.pos={off,def,nCl,lagM,n} }
    /* a sack stops the show (24 December 2026, Ian: "bigger sack celebration with replays"): he gets up and lets the ground know about it, his line comes to him, and it is seen again */
    if(M3.rec&&c.pT&&pl.t==="sack"&&def[pl.by||0]){ const by=pl.by||0, a9=(u-done)*c.pT[i].w, id="sk|"+c.start+"|"+i, z=c._sk&&c._sk.id===id?c._sk:(Object.defineProperty(c,"_sk",{value:{id,one:1,nm:c.dnm&&c.dnm[by]||"",ink:dink},writable:true,configurable:true,enumerable:false}),c._sk);
      if(a9>-1.6)m3Hint({sk:by}); if(a9>0.9){ const [cx,cy]=P(W,H,c,def[by][0],def[by][1]); hlCheer(x,cx,cy,r,dink,Math.min(0.98,Math.max(0.02,(a9-0.9)/2))) } if(typeof m3Cue==="function")m3Cue(z,a9>=0,a9>1.15) }
    /* 26 December 2026: television shows about thirty plays of a game again, and we showed seven. A gain of eighteen yards or more, a third or fourth down stopped within three yards of the line to gain, and a ball
       knocked down or dropped on one: once, from one camera, and never within twenty-five seconds of the last. It turns on the catch, or on the man who brings him down */
    if(M3.rec&&c.pT&&u>=done&&pl.t!=="sack"&&pl.t!=="pen"&&typeof m3Cue==="function"&&los+gain<100){ const id="rp|"+c.start+"|"+i, a9=(u-done)*c.pT[i].w; let z=c._rp9&&c._rp9.id===id?c._rp9:null;
      if(!z){ const big=pl.t!=="inc"&&gain>=18, dn3=(pl.down||0)>=3, stop=dn3&&pl.t!=="inc"&&gain<pl.togo&&gain>=pl.togo-3, ik=pl.t==="inc"&&dn3?incKind(c,pl):null, near=ik==="pbu"||ik==="drop"||ik==="bat", ok=(big||stop||near)&&HLK.now/1000-(M3.nrT==null?-99:M3.nrT)>25;
        const dj=stop&&pl._l3&&pl._l3.tk>=0?pl._l3.tk:stop&&R3?R3.hk:-1, nm=stop&&c.dnm&&c.dnm[dj]?c.dnm[dj]:ik==="pbu"||ik==="bat"?incBy(c,pl):pl.t==="scr"?c.qb||"":who(c,pl);
        z={id,ok,one:1,_nr:1,nm:ok?String(nm||"").split(" ").slice(-1)[0]:"",ink,bk:big&&R3&&thr?Math.max(0,R3.A-R3.tC-0.7):0}; Object.defineProperty(c,"_rp9",{value:z,writable:true,configurable:true,enumerable:false}) }
      if(z.ok)m3Cue(z,true,a9>1.15,z.bk) }
    /* before the snap: the passer who sees something in the defense, points it out and changes the call, or the linebacker who shouts his men across (30 December 2026). A play in eleven, one in five on third
       down; the match clock waits for them. Not when nobody is up at the line to look */
    let auO=null, auD=-1; if(M3.rec&&c.pT&&u<snap&&/^(run|pass|inc|scr|sack)$/.test(pl.t)&&!pl.hail){ const k9=fbKey(c,pl,i), x9=FBU("aud",k9); if(x9<((pl.down||0)>=3?0.14:0.06)&&(snap-u)*c.pT[i].w<0.62){ const st=m3Stop("aud|"+i,2500); if(st>0.12&&st<2.35){ if(FBU("audw",k9)<0.66)auO=FBU("audk",k9)<0.55?"mike":"kill"; else { let b9=9; def.forEach((p,k)=>{ const z=Math.abs(p[1]-0.5)+Math.abs(p[0]-los-4.5)*0.06; if(k>3&&z<b9){ b9=z; auD=k } }) } m3Hint({cut:"man",side:c.home?0:1,gs:1}) } } }
    /* a third down made, a long gain, a stop: the man who did it gets up and lets people know, seen close (30 December 2026; Ian: "reactions/celebrations that you have in real life"). The play is over and the
       match clock waits for him; some do and some do not, by the play. Not on top of a coach's reaction or a shot seen again */
    /* too close to call: the chains come out, and nobody says which it was until the referee does */
    if(FR9&&M3.rec){ if(fr3>0.15&&u<done){ const k9=Math.min(1,(fr3-0.15)/0.7); m3Hint({fre:1,flag:[1.5,Math.max(0,Math.sin(k9*Math.PI)*2.6+1.4*(1-k9)),hlLerp(0.2,0.42,k9)]}) } }
    const chG=+pl.g||0, chM=chG>=pl.togo, chS=M3.rec&&c.pT&&i<c.plays.length-1&&!driveFrame.inS/* a play that is called back is not measured */&&/^(run|pass|scr)$/.test(pl.t)&&u>=done&&pl.togo>=2&&los+pl.togo<99&&(chG===pl.togo||chG===pl.togo-1&&(pl.down||0)>=2)&&!fbOb(pl)&&!pl.hail&&FBU("chn",fbKey(c,pl,i))<(chM?FBCHN[0]:FBCHN[1]), chT=chS?(u-done)*c.pT[i].w:0, chK=chS&&chT>0.5?m3Stop("ch|"+i,CHN.ms):-1, chH=chS&&(chK>=0?chK<CHN.say+0.2:chT<=0.55);
    /* when he has said it the picture goes to the next down. It went back to the tackle, with the man on his feet again (1 January 2027) */
    if(chK>=0)c._ch9=i; else if(chS&&chT>0.5&&c._ch9===i&&!M3.rp&&HL.cur===c&&c.dur){ c._ch9=-1; { const rl=hlReelOn(), lf=(1-u)*c.pT[i].w-(rl?0.4:0.02); /* the reel leaves out the walk back: its seconds are the ones it shows */ HL.t0-=Math.max(0,lf)*c.dur/(rl?c.needS:c.pTot); } M3.back=1; M3.st.clear(); M3.bst=null; M3.buf=[]; M3.evs=[]; M3.party=null; M3.camS=null; M3.camK=null; M3.tr=[]; M3.wipe=M3.rpE=HLK.now; m3Timer(0) }
    if(chK>=0){ const v0=fbTrue(by), h0=v0<0?-3.05:3.05, y0=fbFlat(Math.abs(v0-h0)>3.6?h0:-h0), lx=los+pl.togo; by=y0; bx=lx+(chM?-0.05:-0.38)/0.914; z=0; const p9=P(W,H,c,lx,y0), q9=M3.world.at(p9[0],p9[1]); m3Hint({chn:{t:chK,x:q9[0],z:q9[2],d:fbLh(c)?-1:1,mk:chM}}) }
    /* the man who got a hand to it lets everybody know (Ian, 31 December 2026: "After batting a pass down you should see some celebration") */
    let gsO=null, gsD=null, gsk=tk; if(!chS&&M3.rec&&c.pT&&u>=done&&i<c.plays.length-1&&pl.t==="inc"&&!driveFrame.inS&&!pl.spk&&!driveFrame.oldBk&&(u-done)*c.pT[i].w>0.5){ const K9=incKind(c,pl), k9=fbKey(c,pl,i); if((K9==="bat"||K9==="pbu")&&FBU("gs",k9)<(K9==="bat"?0.9:(pl.down||0)>=3?0.85:0.5)){ const st=m3Stop("gs|"+i,2700); if(st>1){ const O9=fbShape(c,pl)[0]; gsk=K9==="bat"?incBat(c,pl):(O9[pl.rc==null?1:pl.rc]||O9[1])[1]<0.5?7:8; gsD=fbOf(["wag","noc","roar","wag","pump","thump"],FBU("gk",k9)); if(st>1.3)m3Hint({cut:"man",side:c.home?0:1,gs:1}) } } }
    if(!chS&&M3.rec&&c.pT&&u>=done&&i<c.plays.length-1&&/^(run|pass|scr)$/.test(pl.t)&&(u-done)*c.pT[i].w>0.9&&los+gain<100){ const g9=+pl.g||0, k9=fbKey(c,pl,i), d3=(pl.down||0)>=3, made=g9>=pl.togo, rx9="fb|"+c.tm+"|"+c.start+"|"+i;
      const o=made&&(d3?FBU("gs",k9)<0.6:g9>=12&&FBU("gs",k9)<0.35)&&!(pl.t==="run"&&fbSlide(c,pl,i)), d=!made&&tk>=0&&(d3?FBU("gs",k9)<0.5:g9<=-2&&FBU("gs",k9)<0.6);
      if((o||d)&&!((g9>=15||pl.t==="run"&&g9<0)&&typeof m3RxPick==="function"&&m3RxPick(rx9,2)===0)){ const st=m3Stop("gs|"+i,2900); if(st>1){ const G=o?(made&&FBU("gq",k9)<0.7?"first":fbOf(["pump","muscle","first"],FBU("gk",k9))):fbOf(["muscle","thump","wag","roar","noc","pump"],FBU("gk",k9)); if(o)gsO=G; else gsD=G; if(st>1.4)m3Hint({cut:"man",side:c.home?0:1,gs:1}) } } }
    def.forEach((p,k)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)",k===missK&&!(typeof M3!=="undefined"&&M3.rec)?"MISSED TACKLE":"",c.defN?{num:c.defN[k]}:null); if(L3)pose3L(L3,c,0,k,t3,rel(0,k)?pw:-1); else pose3(c,0,k,setS(0,k),u<done&&k!==tk); if(R3&&thr&&R3.how!=="bat"&&(k===k3||R3.lp&&R3.lp.includes(k))&&u>=snap)m3Part("d"); if(R3&&R3.tB&&k===incBat(c,pl)&&t3>=R3.tB&&t3<R3.tB+0.5)m3Ev("swat",c._m3k+"|b|"+i); if(c.pT&&i>0&&u<snap&&k===(c.plays[i-1].by||0)&&c.plays[i-1].t==="sack"&&(strHash("cut|"+c.tm+"|"+c.start+"|"+i)>>>0)%5<2)m3CutTo(); if(k===tk&&u>=snap)m3Tkr(); if(k===missK)m3Ev("tackle",c._m3k+"|m|"+i); else if(!R3&&pl.t==="inc"&&s>=0.72&&k===(carrier[1]<0.5?7:8)&&incKind(c,pl)==="pbu")m3Ev("swat",c._m3k+"|w|"+i); else if(k===tk&&fbOb(pl)&&(u>=done||!fbLine3.oldOb&&u>=snap&&off[j]&&Math.min(off[j][1],1-off[j][1])*FB_W<0.75&&s>0.5)){ if(off[j]&&Math.hypot(p[0]-off[j][0],(p[1]-off[j][1])*FB_W)<1.9&&!(pl.t==="pass"&&fbRanOut(c.tm+"|"+c.q+"|"+c.start+"|"+i)))m3Ev("shove",c._m3k+"|ob|"+i) } else if(PG&&PG.sc){ if((k===tk||PG.d.includes(k))&&PG.w9>-0.6&&PG.w9<0.6)m3Pose("block",face3(c,0)) } else if(PG&&PG.d.includes(k)&&PG.w9>0.05+0.16*PG.d.indexOf(k))m3Ev("smother",c._m3k+"|pl"+k+"|"+i); else if(u>=done&&k===tk&&!fbSlide(c,pl,i))m3Ev("tackle",c._m3k+"|k|"+i); if(auD===k){ m3CutTo(); m3Ev("gst",c._m3k+"|ad|"+i+"|mike") } if(gsD&&k===gsk){ m3CutTo(); m3Ev("gst",c._m3k+"|gd|"+i+"|"+gsD) }
      if(pl.t==="inc"&&c.pT&&(u-done)*c.pT[i].w>0.35){ const ik=incKind(c,pl), me=ik==="bat"?incBat(c,pl):ik==="pbu"?(R3?R3.hk:-1):-1; if(k===me&&(pl.down>=3||FBU("wg",fbKey(c,pl,i))<0.4))m3Ev("gst",c._m3k+"|wg|"+i+"|"+fbOf(["wag","noc","muscle","thump"],FBU("wk",fbKey(c,pl,i)))) } });
    m3Hint({los:1,kn:1,dir:fbLh(c)?-1:1,pre:u<snap,tv:strHash("tv|"+c.tm+"|"+c.start+"|"+i)%9!==0,wk:c.pT&&u<snap?[u*c.pT[i].w,(snap-u)*c.pT[i].w,i,c.home?0:1]:null});
    if(u>=done&&c.pT&&typeof M3!=="undefined"&&M3.rec){ const st=(u-done)*c.pT[i].w, fd=pl.g>=pl.togo&&los+pl.g<100&&pl.t!=="sack"; if(fd||pl.t==="inc")m3Hint({sig:chS?null:{k:fd?"fd":"inc",t:st,t0:0.25,t1:fd?1.5:1.3,d:fbLh(c)?1:-1,id:c._m3k+"s"+i}}) }
    /* while the ball is dead the picture leaves the line, as a telecast does: the man of the play just over as he walks back,
       his coach, or the quarterback; then the line again well before the snap. By the play's hash; the 3D view alone */
    const cutS=c.pT&&i>0?u*c.pT[i].w:-1, cutH=(strHash("cut|"+c.tm+"|"+c.start+"|"+i)>>>0)%5, p0=i>0?c.plays[i-1]:null, cutK=cutS>0.12&&cutS<2.05&&cutH<4?(cutH===3?"boss":"man"):null,
      star=cutK==="man"?(cutH===2||p0.t==="inc"||p0.t==="pen"?["o",0]:p0.t==="sack"?["d",p0.by||0]:["o",p0.t==="scr"?0:p0.rc==null?1:p0.rc]):null; if(cutK)m3Hint({cut:cutK,side:c.home?0:1});
    /* a coach and what he makes of the play just over, once it is dead (28 December 2026; Ian, 78). The full match starts each play 0.7 s before the snap, so the close-ups above are never seen in it: this one is after the whistle, and the clock waits for it */
    if(typeof m3Rx==="function"&&!chS&&M3.rec&&c.pT&&i<c.plays.length-1&&(u-done)*c.pT[i].w>0.95){ const g9=+pl.g||0, k9="fb|"+c.tm+"|"+c.start+"|"+i, big=g9>=15, bad=pl.t==="sack"||pl.t==="inc"&&pl.down>=3||pl.t==="run"&&g9<0;
      if((big||bad)&&m3RxPick(k9,2)===0){ const st=m3Stop("rx|"+i,2500); if(st>=0){ const o9=m3RxPick(k9+"o",3)>0, h9=m3RxPick(k9+"h",2), s9=c.home?0:1; m3Rx(o9?s9:1-s9,o9===big?(h9?"fist":"clap"):h9?(pl.t==="inc"?"why":"head"):"turn",st) } } }
    const own3=chK>=0?-1:LT9>-2?LT9:u<snap?CTR:SF9?-1:pl.t==="pass"||pl.t==="inc"?(s<(R3?sT:th)?0:pl.t==="pass"&&s>=sC&&!(R3&&R3.jg&&ts<R3.jg)?j:-1):pl.t==="scr"?j:(L3?give:s<0.13)?0:j;
    // round 113 (Ian: "clearer after the play who ran or caught it, but not during it"): the quarterback and the man the
    // play goes to carry their names under the dot, as in the other sports
    off.forEach((p,k)=>{ const [px,py]=P(W,H,c,p[0],p[1]); const num=k===j&&pl.alt?(pl.alx||c).rb2n:c.offN?c.offN[HB9&&k<2?1-k:k]:null;
      const nm=W>=420?(k===j?(pl.alt?(pl.alx||c).rb2nm:c.onm&&c.onm[k]):k===0&&pl.t!=="run"&&c.onm?c.onm[HB9?1:0]:""):"";
      hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)","",Object.assign(num!=null?{num}:{},nm?{sub:nm}:{})); if(M3.rec&&k<2&&u<snap&&fbFp(c,pl)===2){ if(k)m3Pose("kneel",fbLh(c)?Math.PI/2:-Math.PI/2) } else if(L3)pose3L(L3,c,1,k,t3,rel(1,k)?pw:-1); else pose3(c,1,k,setS(1,k),u<done); if((R3||L3)&&u>=snap&&k>0&&k<6&&u<done)m3Part(thr&&k===j&&!(R3&&R3.how==="bat")?"t":"r"); else if(R3&&thr&&k===j&&R3.how!=="bat"&&u>=snap)m3Part("t"); if(j===0&&pl.t==="run"&&u>=snap&&u<done&&t3>0.35&&(k===1||k===4||k===5)&&fbPsh(pl,OF))m3Pose("block",face3(c,1)); if(k===0&&u>=snap&&!(L3&&pl.t==="scr"&&t3>pl._run.tS-0.1)&&u<done&&(pl.t!=="run"||give||fk3)){ m3Part(give||fk3||fkP?"h":"q"); if(give||fk3||fkP){ const b=P(W,H,c,off[fk3||fkP?1:j][0],off[fk3||fkP?1:j][1]); m3Hint({ho:Math.abs(b[1]-py)>r*0.25?(b[1]>py?1:-1):1}) } } if(star&&star[0]==="o"&&star[1]===k)m3CutTo(); if(k===own3)m3Own(); if(pl._toe&&thr&&k===j&&R3&&t3>R3.tC-0.12)m3Ev("toe",c._m3k+"|"+i+"|toe|"+pl._toe.toFixed(3)+"|"+(fbcCollege()?1:0)); if(missK>=0&&k===j)m3Ev("beat",c._m3k+"|b|"+i+"|"+fbMvOf(c,pl,i,1)); if(mv3>=0&&k===j)m3Ev("beat",c._m3k+"|v"+mv3+"|"+i+"|"+fbMvOf(c,pl,i,0,mv3)); if(PG&&PG.o.includes(k)){ if(!PG.sc){ if(PG.w9>0.34)m3Ev("smother",c._m3k+"|po"+k+"|"+i) } else if(PG.w9>-0.75&&PG.w9<0.45)m3Ev("shv",c._m3k+"|ps"+k+"|"+Math.floor((PG.w9+0.75)/0.62)+"|"+i) } if(!(PG&&PG.sc)&&u>=done&&tk>=0&&k===(pl.t==="sack"?0:j)&&!(fbOb(pl)&&!fbLine3.oldOb&&(FBU("obf",fbKey(c,pl,i))>0.28||(c.pT?(u-done)*c.pT[i].w:0)<0.12))/* over the sideline he is pushed, not tackled: he runs it off on his feet, and now and then he loses them. Every one of them was brought down a yard out of bounds, which is a foul (31 December 2026, Ian: "looked like it was already out of bounds") */)m3Ev(fbSlide(c,pl,i)?"qsl":"fall",c._m3k+"|f|"+i);
      if(auO&&k===0){ m3CutTo(); m3Ev("gst",c._m3k+"|ao|"+i+"|"+auO) }
      if(gsO&&k===j){ m3CutTo(); m3Ev("gst",c._m3k+"|go|"+i+"|"+gsO) }
      if(k===j&&pl.t==="inc"&&c.pT&&incKind(c,pl)==="drop"&&(u-done)*c.pT[i].w>0.15)m3Ev("gst",c._m3k+"|dr|"+i+"|"+fbOf(["head","hands"],FBU("dr",fbKey(c,pl,i)))); if(k>5&&pl.snk&&u>=snap){} });
    const [qx,qy]=P(W,H,c,bx,by); hlBall(x,qx,qy,r*0.55,z*W,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406"});
    const ord=["","1st","2nd","3rd","4th"][pl.down], spotTxt=los<50?"own "+Math.round(los):los===50?"midfield":"their "+Math.round(100-los), togo=los+pl.togo>=100?"goal":pl.togo;
    if(FR9&&M3.rec){ if(u>=done&&(u-done)*c.pT[i].w>0.5){ const st=m3Stop("fre|"+i,3300); if(st>=0)m3Hint({cut:"ref",sig:{k:pl._fre===2?"hold":"offside",t:st,t0:0.3,t1:1.9,d2:fbLh(c)?1:-1,id:c._m3k+"|fr"+i,who:{tm:pl._fre===2?c.tm:c.opp,nm:FR9.nm,no:FR9.no},a:(pl._fre===2?"Holding: ":"Offside: ")+(FR9.no!=null?FR9.no+" ":"")+FR9.nm,b:"Declined, the play stands",ink:"#F2D24B"}}) } }
    const call3=u>=done&&typeof M3!=="undefined"&&M3.rec?(/^(?:FOURTH DOWN, \w+! )?([^:]*\bagainst\b[^:]*): /.exec(playText(c,pl))||[])[1]:null;   // the 3D view: the result in the banner, the call and the look it met on the line above
    hlCaption(x,W,H,fbTop(c,`${c.ot?"OT":"Q"+(c._qn||c.q)} · ${c.tm} · ${ord} & ${togo} at ${spotTxt}`+(call3?" · "+call3:""),{i,n,u,el:c.pT?Math.max(0,u-(i&&fbDead(c.plays[i-1])||!i?snap:0))*c.pT[i].w:0,pos:c.home?0:1,dn:ord+" & "+togo,at:fbSpot(c,los),t:call3}),driveFrame.inS?(u>=snap+(done-snap)*0.6?"FLAG ON THE PLAY":null):u>=done&&!chH&&c._crd!==c._t?(fbCr(c,pl,i),typeof M3!=="undefined"&&M3.rec?playText(c,pl).replace(/^(FOURTH DOWN, \w+! )?[^:]*\bagainst\b[^:]*: /,"$1"):playText(c,pl)):chK>=0?"Too close to call. The chains are coming out":null,null); fbFeed(c,i,u>=done&&!chH&&!driveFrame.inS); c._shownI=u>=done&&!chH&&!driveFrame.inS?i+1:i }
  // round 111 (Ian: a play by play in every sport, synced): each snap once it's over, by name; a kick or the drive's end once shown
  function fbFeedEnd(c,end){ if(!end||typeof hlFeedTick!=="function")return; hlFeedTick(()=>[{k:"fe|"+c.tm+"|"+c.q+"|"+c.kind+"|"+c.los+(c.rtd&&/TOUCHDOWN|PICK SIX/.test(end)?"|td":c.blk&&/ have it /.test(end)?"|b":""),m:c.ot?"OT":"Q"+c.q,team:c.rtd&&/TOUCHDOWN|PICK SIX/.test(end)?c.opp:c.tm,text:end,big:c.rtd&&/TOUCHDOWN|PICK SIX/.test(end)||c.kind==="td"||c.kind==="fg"&&!c.xp?"score":null}]) }
  function fbFeed(c,i,dn){ if(typeof hlFeedTick!=="function")return; hlFeedTick(()=>c.plays.slice(0,dn?i+1:i).map((pl,j)=>({k:"f|"+c.tm+"|"+c.q+"|"+c.start+"|"+j+"|"+c.plays.length,m:c.ot?"OT":"Q"+(c.bk&&c.bk.f&&c.pT?fbNow(c,{i:j,u:c.pT[j].snap})[0]:c.q),team:c.tm,text:playText(c,pl),big:pl.g>=20?"big":null}))) }
  /* how a side holds itself for the 3D view: set on the line before the snap, the lines blocking after it */
  const face3=(c,off)=>(fbLh(c)?Math.PI:0)+(off?0:Math.PI);
  function pose3(c,off,k,pre,live2){ if(!M3.rec)return; const a=Math.atan2(Math.sin(face3(c,off)),Math.cos(face3(c,off))); if(pre)m3Pose(off?(k>=6?"line":k===0?"under":"ready"):(k<4?"line":"ready"),a); else if(live2&&(off?k>=6:k<4))m3Pose("block",a) }
  const CTR=(()=>{ let b=6; OFF.forEach((p,k)=>{ if(k>=6&&Math.abs(p[1]-0.5)<Math.abs(OFF[b][1]-0.5))b=k }); return b })();
  const FB_VMAX=200, FB_VRUN=11;   // yards a play of the drive's clock at most (round 108); round 111: yards a game second (real time)
  const fbSet=c=>c.hail?c._hs||(c._hs=(O=>[O,fbHailD(O,100-c.los)])(fbHailO(c.rcv))):[OFF,DEF];
  /* the officials look at it again. In 3D the seconds themselves, slowly, from beside him (m3Review); drawn flat, the play once more at a fifth of its pace. Then the referee */
  function revFrame(x,W,H,c,t){ const say=0.55, q=c._q||(c._q=Object.assign({},c,{kind:c.of||"fum",base:c.of==="sl"?c.b0:c.base,dur:0,ck:null,bk:null,_quiet:1})), d3=typeof M3!=="undefined"&&M3.rec&&typeof m3Review==="function"; if(d3)m3Review(c); const on=t>=say;
    frame(x,W,H,q,d3||on?0.999:q.kind==="sl"?hlLerp(q.tE-2/(q.base/1000*1.387),q.tE,t/say):hlLerp(q.reveal-0.12-1.3/(q.base/1000),q.reveal-0.03,t/say)); if(typeof HL!=="undefined"&&HL.old!==1){ const inkS=c.inks[fbcOver(c.rv)?(c.home?1:0):(c.home?0:1)], end=on?fbcSay(c.rv,c.tm,c.opp):null; if(on&&typeof crMo==="function"){ const aS=c.home?0:1, k="rv|"+c.q+"|"+c.tm+"|"+c.start; if(fbcOver(c.rv))crMo(fbcSl(c.rv)?"stop":"take",1-aS,k); else crMo("big",aS,k) }
      hlCaption(x,W,H,fbTop(c,"Under review",{pos:c.home?0:1}),end,inkS); if(on)fbFeedEnd(c,end) } }
  /* a loose ball used to be somebody's a second and a half after it came out, and the caption gave it to him before he was on it. Now it bounces for longer, they go down on it from both sides, the officials pull them off, and only then is it said whose it is (31 December 2026, Ian: "On fumbles I'm not seeing proper recoveries at the moment?") */
  function fbLs(c){ if(frame.oldLs)return c; /* and since Ian, 31 December 2026 ("it's not clear there is a fumble"), the ball comes out to where nobody is, a man gets to it before the rest do, the words say it is loose, and it is shown again */ const b=c.base, lo=(c.reveal-0.12)*b, nb=lo+5300, k=b/nb; if(!frame.oldFm){ c._nr=1; c.win=[1.1,2.1]; c.rnm="" } c.fk=0.86*k; c.tl=(c.reveal-0.12)*k; c.reveal=(lo+3150)/nb; c.base=nb; return c }
  function frame(x,W,H,c,t){ c._t=t; if(c.kind!=="drive")fbTurn(c); const [OFF,DEF]=fbSet(c);
    if(c.kind!=="drive")endZones(x,W,H,c);
    if(c.kind==="drive")return driveFrame(x,W,H,c,t); if(c.kind==="rev")return revFrame(x,W,H,c,t);
    if(c.kind==="fg"||c.kind==="miss")return kickFrame(x,W,H,c,t);
    if(c.kind==="punt")return puntFrame(x,W,H,c,t);
    const tR=t, t9=c.kind==="fum"&&c.dbl?3200/7000*0.82:c.kind==="fum"&&c.rtd?3200/(3200+900+Math.min(99,c.los+c.len)*62)*0.82:2; if(t9<1)t=Math.min(0.82,t/t9*0.82);   /* a fumble run back: the play at its own pace, then the run */
    /* when he is hit: as the ball comes loose, or, where the officials are asked to look again, a moment before it: his knee is down just after the ball is out or just before it (60.8) */
    const rv3=!!c.rv&&c.kind==="fum", fumL=rv3?rvLag(c):0, tLs=c.tl!=null?c.tl:c.reveal-0.12, fumD=tLs-fumL/((c.dur||c.base)/1000);
    const sl3=c.kind==="sl", sf=(c.fk||c.f||0.86)/0.86, snap=rv3||sl3?c.sn:0.18*sf, throwT=0.5*sf, tEnd=rv3?fumD:sl3?c.tE:0.86*sf;   // (round 80: a pick with a return catches earlier)
    // the ball: snapped, then a drop and a throw, or a handoff and a run
    let bx,by,z=0;
    const qb=[c.los-5-(t>snap?Math.min(1,(t-snap)/(throwT-snap))*2:0),0.5];
    const carrierAt=s=>{ if(c.ss)return [hlLerp(c.los-(c._sg===false?1.5:5),c.los+c.len,hlEase(Math.min(1,s*2.2))),hlLerp(0.5,c.lane,hlEase(Math.min(1,s*1.4)))]; if(rv3){ /* away from the hand-off, and then at one pace to the spot the officials give him */ return [hlLerp(c.los-7,c.los+c.len,(s<0.3?s*s/0.6:s-0.15)/0.85),hlLerp(0.5,c.lane,hlEase(Math.min(1,s*2)))] } if(c.pass){ return [hlLerp(c.los-0.5,c.catchY,hlEase(s)),hlLerp(c.rcv===2?0.08:0.92,c.lane,hlEase(Math.min(1,s*1.4)))] }
      return [hlLerp(c.los-7,c.catchY,hlEase(s)),hlLerp(0.5,c.lane,hlEase(Math.min(1,s*2)))] };
    /* he goes on a yard after he is hit, and that is where he lies */
    const downAt=t=>{ const p=carrierAt(Math.max(0,Math.min(1,(fumD-snap)/(tEnd-snap)))); return [p[0]+1.1*(1-Math.exp(-4*Math.max(0,t-fumD)*(c.dur||c.base)/1000)),p[1]] };
    const runS=Math.max(0,Math.min(1,(t-snap)/(tEnd-snap)));
    if(fbMv()&&c.pass&&(c.kind==="td"||c.kind==="int"||c.kind==="conv"||c.kind==="downs"||sl3)&&!c._r3){ const sec=sl3?c.slA:Math.max(((c.dur||c.base)/1000)*(tEnd-snap),Math.min(9,1.9+(c.catchY-c.los+4)/8.2));
      c._r3=fbPass3(c,{key:c.tm+"|"+c.q+"|"+c.kind+"|"+c.los+"|"+c.len,los:c.los,O:OFF,D:DEF,j:c.rcv,hk:c.hail?-1:c.rcv===2?7:8,hail:c.hail?1:0,A:sec,g:c.catchY-c.los,con:ENGINE_V<34||!c.tm?null:(key=>fbkFits(c,OFF)?{n:c._cl.o,fl:0}:fbConPick(fbBook(c.tm,fbBk(c)),0,OFF,c.rcv,c.kind==="int"?c.catchY-c.los:fbAir(key,c.catchY-c.los,sec,c.rcv),((strHash("con|"+key)>>>0)%9973)/9973))(c.tm+"|"+c.q+"|"+c.kind+"|"+c.los+"|"+c.len),zn:c._cl?FBK_D[c._cl.d].zn:fbDBook(c.opp,fbDb(c)).z,how:c.kind==="int"?"int":"catch",at:c.kind==="int"||sl3?[c.catchY-c.los-(sl3?0.7:0),c.lane*FB_W]:null,sl:sl3?{T:FB_SLT,past:1.7}:null,td:c.kind==="td"}) }
    const R3=fbMv()&&c._r3||null, ts=R3?(t-snap)/(tEnd-snap)*R3.A:0;
    const j3=c.qbRun?0:1; if(fbMv()&&t>snap&&!c._l3){ const w=((c.dur||c.base)/1000)*(tEnd-snap), key=c.tm+"|"+c.q+"|"+c.kind+"|"+c.los+"|"+c.len, z={key,O:OFF,D:DEF,g:c.catchY-c.los,j:j3,mk:c.mk>=0?c.mk:null};
      if(R3){ const q=t=>{ const p=R3.offAt(0,t); return [p[0],fbTrue(p[1]/FB_W)] }; Object.assign(z,{A:R3.A,q,tT:R3.tT,ball:t=>{ const b=R3.ballAt(Math.min(t,R3.A)); return [b[0],fbTrue(b[1]/FB_W)] }}) }
      else if(!c.pass&&c.kind!=="fum"){ const A=Math.max(w,Math.min(9,0.9+(z.g+8)/7.6)), R=c._r=fbRun3({A,g:z.g,st:OFF[j3],lane:c.lane,q0:OFF[0][0],keep:c.qbRun,td:c.kind==="td"}); Object.assign(z,{A,run:1,full:1,car:R.at,yL:R.yL,keep:R.tH,tk:c.kind==="td"?-1:fbTk(key,z.g,R.yL)}) }
      else Object.assign(z,{A:w},c.ss?{q:t=>{ const p=carrierAt(Math.min(1,t/w)); return [p[0]-c.los,fbTrue(p[1])] },tT:w*0.9}:c.pass?{q:t=>[-5-2*Math.min(1,t/w*(tEnd-snap)/(throwT-snap)),0],tT:w*(throwT-snap)/(tEnd-snap)}:{run:1,car:t=>{ const p=carrierAt(Math.min(c.kind==="fum"?Math.max(0.05,(fumD-snap)/(tEnd-snap)):1,t/w)); return [p[0]-c.los,fbTrue(p[1])] },yL:fbTrue(c.lane)});
      c._l3=fbLine3(c,z) }
    const L3=fbMv()&&t>snap&&c._l3||null, t3=L3?(t-snap)/(tEnd-snap)*L3.A:0, at3=id=>{ const p=L3.at(id,t3); return [c.los+p[0],p[1]] }, run3=L3&&c._r?(p=>[c.los+p[0],fbFlat(p[1])])(c._r.at(Math.min(t3,L3.A))):null, give3=run3&&!c.qbRun&&t3<c._r.tG;
    if(t<snap){ bx=c.los; by=0.5 }
    else if(c.pass){ if(t<throwT){ bx=qb[0]; by=0.5 } else { const s=Math.min(1,(t-throwT)/(tEnd-throwT-0.08)); const tg=carrierAt(Math.min(1,runS+0.05)); bx=hlLerp(qb[0],tg[0],s); by=hlLerp(0.5,tg[1],s); z=Math.sin(Math.min(1,s)*Math.PI)*0.05 } }
    else{ const p=give3?[c.los-5,0.5]:run3||carrierAt(runS); bx=p[0]; by=p[1] }
    const off=OFF.map((p,i)=>{ let yd=c.los+p[0], y=p[1];
      if(t>snap){ if(run3&&i===j3)return run3; if(run3&&i===0)return [c.los-5,0.5]; if(c.ss){ if(i===0)return t>fumD?downAt(t):carrierAt(runS); if(i===1)return [c.los-hlLerp(5,3.2,hlEase(Math.min(1,runS*3))),0.5+(OFF[1][1]<0.5?-0.045:0.045)]; if(i<6)return [c.los+p[0]+((c.dur||c.base)/1000)*Math.max(0,t-snap)*(i%2?5.8:4.6),hlLerp(p[1],i%2?p[1]:0.5,runS*0.3)] } if(i===0)return c.qbRun?carrierAt(runS):qb; if(c.pass&&i===c.rcv){ const q=carrierAt(runS); return q }
        if(c.kind==="fum"&&!c.pass&&i===1&&t>fumD)return downAt(t); /* (after the line below, this was never reached: every fumbler ran on five metres without the ball. 28 December 2026) */
        if(!c.pass&&i===1){ return c.qbRun?[c.los-6,0.5+0.1]:carrierAt(runS) }
        if(i>=6){ yd+=runS*1.5 } else if(i>=2){ yd+=runS*Math.min(18,c.len*0.7); y=hlLerp(y,0.5,runS*0.2) } }
      return [yd,y] });
    const def=DEF.map((p,i)=>{ let yd=c.los+p[0], y=p[1]; if(t>snap){ const k=i<4?0.15:0.45*runS; yd=hlLerp(yd,bx,k*0.6); y=hlLerp(y,by,k) } return [yd,y] });
    if(R3&&t>snap){ const q=ts<R3.tT?R3.offAt(0,ts):R3.ballAt(Math.min(ts,R3.A)), v=fbUn(c.los,q); bx=v[0]; by=v[1]; z=0; for(let k=0;k<6;k++)off[k]=fbUn(c.los,R3.offAt(k,Math.min(ts,R3.A))); if(ts>=R3.tT){ fbHint3(R3,ts,q); if(fbFlat2())z=fbLift(R3,ts) } }
    fbTrench(off,def,c.los,t<=snap,runS,!c.pass,bx,by);
    if(R3&&t>snap)for(let k=4;k<11;k++)def[k]=fbUn(c.los,R3.defAt(k,Math.min(ts,R3.A)));
    if(L3){ const all=L3.full; for(let k=all?1:6;k<11;k++)if(k!==j3)off[k]=at3("o"+k); for(let k=0;k<(all?11:4);k++)def[k]=at3("d"+k) }
    // round 80: pursuit (Ian: nobody chased a breakaway): once the ball is in the runner's hands the back seven take
    // angles on him and end a few yards behind, the deep men closest
    if((c.kind==="td"||c.kind==="conv")&&!R3&&!(L3&&L3.full)&&t>(c.pass?throwT:snap)){ const q=carrierAt(runS), w=hlEase(Math.min(1,(t-(c.pass?throwT:snap))/(tEnd-(c.pass?throwT:snap))))*0.9;
      for(let i=4;i<11;i++){ const gap=(i>=9?1.0:i>=7?1.7:2.5)+(i%3)*0.5+(c.len>25?0.8:0); def[i]=[hlLerp(def[i][0],q[0]-gap,w),hlLerp(def[i][1],q[1]+(i%2?0.06:-0.06)*(1-w*0.5),w)] } }
    // a contested ball: the corner on the receiver's hip the whole way (round 70: Ian, too many blown coverages)
    if(c.pass&&c.tight&&t>snap&&c.kind!=="int"&&!R3){ const j=c.rcv===2?7:8, q=carrierAt(runS), lag=0.9+0.6*Math.sin(runS*5); def[j]=[q[0]-lag,q[1]+(c.rcv===2?0.035:-0.035)] }
    let F3=null, DB=null;
    // a fumble: the carrier is hit, the ball comes loose, a defender falls on it
    if(c.kind==="fum"&&t>tLs){ const hit=c.pass?carrierAt(Math.min(1,(fumD-snap)/(tEnd-snap))):downAt(tLs), u=Math.min(1,(t-tLs)/(c.tl!=null?1750/c.base:0.3)), ho=1-(1-u)*(1-u), j=c.rcv===2?5:6, far=c.tl!=null&&!frame.oldFm; if(far&&!c._lz){ /* where there is most room */ let bq=-1, L=[hit[0]+3,hit[1]]; for(let n=0;n<14;n++){ const a=n/14*Math.PI*2, q=[hit[0]+Math.cos(a)*4.6,hit[1]+Math.sin(a)*5.2/53.3]; if(q[0]<2||q[0]>98||q[1]<0.06||q[1]>0.94)continue; let m=9; off.concat(def).forEach((p,i)=>{ if(Math.hypot(p[0]-hit[0],(p[1]-hit[1])*53.3)<1.6)return; m=Math.min(m,Math.hypot(p[0]-q[0],(p[1]-q[1])*53.3)) }); m+=(n*7%5)*0.05; if(m>bq){ bq=m; L=q } } Object.defineProperty(c,"_lz",{value:L,writable:true,configurable:true,enumerable:false}) }
      if(far){ bx=hlLerp(hit[0],c._lz[0],ho)+Math.sin(u*11)*0.25*(1-u); by=hlLerp(hit[1],c._lz[1],ho)+Math.sin(u*8)*0.008*(1-u) } else { bx=hit[0]+ho*(c.rv?2.2:4.5); by=hit[1]+ho*(hit[1]<0.5?0.07:-0.07)*(c.rv?0.5:1)+Math.sin(u*9)*0.012 } z=Math.abs(Math.sin(u*Math.PI*3))*(typeof M3!=="undefined"&&M3.rec?0.0042:0.012)*(1-u); { const uj=far?hlEase(Math.max(0,Math.min(1,(u-0.16)/0.68))):Math.min(1,u*1.4); def[j]=[hlLerp(def[j][0],bx,uj),hlLerp(def[j][1],by,uj)] } F3=typeof M3!=="undefined"&&M3.rec&&!frame.old?{j,u}:null }
    /* who knocks it out (24 December 2026, Ian: forced fumbles): the nearest of them gets there as the ball comes loose, a fist on it and a shoulder in him; then everybody near goes down on it */
    if(c.kind==="fum"&&fbMv()&&!frame.old){ const tF=tLs, dur=(c.dur||c.base)/1000, lead=0.55/dur, j=c.rcv===2?5:6; const fm=c.ss?0:1; if(t>fumD&&t<=tF){ bx=off[fm][0]; by=off[fm][1] } if(t>fumD-lead){ const at=[off[fm][0],off[fm][1]], dd=(p,x,y)=>Math.hypot(p[0]-x,(p[1]-y)*53.3); if(c._fh==null){ let bd=1e9, h=4; def.forEach((p,i)=>{ if(i===j||i<2&&!c.ss)return; const e=dd(p,at[0],at[1]); if(e<bd){ bd=e; h=i } }); Object.defineProperty(c,"_fh",{value:h,writable:true,configurable:true,enumerable:false}) }
      const h=c._fh, w=hlEase(Math.min(1,(t-fumD+lead)/lead)), sd=def[h][1]<at[1]?-1:1; def[h]=[hlLerp(def[h][0],at[0]+0.75,w),hlLerp(def[h][1],at[1]+sd*0.006,w)]; if(!F3)F3={u:0}; F3.h=h; F3.s=(t-tF)*dur; if(F3.s>=0&&F3.u<1&&typeof M3!=="undefined"&&M3.rec&&M3.hint)M3.hint.ls=F3.s; F3.pile=[];
      if(t>tF){ const w2=hlEase(Math.max(0,Math.min(1,c.tl!=null&&!frame.oldFm?((t-tF)*c.base-900)/1500:(t-tF)/(c.tl!=null?1500/c.base:0.34)))), near=(A,skip,n)=>A.map((p,i)=>[dd(p,bx,by),i]).filter(x=>!skip.includes(x[1])).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]); if(!c._fp)Object.defineProperty(c,"_fp",{value:[near(off,[0,1],c.tl!=null?3:2),near(def,[h,j],c.tl!=null?3:2)],writable:true,configurable:true,enumerable:false});
        [[off,c._fp[0],1],[def,c._fp[1],0]].forEach(([A,L,o])=>L.forEach((i,q)=>{ const an=(o?0.4:2.6)+q*1.5, to=[bx+Math.cos(an)*(1.0+0.25*q),by+Math.sin(an)*0.02]; A[i]=[hlLerp(A[i][0],to[0],w2*0.95),hlLerp(A[i][1],to[1],w2*0.95)]; F3.pile.push([o,i,q]) })); if(c.tl!=null){ /* and nobody else stands over it: they step back and let them dig */ const w9=hlEase(Math.max(0,Math.min(1,(F3.s-(frame.oldFm?0.35:0.9))/0.9))); [[off,1],[def,0]].forEach(([A,o])=>A.forEach((p,i)=>{ if(!o&&i===j||F3.pile.some(z=>z[0]===o&&z[1]===i))return; const dx=p[0]-bx, dy=(p[1]-by)*53.3, m=Math.hypot(dx,dy)||0.1; if(m<4.2){ /* up the field or to the side, not between it and the lens */ const e=(4.2-m)*w9, ux=dx/m, uy=dy/m; A[i]=[p[0]+ux*e+(dx<0?1.2*w9:0),p[1]+(uy+(dy<0?-0.5:0.5))*e/53.3] } })) } } } }
    // a pick: the nearest defensive back jumps the route and takes it the other way
    if(c.kind==="int"&&t>throwT){ const tg=carrierAt(Math.min(1,runS+0.05)), j=c.rcv===2?7:8, s=Math.min(1,(t-throwT)/(tEnd-throwT));
      if(R3){ if(t>tEnd){ const w=Math.exp(-(t-tEnd)*(c.dur||4000)/300), a=fbUn(c.los,R3.defAt(j,R3.A)); R3.hx=[(a[0]-tg[0]-0.8)*w,(a[1]-tg[1])*w] } } else def[j]=[hlLerp(def[j][0],tg[0]+0.8,hlEase(s)),hlLerp(def[j][1],tg[1],hlEase(s))];
      if(t>tEnd){ const u9=(t-tEnd)/(1-tEnd), u=c.dbl?Math.min(1,u9/0.56):u9, run=c.ret!=null?c.ret+(c.rtd?6:c.dbl?4.3:0) /* knocked loose, it bounces four yards back towards where it is recovered */:12, gu=(v=>v<0.24?v*v/0.4224:(v-0.12)/0.88), eu=c.rn9?gu(Math.min(1,c.retEnd>0&&c.retEnd<100?u/0.82:u)):hlEase(u), cy=tg[0]+0.8-eu*run, cyl=hlLerp(tg[1],0.5,eu*0.5); def[j]=R3?[cy+R3.hx[0],cyl+R3.hx[1]]:[cy,cyl]; bx=def[j][0]; by=def[j][1]; z=0;
        // round 80: the passing side gives chase, his own men run with him
        if(c.ret!=null){ off.forEach((p,i)=>{ const k=u*(i<2||i>=6?0.35:0.6)*(c.rtd?1.35:1); off[i]=[hlLerp(p[0],cy+2+(c.rtd?1.4:0)+(i%4)*1.2,k),hlLerp(p[1],cyl+((i%3)-1)*0.09,k)] });
          def.forEach((p,i)=>{ if(i!==j){ const k=u*0.3; def[i]=[hlLerp(p[0],cy-2-(i%3)*1.5,k),hlLerp(p[1],cyl+((i%2)?0.14:-0.14),k)] } })
          /* round 99 (Ian: "not clear that a player gets tackled"): a man from the passing side cuts across, meets him where he
             is downed and brings him down: the quarterback on a long return (he is the last man back), the intended receiver
             on a short one. Not on a return to the end zone. */
          if(c.retEnd>0&&c.retEnd<100){ const endY=tg[0]+0.8-run, dN=i=>Math.hypot(off[i][0]-endY,(off[i][1]-0.5)*53.3), ti=run>12?0:run<4?(c._tn!=null?c._tn:(c._tn=[c.rcv,1,2,3,4,5].reduce((a,b)=>dN(b)<dN(a)-2?b:a))):c.rcv /* a pick that goes nowhere: whoever is nearest, or he covered eight yards in a step */, meet=0.82, from=(c._it=ti,off[ti]), v=Math.min(1,u/meet);
            off[ti]=u<meet?(g=>[hlLerp(from[0],endY-0.9,g),hlLerp(from[1],cyl,g)])(fbFlat2()?v:hlEase(v)):[cy-0.55,cyl+0.01];
            c._tk=u>=meet?ti:-1; if(c.dbl)c._dt=ti; if(c.dbl&&u9>0.5)dblOut(off,def,cy,cyl,(u9-0.5)/0.5,[ti],j) } } } }
    /* two turnovers on one play: it is knocked loose as he goes down, bounces away from everybody, and one of the side that started with it is on it */
    function dblOut(off,def,X,Y,v,no,j){ const s=v*((c.dur||c.base)/1000)*(c.kind==="int"?(1-tEnd)*0.5:(1-t9)*0.45), e=1-Math.exp(-s*1.9), sd=Y<0.5?1:-1; bx=X+0.6+2.9*e; by=Y+sd*0.055*e; z=s<1.15?(0.012+0.05*Math.abs(Math.cos(s*5.2))*Math.exp(-s*1.7))*(M3.rec?0.9:1):0;
      if(c._dr==null){ let bd=99; c._dr=1; off.forEach((p,i)=>{ if(no.includes(i))return; const m=Math.hypot(p[0]-bx,(p[1]-by)*53); if(m<bd){ bd=m; c._dr=i } }) } const i=c._dr, k=hlEase(Math.max(0,Math.min(1,(s+0.15)/1.2))); off[i]=[hlLerp(off[i][0],bx+0.35,k),hlLerp(off[i][1],by,k)];
      let g=-1, gd=99; def.forEach((p,q)=>{ if(q===j)return; const m=Math.hypot(p[0]-bx,(p[1]-by)*53); if(m<gd){ gd=m; g=q } }); if(g>=0)def[g]=[hlLerp(def[g][0],bx-1.1,k*0.8),hlLerp(def[g][1],by-sd*0.01,k*0.8)]; DB={s,i,own:s>1.1} }
    if(c.kind==="fum"&&c.dbl&&tR>t9){ const u=(tR-t9)/(1-t9), j=c.rcv===2?5:6, x0=bx, y0=by, v=Math.min(1,u/0.55), X=x0-(x0-c.spt+3.5) /* it bounces on from his hands to where it is recovered */*(v<0.3?v*v/0.6:(v-0.15)/0.85), Y=hlLerp(y0,y0<0.5?0.36:0.64,hlEase(v)); if(F3)F3.pile=[];
      off.forEach((p,i)=>{ const k=hlEase(Math.min(1,u*2))*(i>5||i===1?0.35:0.7), g=2.4+(i%4)*1.7; off[i]=[hlLerp(p[0],X+g,k),hlLerp(p[1],Y+((i%3)-1)*0.06,k)] }); def.forEach((p,i)=>{ if(i===j)return; const k=hlEase(Math.min(1,u*1.4))*0.4; def[i]=[hlLerp(p[0],X+1.5+(i%3)*2.4,k),hlLerp(p[1],Y+((i%2)?0.1:-0.1),k)] });
      const k9=hlEase(Math.max(0,Math.min(1,(u-0.2)/0.3))); off[3]=[hlLerp(off[3][0],X-0.8,k9),hlLerp(off[3][1],Y,k9)]; def[j]=[X,Y]; bx=X-0.2; by=Y; z=0; c._tk=u>0.46?3:-1; c._dt=3; if(F3){ F3.u=2; F3.run=1 } if(u>0.55)dblOut(off,def,X,Y,(u-0.55)/0.45,[3],j) }
    /* a fumble run back: he has it on the bounce and goes; the nearest of the side that lost it chase, his own run with him */
    if(c.kind==="fum"&&c.rtd&&tR>t9){ const u=(tR-t9)/(1-t9), j=c.rcv===2?5:6, x0=bx, y0=by, X=hlLerp(x0,-6,u<0.12?u*u/0.24:(u-0.06)/0.94), Y=hlLerp(y0,y0<0.5?0.26:0.74,hlEase(Math.min(1,u*1.4))); if(F3)F3.pile=[];
      off.forEach((p,i)=>{ const k=hlEase(Math.min(1,u*1.6))*(i>5||i===1?0.45:0.8), g=2.6+(i%4)*1.9; off[i]=[hlLerp(p[0],X+g,k),hlLerp(p[1],Y+((i%3)-1)*0.06,k)] }); def.forEach((p,i)=>{ if(i===j)return; const k=hlEase(Math.min(1,u*1.4))*0.45; def[i]=[hlLerp(p[0],X+1.5+(i%3)*2.4,k),hlLerp(p[1],Y+((i%2)?0.1:-0.1),k)] });
      def[j]=[X,Y]; bx=X-0.2; by=Y; z=0; if(F3){ F3.u=2; F3.run=1 } }
    /* the scoring play's missed tackle: he comes across, goes for his legs and gets nothing (fbMeet) */
    let mk3=null; if(c.kind==="td"&&c.mk>=0&&fbMv()&&!frame.oldMk&&(R3||L3&&c._r)&&t>snap){ const cj=c.pass?c.rcv:j3, A=R3?R3.A:L3.A, now=R3?ts:t3, dk=c.mk;
      if(c._mt===undefined){ const car=R3?u=>{ const p=R3.offAt(cj,u); return [p[0],fbTrue(p[1]/FB_W)] }:u=>c._r.at(u), man=u=>{ if(R3&&dk>=4){ const p=R3.defAt(dk,u); return [p[0],fbTrue(p[1]/FB_W)] } const p=c._l3.at("d"+dk,u); return [p[0],fbTrue(p[1])] }; Object.defineProperty(c,"_mt",{value:fbMeet(car,man,R3?R3.tC+0.55:1.5,A-1.1),writable:true,configurable:true,enumerable:false}) }
      if(c._mt){ mk3={m:c._mt,s:now-c._mt.t}; { const w=fbMeetW(c._mt,now), y=[c.los+c._mt.to[0],fbFlat(fbWide(c._mt))]; def[dk]=[hlLerp(def[dk][0],y[0],w),hlLerp(def[dk][1],y[1],w)] } const cw=fbCutW(c._mt,now); if(cw>0){ const y0=off[cj][1], y1=fbFlat(fbTrue(y0)-c._mt.sd*FB_CUT*cw); off[cj]=[off[cj][0],y1]; if(!R3||ts>=R3.tC)by+=y1-y0 } } }
    /* round 114 (Ian: celebrations): after a touchdown the scorer runs on to the back of the end zone and the nearest
       of his team-mates get to him; the ball goes with him. Drawing only (the clip's last seventh). */
    let cheer=-1, cu=0;
    if(fbFlat2()&&t>snap&&t<tEnd)fbApart(off,def,c.pass?c.rcv:c.qbRun?0:1,c,t*(c.dur||c.base)/1000);
    if(c.kind==="td"&&t>tEnd){ cu=Math.min(1,(t-tEnd)/(1-tEnd)); cheer=c.pass?c.rcv:c.qbRun?0:1; const s0=off[cheer], e=hlEase(cu), sp=[Math.min(108.5,Math.max(s0[0],101)+3*e),hlLerp(s0[1],0.5,e*0.25)];
      off[cheer]=sp; bx=sp[0]; by=sp[1]; z=0;
      off.map((p,i)=>[Math.hypot(p[0]-sp[0],(p[1]-sp[1])*53),i]).filter(([d,i])=>i!==cheer).sort((a,b2)=>a[0]-b2[0]).slice(0,4)
        .forEach(([d,i],q)=>{ const ang=q*Math.PI/2+0.6, tg=[sp[0]+Math.cos(ang)*1.4,sp[1]+Math.sin(ang)*0.03]; off[i]=[hlLerp(off[i][0],tg[0],e*0.85),hlLerp(off[i][1],tg[1],e*0.85)] }) }
    if(fbFlat2()){ fbCap(off,def,c,t*(c.dur||c.base)/1000,bx,by,c.pass?c.rcv:c.qbRun?0:1); fbIn(off); fbIn(def) }
    const r=Math.max(4.5,W/100), ink=c.inks[c.home?0:1], dink=c.inks[c.home?1:0], oN=fbTdNums(c);
    const tag=i=>c.kind==="int"&&t>tEnd&&c._tk===i?"TACKLE":!(c.kind==="int"&&t>tEnd)&&t>snap&&((c.pass&&i===c.rcv&&t>=throwT)||(!c.pass&&i===(c.qbRun?0:1) /* he keeps it: his name was over the back beside him */)||(c.pass&&i===0&&t<throwT))?(c.kind==="td"&&t>tEnd&&c.who?c.who:typeof M3!=="undefined"&&M3.rec&&(i===0&&c.onm&&c.onm[0]||i>0&&c.kind==="td"&&c.who||c.onm&&c.onm[i])||["QB","RB","WR","WR"][i]):"";   // round 120 (Ian: the scorer was ringed from the snap, so you knew): the receiver lights up when the ball is thrown to him
    /* round 151: the scoring play's own missed tackle, drawn on the man the record names (c.mk). Without this
       the touchdown carried the fact in its record and showed nothing on the pitch, so the box score and the
       feed named a man the player never saw beaten. It is drawn while the carrier is running away from him,
       after the catch or the handoff and before he reaches the end zone. */
    c._k3=c._k3||"t"+(frame._n=(frame._n||0)+1);
    /* at home, one in four takes it to the people: over to the wall behind the end zone and up into the front row (30 December 2026) */
    let LEAP=null; if(cheer>=0&&c.home&&cu>=0.93&&M3.rec&&!M3.q&&M3.world&&typeof FBU==="function"&&FBU("leap",c.tm+"|"+c.start+"|"+(c.nm||""))<0.25){ const st=m3Stop("leap|"+c.start,4700); if(st>=0){ const w=M3.world, C=w.C, X=C.len/2+C.stand[0], z0=5.5, lp9=fbLh(c)?-1:1, inv=(x9,z9)=>{ const px=x9/w.mx+w.W/2, py=(z9+w.oz)/w.my, X9=(px/W-PADX)/(1-2*PADX), Y9=(py/H-PADY)/(1-2*PADY); return [px,py] }; LEAP={st,hero:inv(lp9*(X-Math.max(0.42,9.6-6.6*st)),z0-Math.max(0,1.35-st)*1.4),pal:[inv(lp9*(X-Math.max(2.1,12.4-6*st)),z0+1.5),inv(lp9*(X-Math.max(2.5,13.6-5.8*st)),z0-1.7)]}; m3Hint({cutk:"leap|"+c.start,leap:{t:st,x:lp9*X,z:z0}}) } }
    const own3=t<=snap?CTR:DB?(DB.own?DB.i:-1):c.kind==="int"&&t>tEnd?100+(c.rcv===2?7:8):c.kind==="fum"&&t>tLs?(F3&&F3.u>=1?100+F3.j:-1):cheer>=0?cheer:c.pass?(R3?ts<R3.tT?0:R3.how==="catch"&&ts>=(R3.jg||R3.tC)?c.rcv:-1:t<throwT?0:t>tEnd-0.08?(c.kind==="int"?-1:c.rcv):-1):c.qbRun||give3?0:1;
    const mkOn=mk3?mk3.s>-0.45&&t<tEnd:c.mk!=null&&c.mk>=0&&t>(c.pass?throwT:snap)+0.08&&t<tEnd;
    const dtag=i=>mkOn&&i===c.mk?"MISSED TACKLE":(c.kind==="int"&&t>tEnd&&i===(c.rcv===2?7:8)?"INT":"");   // round 80: the man running it back
    const tl3=sl3&&R3?ts-R3.tC:-9;
    /* once it is loose nobody goes on blocking: the linemen in the pile stood up in their stances and never went down */
    const free9=c.tl!=null&&F3&&F3.s>0.1?(o,i)=>F3.s>0.6||F3.pile.some(z=>z[0]===o&&z[1]===i):null;
    def.forEach((p,i)=>{ const [px,py]=P(W,H,c,p[0],p[1]); hlDot(x,px,py,r,dink,"rgba(0,0,0,.6)",dtag(i),c.defN?{num:c.defN[i]}:null); if(L3&&cheer<0&&!(c.kind==="int"&&t>tEnd)&&!(free9&&free9(0,i)))pose3L(L3,c,0,i,t3); else pose3(c,0,i,t<=snap,t<tEnd); if(R3&&(i===R3.hk||R3.lp&&R3.lp.includes(i))&&t>snap&&cheer<0)m3Part("d"); if(own3===100+i)m3Own(); if(c.kind==="int"&&c._tk>=0&&own3===100+i&&!frame.oldInt)m3Ev("fall",c._k3+"|if"); if(mkOn&&i===c.mk&&c._k3)m3Ev("tackle",c._k3+"|m"); if(F3&&F3.s>-0.03-fumL){ if(i===F3.h){ m3Ev("punch",c._k3+"|pn"); m3Ev("tackle",c._k3+"|ft") } if(i===F3.j&&F3.u>(c.tl!=null&&!frame.oldFm?0.66:0.72))m3Ev("smother",c._k3+(c.tl!=null?"|L|sm":"|sm")); if(F3.s>(c.tl!=null&&!frame.oldFm?1.9:0.75)&&F3.pile&&F3.pile.some(z=>!z[0]&&z[1]===i&&(!z[2]||c.tl!=null&&F3.s>0.4*z[2]-0.4+0.95)))m3Ev("smother",c._k3+(c.tl!=null?"|L|s":"|s")+i) } });
    const palI=LEAP?[0,1,2,3,4,5].filter(i=>i!==cheer).slice(1,3):[]; off.forEach((p,i)=>{ let [px,py]=P(W,H,c,p[0],p[1]); if(LEAP){ const L=i===cheer?LEAP.hero:palI.includes(i)?LEAP.pal[palI.indexOf(i)]:null; if(L){ px=L[0]; py=L[1] } } hlDot(x,px,py,r,ink,"rgba(0,0,0,.6)",tag(i),oN?{num:oN[i]}:null); if(LEAP&&(i===cheer||palI.includes(i))){ m3Pose(i===cheer?"leap":LEAP.st>1.9?"hrj":null,LEAP.st); if(own3===i)m3Own(); return } if(L3&&cheer<0&&!(c.kind==="int"&&t>tEnd)&&!(free9&&free9(1,i)))pose3L(L3,c,1,i,t3); else pose3(c,1,i,t<=snap,t<tEnd); if(R3&&t>snap&&cheer<0&&(i===R3.j||i>0&&i<6&&t<tEnd))m3Part(i===R3.j?"t":"r"); if(own3===i)m3Own(); if(c.kind==="int"&&t>tEnd&&!frame.oldInt){ if(i===c._it&&!c.rtd)m3Tkr(); if(c._tk===i)m3Ev("tackle",c._k3+"|it") } if(DB&&DB.i===i&&DB.s>0.95)m3Ev("smother","dbl"+c.q+"|"+c.los+"|"+c.kind); if(mkOn&&c._k3&&i===(c.pass?c.rcv:c.qbRun?0:1))m3Ev("beat",c._k3+"|b"); if(i===c.rcv&&tl3>-0.12){ m3Ev("toe",c._k3+"|toe|"+c.mg.toFixed(3)+"|"+(c.one?1:0)); if(tl3>(c.one?0.5:0.72))m3Ev("fall",c._k3+"|ff") } if(F3&&F3.s>0.02-fumL){ if(i===(c.ss?0:1))m3Ev("fall",c._k3+"|ff"); else if(F3.s>(c.tl!=null&&!frame.oldFm?1.9:0.62)&&F3.pile&&F3.pile.some(z=>z[0]&&z[1]===i&&(!z[2]||c.tl!=null&&F3.s>0.4*z[2]-0.4+1.05)))m3Ev("smother",c._k3+(c.tl!=null?"|L|o":"|o")+i) } });
    { const D9=(c.dur||c.base)/1000, z9=c.kind==="int"&&c.ret!=null&&c.ret>3&&t>tEnd?(t-tEnd)*D9:c.kind==="fum"&&(c.rtd||c.dbl)&&tR>t9?(tR-t9)*D9-0.25:0; m3Hint({los:1,kn:1,dir:fbLh(c)?-1:1,pre:t<=snap,trn:z9>0?z9:0}); if(c.tl!=null&&F3&&F3.s>0)m3Hint(Object.assign({clo:frame.oldFm?F3.s:Math.max(0.01,(F3.s-0.35)*0.6)},F3.s>1.5?{pil:[F3.s-1.5,0]}:{})) }
    const [qx,qy]=P(W,H,c,bx,by); hlBall(x,qx,qy,r*0.55,z*W,null,{kind:"oval",fill:"#8A5428",ring:"#2a1406"});
    if(cheer>=0&&!LEAP){ const [cx,cy]=P(W,H,c,off[cheer][0],off[cheer][1]); hlCheer(x,cx,cy,r,ink,cu) }
    const top=`${c.ot?"Overtime":"Q"+c.q} \u00b7 ${c.tm} ball`;   // round 67: no "12 yards out" before it's done
    const te=c.kind==="fum"?c.reveal:tEnd;
    if(c.tl!=null&&!c.rv&&!frame.oldFm&&typeof m3Cue==="function")m3Cue(c,t>=tLs,t>=0.965);
    const end=c.tl!=null&&!c.rv&&!frame.oldFm&&F3&&F3.s>0.1&&t<te?"THE BALL IS LOOSE!":t>=te&&c.two?(c.good?"TWO-POINT CONVERSION IS GOOD!":"NO GOOD! The two-point try is stopped")
      :sl3?(t>=te?(c.rv.k==="in"?"Ruled a catch, in bounds":"Ruled out of bounds, incomplete"):null)
      :t>=te&&c.saf?"SAFETY! Put down in his own end zone"
      :c.rtd&&(c.kind==="int"&&t>=0.94||c.kind==="fum"&&tR>=0.96)?(c.kind==="int"?`PICK SIX!${c.who?" "+c.who:""} goes ${c.ret} yards`:`TOUCHDOWN! ${c.who?c.who+" takes":"Taken"} the fumble back ${Math.min(99,c.los+c.len)} yards`)
      :c.dbl&&DB&&DB.s>0.1?(DB.own?`AND HE FUMBLES IT! ${c.tm} have it back`:"AND HE FUMBLES! The ball is loose"):t>=te&&c.kind==="conv"?`FIRST DOWN! ${c.len} yards on fourth and ${c.togo}`:t>=te&&c.kind==="int"&&c.ret!=null&&t>=0.97?`INTERCEPTED!${c.who?" "+c.who+",":""} ${c.ret?"returned "+c.ret+" yard"+(c.ret===1?"":"s"):"no return"}`:t>=te&&c.kind==="downs"?`STOPPED! ${c.len?c.len+" yard"+(c.len===1?"":"s")+",":"No gain,"} ${c.togo} needed`:t>=te?(c.kind==="int"?`INTERCEPTED!${c.who?" "+c.who:""}`:c.kind==="fum"?(c.rv&&c.rv.k==="down"?"Ruled down, and the ball is out":`${c.ss?"STRIPPED IN THE POCKET!":"FUMBLE!"}${c.who?" Recovered by "+c.who:""}`):`TOUCHDOWN! ${c.who?c.who+", ":""}${c.len}-yard ${c.hail?"Hail Mary":c.pass?"pass":"run"}${c.pass&&c.who&&c.onm&&c.onm[0]?" from "+c.onm[0]:""}`):null;
    if(c.kind==="downs"||c.kind==="conv"){ const [mx,my]=P(W,H,c,Math.min(99.5,c.los+c.togo),0), [mx2,my2]=P(W,H,c,Math.min(99.5,c.los+c.togo),1); x.save(); x.strokeStyle="#F2D24B"; x.lineWidth=2; x.beginPath(); x.moveTo(mx,my); x.lineTo(mx2,my2); x.stroke(); x.restore() }   // the line to gain
    if(end&&!c._quiet&&typeof crMo==="function"){ const aS=c.home?0:1, kk="e|"+c.q+"|"+c.tm+"|"+c.start+"|"+c.kind+(c.two?"2":""); if(c.rtd&&/PICK SIX|TOUCHDOWN/.test(end))crMo("goal",1-aS,kk+"|td"); else if(c.two)crMo(c.good?"big":"stop",c.good?aS:1-aS,kk,1.1); else if(c.rv&&c.rv.k==="down")crMo("nice",1-aS,kk); else if(c.saf||c.kind==="int"||c.kind==="fum"||c.kind==="downs")crMo("take",1-aS,kk); else if(c.kind==="conv")crMo("big",aS,kk); else if(sl3)crMo(c.rv.k==="in"?"big":"stop",c.rv.k==="in"?aS:1-aS,kk); else crMo("goal",aS,kk) }
    if(c.rv&&!c._quiet&&t>0.96&&typeof m3RvKeep==="function")m3RvKeep(c);
    if(!c._quiet)hlCaption(x,W,H,fbTop(c,top,{pos:c.home?0:1}),end,c.kind==="int"||c.kind==="fum"||c.kind==="downs"?dink:ink); if(!c._quiet)fbFeedEnd(c,end);
  }
  /* round 101: the drive up to a call, before it's asked (core hlLeadUpStart): a fourth down's drive to the fourth down
     (the drive pushed after the answer starts from the same numbers, so its plays begin with these), or a touchdown's
     drive and the touchdown before the two-point call. The drive isn't in the record yet: it's drawn as it will be. */
  /* a snap somebody is being asked about, whatever is being watched; with U, whether one he has called is in what is still to be seen */
  function called(L,r,U){ const st=L&&L.eng; if(!st||!st.pend||!st.pend.D||typeof fbkOn!=="function"||!fbkOn()||!/^(snap|snapd|fourth)$/.test(st.stage||""))return false; if(!U)return st.pend.D.plays.some(p=>p[9])||/^snap/.test(st.stage); const z=L.leadShown, k=z&&z.n===U.key.n&&z.start===U.key.start?z.k:0; return st.pend.D.plays.slice(k).some(p=>p[9]) }
  /* a call made before the first snap of a drive that begins with a kickoff: the kick is seen first, then you are asked (Ian, 31 December 2026: "The play selection towards the end of the game should come after the kickoff"). Where it comes down is settled before the call is */
  const koSeen=(L,d)=>{ const K=typeof live!=="undefined"&&live&&L===live&&live.koShown; return !!(K&&K.n===d.n&&K.home===!!d.home) };
  function koFirst(L,r){ const st=L&&L.eng, P=st&&st.pend, g=st&&st.stage; if(!P||!r||!r.ask||r.ask.k==="prep"||ENGINE_V<34||!/^(strategy|atk|fbread|rest|hurt|snap|snapd)$/.test(g||"")||/^snap/.test(g)&&!(P.D&&!P.D.ot&&!P.D.plays.length))return null; const s0=P.start!=null?P.start:st.startHold, q=P.q; if(s0==null||!(q<5))return null;
    const d={home:g==="snapd"?!!P.home:(r.side==="home")===(g!=="atk"),q,start:s0,n:st.i+1,kind:"LEAD",pts:0,h:st.h,a:st.a}, L2={g:L.g,drives:(L.drives||[]).concat([d]),restAt:L.restAt}, n=L2.drives.length; if(!(n===1||koNext(L2,n-1))||koSeen(L,d))return null; const o=mkOpen(L2,d); if(!o)return null;
    o.hd="Q"+q+(typeof fbClock==="function"?" "+fbClock(q,Math.max(0,n-1),DRIVES_PER_TEAM*2):"")+" \u00b7 drive "+n; o.scores=false; fbStamp([o],d,n-1,n-1,L2.drives[n-2],r.ask.sec!=null?r.ask.sec:null); return {clips:[o],ko:{n:d.n,home:!!d.home}} }
  function leadUp(L,r){ const st=L&&L.eng, P=st&&st.pend, stg=st&&st.stage; if(!P||!r||!r.ask||(stg!=="fourth"&&stg!=="two"&&stg!=="review"&&stg!=="snap"&&stg!=="snapd")||P.start==null)return null; if(stg==="review")return leadRv(L,r,P);
    const two=stg==="two", Dr=!two&&P.D||null, F9=st.F, d={home:stg==="snapd"?P.home:r.side==="home",q:P.q,start:P.start,n:Dr&&Dr.ot?Dr.od.n:st.i+1,kind:two?"TD":Dr?"LEAD":P.res.kind,pts:two?6:0,h:st.h,a:st.a,stall:two?100:Dr?Dr.yd:P.res.stall,togo:two?null:Dr?Dr.togo:(P.res.togo||3),aggr:P.aggr}; if(!Dr&&P.res.rv)d.rv=P.res.rv; if(!Dr&&P.res.cv)d.cv=P.res.cv; if(fbpOn()){ d.pf=!Dr&&!P.res.tp&&!P.res.rv&&P.res.pf&&P.res.pf.length?P.res.pf:0; if(d.pf&&P.res.pfn!=null)d.pfn=P.res.pfn }
    if(Dr&&Dr.ot){ d.ot=true; d.tp=Dr.plays.slice(); if(Dr.od.ko)d.ko=true } else if(Dr){ d.tp=Dr.plays.slice(); d.left=Dr.sec+(Dr.half===1?1800:0); d.toH=d.home?Dr.toO:Dr.toD; d.toA=d.home?Dr.toD:Dr.toO } else if(two&&P.res.tp){ d.tp=P.res.tp; d.los=P.res.los; d.left=fbfLeft(F9); d.toH=F9.toH; d.toA=F9.toA }
    if(!two&&!Dr&&P.res.kind!=="PUNT"&&P.res.kind!=="DOWNS"&&P.res.kind!=="FG"&&P.res.kind!=="MISS")return null;
    const L2={g:L.g,drives:(L.drives||[]).concat([d]),restAt:L.restAt}, out=clips0(L2,d,"full"), dc=mkDrive(L2,d,out); if(!dc)return null; const seen0=d.tp||d.rv?leadFor(L,d):null, all0=dc.plays, k0=seen0?seen0.k:0, RV=dc.rvi!=null?rvParts(L2,d,dc,dc.rvi,k0,!!(seen0&&seen0.rvd)):null; if(k0){ dc.plays=all0.slice(k0); fbTimes(dc); dc.base=Math.max(1,dc.plays.length)*1100 } /* a second fourth down in the same drive: what came before the first has been seen */
    const n=L2.drives.length, ck=typeof fbClock==="function"&&ENGINE_V>=7&&d.q<5?" "+fbClock(d.q,Math.max(0,n-1),DRIVES_PER_TEAM*2):""; const o=!k0&&(n===1||koNext(L2,n-1))&&ENGINE_V>=34&&!koSeen(L,d)?mkOpen(L2,d):null; [dc].concat(RV||[],out,o||[]).forEach(c=>{ c.hd=d.q>=5?"OT":"Q"+d.q+ck+" \u00b7 drive "+n; c.scores=two&&!c.open }); if(d.q<5)dc.ck={q:d.q,x0:n-1,n,s:two?1:0.7}; const sc=r.ask.sec!=null?r.ask.sec:null; fbStamp((RV||[dc]).concat(out,o||[]),d,n-1,n-1+(two?1:0.7),L2.drives[n-2],sc);   /* it was stamped with the END of its drive (23 December): the clock of the stretch before every call stood at the time the drive would finish, then went back up */
    const clips=(o?[o]:[]).concat(two?(RV||[dc]).concat(out.filter(c=>c.kind==="td")):RV||[dc]);
    if(!dc.plays.length&&!two&&!(RV&&RV.length))return null;
    return {clips:clips.filter(c=>c.kind!=="drive"||c.plays.length),hold:two,key:{sec:sc,n:d.n,start:d.start,home:d.home,k:k0+dc.plays.length,all:two,rvd:RV?1:0,plays:all0,end:all0.reduce((t,p)=>t+p.g,dc.start),left:dc.left,forced:dc.forced}} }
  /* 60.8: the drive up to the officials' call, and the play it was made on */
  function leadRv(L,r,P){ const st=L.eng, home=st.F.home, R=P.R, d={home,q:P.q,start:P.start,n:st.i+1,kind:"LEAD",pts:0,h:st.h,a:st.a,aggr:P.aggr,rv:fbcRec(R,r.side,0),pf:fbpOn()?0:undefined,atk:st.atk&&st.atk.side===(home?"home":"away")?st.atk.to:undefined}, L2={g:L.g,drives:(L.drives||[]).concat([d]),restAt:L.restAt}, dc=mkDrive(L2,d,[]); if(!dc||dc.rvi==null)return null;
    const n=L2.drives.length, ri=dc.rvi, o=(n===1||koNext(L2,n-1))&&ENGINE_V>=34?mkOpen(L2,d):null, cs=(o?[o]:[]).concat(rvParts(L2,d,dc,ri,0,true)), ck=typeof fbClock==="function"?" "+fbClock(d.q,Math.max(0,n-1),DRIVES_PER_TEAM*2):""; cs.forEach(c=>{ c.hd="Q"+d.q+ck+" \u00b7 drive "+n; c.scores=false; if(c.kind==="drive")c.ck={q:d.q,x0:n-1,n,s:0.5} }); fbStamp(cs,d,n-1,n-0.5,L2.drives[n-2],r.ask.sec!=null?r.ask.sec:null);
    return {clips:cs,hold:false,key:{sec:r.ask.sec!=null?r.ask.sec:null,n:d.n,start:d.start,home:d.home,k:ri+1,rv:1,plays:dc.plays.slice(0,ri+1),end:R.k==="out"?R.los:R.at,left:null}} }
  const headClock=c=>c&&c.hd||null;
  // round 107: the line under the field names the drive on the field (it named the last drive drawn: a drive behind, Muse)
  // the header's clock and drive set in place while the drive plays (a render would show the drive chart's result early)
  const headTick=F=>{ if(!F.clk||F.dr==null||typeof live==="undefined"||!live||live.done)return; const k=F.q+" "+F.clk+" \u00b7 drive "+F.dr; if(headTick.k===k)return; headTick.k=k; const e=document.querySelector(".wlabel"); if(e)headLive(e,k) };
  const headLive=(e,k)=>{ e.innerHTML='<span class="live"></span>'+esc(k)+(typeof fbVenueTag==="function"?fbVenueTag():"") };
  /* 31 December 2026: every clip names its side, not only a full game's drive: in Key moments a field goal or a touchdown was drawn over the name of the drive before. A kickoff is drawn from the side that kicks */
  const footText=c=>!c||!c.tm?null:c.ko?`${c.tm} kick off`:`${c.tm} ball`+((c.kind==="drive"?c.start:c.dst0)!=null?` \u00b7 started ${fbYd(c.kind==="drive"?c.start:c.dst0)}`:"");
  /* 60.5: the game stops here (27 December 2026, Ian: "I don't see timeouts built into the game engine"). A second after the whistle, whoever called it gathers round his coach, long for the first of a drive and
     short after that; the two-minute warning, and the end of the first and the third quarter wherever in a drive they fall, get their card with the clock stood still. True while the timeout has the picture */
  function fbStand(x,W,H,c,i,u){ if(!c.bk||!c.bk.f||c.ot)return false; const pl=c.plays[i], T=c.pT[i], a9=(u-T.done)*T.w;
    const card=(k,nm,ms)=>{ const st=m3Stop(k,ms); if(st>=0){ const w=M3.world, t=st, u1=Math.min(1,(ms/1000-t)/0.3); M3.hud.push(x=>{ x.save(); x.globalAlpha=Math.max(0,u1); m3TmoCard(x,W,H,w,[nm,nm],{},0,t,1); x.restore() }); c._crd=c._t } };
    if(c.tp){ if(!(a9>1.35))return false;
      if(pl.stop===4){ card("2mw|"+c.start,"Two-minute warning",2600); return false }
      if(pl.stop!==2&&pl.stop!==3||typeof m3Tmo!=="function")return false;
      const sd=(pl.stop===2)===!!c.home?0:1, first=!c.plays.slice(0,i).some(p=>p.stop===2||p.stop===3), of=c.offN||[], df=c.defN||[], O5=[0,1,2,3,6].map(k=>[of[k]]), D5=[4,5,7,9,1].map(k=>[df[k]]), L=[c.hm,c.aw][sd];
      if(!m3Tmo(x,W,H,{key:"fb|"+c.q+"|"+c.tm+"|"+c.start+"|"+i,side:sd,left:pl.to2[sd],why:pl.stop===3?"To save the clock":"To stop the clock",five:c.home?[O5,D5]:[D5,O5],a:first?4600:2600,b:0}))return false;
      hlCaption(x,W,H,fbTop(c,`Q${c.q} \u00b7 Timeout, ${L}`,{i,n:c.plays.length,u,pos:c.home?0:1,t:"Timeout, "+L}),null,null); return true }
    if(i>0&&u<T.snap*0.6){ const q=k=>{ const b=c.bk; return fbQC(fbLeftAt(b,hlLerp(b.x0,b.x1,fbGone(c,k))),c.q)[0] }, a=q(i-1), b=q(i); if(b>a&&(a===1||a===3))card("qe|"+a,"End of the "+(a===1?"1st":"3rd")+" quarter",2600) }
    return false }
  /* round 111: live player stats from the drives as far as the screen has shown: passing, rushing, receiving */
  const lsOut=(rows,key,line)=>{ const T={}; Object.values(rows).forEach(r=>{ (T[r.tm]=T[r.tm]||[]).push(r) }); Object.keys(T).forEach(tm=>{ T[tm]=T[tm].sort(key).map(r=>Object.assign(r.full?{nm:r.nm,r,full:r.full,line:line(r)}:{nm:r.nm,r,line:line(r)},{dfn:!!(r.sck||r.ints||r.mt||r.tk)})).filter(r=>r.line) }); return T };
  const FB_LS=new WeakMap(), FB_LAST=new WeakMap();
  function liveStats(L){ const REC=[], rows={}, add=(tm,nm,k,v)=>{ if(!nm||/#|^the /.test(nm))return; const key=tm+"|"+nm, r=rows[key]=rows[key]||{tm,nm,cmp:0,att:0,py:0,car:0,ry:0,rec:0,cy:0,ptd:0,rtd:0,ctd:0,sck:0,ints:0,pd:0,mt:0}; r[k]+=v };
    const one=(c,upto)=>{ const qb=c.onm&&c.onm[0]; c.plays.slice(0,upto).forEach(pl=>{ const g0=pl.g||0;
      if(pl.t==="pass"){ add(c.tm,qb,"cmp",1); add(c.tm,qb,"att",1); add(c.tm,qb,"py",g0); const w=who(c,pl); add(c.tm,w,"rec",1); add(c.tm,w,"cy",g0) } else if(pl.t==="inc")add(c.tm,qb,"att",1);
      else if(pl.t==="run"){ const w=who(c,pl); add(c.tm,w,"car",1); add(c.tm,w,"ry",g0) } else if(pl.t==="scr"){ add(c.tm,qb,"car",1); add(c.tm,qb,"ry",g0) } 
        /* round 151 (Ian: "There are no defensive players in the in game stats"). Measured first: the panel named
           three men and not one of its seven fields was a tackle, a sack, an interception or a pass defended, so
           the defence was invisible while the player watched it happen. Every figure here is a fact the pitch has
           already drawn him, taken from the same clip: the man who made the sack (pl.by), the man the drawing puts
           on an incompletion (incBy), the man who missed the tackle (pl._mk, round 151's own rule). No new number
           is invented, and nothing is counted that he did not see. Tackles themselves are NOT here: the record
           carries no tackler, and a tackle count made up for this panel would not agree with the box score. */
        const D=c.opp, nmD=k=>(c.dnm&&k!=null&&k>=0?c.dnm[k]:"")||"";
        if(pl.t==="sack")add(D,nmD(pl.by||0),"sck",1);
        else if(pl.t==="inc")add(D,incBy(c,pl),"pd",1);
        if(pl._mk!=null&&pl._mk>=0)add(D,nmD(pl._mk),"mt",1);
      }) };
    const dc=d=>{ if(FB_LS.has(d))return FB_LS.get(d); let c=null, td=null, rec=null; try{ const cs=clips(L,d,"full")||[]; c=cs.find(x=>x.kind==="drive")||null; rec=c?c.rec:Array.isArray(d.tp)&&cs.rec||null; /* a drive of one play that ended it has no drive clip: its record is with the clips, as recAll reads it */ td=d.kind==="TD"?cs.find(x=>x.kind==="td")||null:null }catch(e){} const v={c,td,rec}; FB_LS.set(d,v); return v };   // kept off the drive (it is saved with the game)
    // round 113 (Muse: "a quarterback displayed 17-of-32 for 98 yards despite touchdown passes of 25, 49 and 32"): the
    // scoring play is its own clip, and it counts too
    const tdAdd=t=>{ if(!t||!t.len)return; const qb=t.onm&&t.onm[0]; if(t.pass){ add(t.tm,qb,"cmp",1); add(t.tm,qb,"att",1); add(t.tm,qb,"py",t.len); add(t.tm,t.who,"rec",1); add(t.tm,t.who,"cy",t.len); add(t.tm,qb,"ptd",1); add(t.tm,t.who,"ctd",1) } else { const w=t.qbRun?qb:t.who; add(t.tm,w,"car",1); add(t.tm,w,"ry",t.len); add(t.tm,w,"rtd",1) } };
    let cur=typeof HL!=="undefined"&&HL.cur;
    /* 31 December 2026: a call in the middle of a drive takes the clip down a quarter of a second after it comes up, and with
       it went every play of that drive (3 of 4 for 30 yards fell to 0 of 0 while you were deciding). So the last clip of a
       drive still counts until its drive is in the book or the next clip is up. */
    const shN=typeof liveShown==="function"?liveShown().length:0; if(cur&&cur.kind==="drive")FB_LAST.set(L,{c:cur,n:shN}); else if(!cur&&!L.done){ const z=FB_LAST.get(L); if(z&&z.n===shN)cur=z.c }
    if(ENGINE_V>=44){ /* round 136 (engine 44): one ledger. The plays the box score credits (each man by his roster place, the passer's
         too: record), as the page keeps them for the box (d._pb; a drive not shown, its plays as they'd show): the panel,
         the box score and the season line are one count. A man is told by his place, shown by his surname */
      const nm=(tm,i)=>{ const R=(SEA.roster&&SEA.roster[tm])||[]; return i!=null&&i>=0&&R[i]?R[i].n:null };
      const add4=(tm,n,k,v)=>{ if(!n)return; const key=tm+"|"+n, r=rows[key]=rows[key]||{tm,nm:surname(n),full:n,cmp:0,att:0,py:0,car:0,ry:0,rec:0,cy:0,ptd:0,rtd:0,ctd:0,sck:0,ints:0,mt:0,tk:0,tfl:0,pint:0}; r[k]+=v };
      /* round 137 (Ian: "no touchdowns in the player lines ... the stat a fan looks for first should be on the
         line"). record()'s codes: 5 is the touchdown pass and 6 the touchdown run, so they are already counted as a
         completion and a carry; this adds the score itself. 7 is a pick, counted as an attempt, and the team row
         below counts it as a turnover. */
      const tally=(tm,e,opp)=>{ const t=e[0], y=e[2]||0, Q=nm(tm,e[3]), M=nm(tm,e[1]);
         /* round 151 (Ian: "There are no defensive players in the in game stats"). MEASURED first: the panel named
            three men and not one of its fields was a tackle, a sack, an interception or a pass defended, so the
            defence was invisible while the player watched it happen. These come from the RECORD, the same ledger
            the box score reads, so the panel and the box cannot disagree: the man who missed the tackle (e[4],
            round 151) and the man who made the sack or took the ball away (e[5]). Both are men the pitch has
            already drawn him. Tackles themselves are not here, because the record carries no tackler and a count
            invented for this panel would not match the box score. */
         if(opp){ const dmt=e[4], dsk=e[5];
           if(dmt!=null&&dmt>=0)add4(opp,nm(opp,dmt),"mt",1);
           if(dsk!=null&&dsk>=0)add4(opp,nm(opp,dsk),t===7?"ints":"sck",1);
           [e[6],e[7]].forEach(k=>{ if(k!=null&&k>=0)add4(opp,nm(opp,k),"tk",1) }); /* a loss as the box score has it: the first man in, on a sack or a run stopped behind the line, and only where the box has a column for it */ const k=e[6]; if(k!=null&&k>=0&&(t===3||t===0&&y<0)&&(STAT_KEYS[POS[k%POS.length].p]||[]).indexOf("tfl")>=0)add4(opp,nm(opp,k),"tfl",1) }
        if(t===1||t===5){ add4(tm,Q,"cmp",1); add4(tm,Q,"att",1); add4(tm,Q,"py",y); add4(tm,M,"rec",1); add4(tm,M,"cy",y);
          if(t===5){ add4(tm,Q,"ptd",1); add4(tm,M,"ctd",1) } } else if(t===2||t===7){ add4(tm,Q,"att",1); if(t===7)add4(tm,Q,"pint",1) }
        else if(t===0||t===4||t===6){ add4(tm,M,"car",1); add4(tm,M,"ry",y); if(t===6)add4(tm,M,"rtd",1) } };
      (typeof liveShown==="function"?liveShown():L.drives).forEach(d=>{ const tm=d.home?L.g.home:L.g.away, opp=d.home?L.g.away:L.g.home, R=Array.isArray(d._pb)?d._pb:Array.isArray(d.pn)?d.pn:dc(d).rec; REC.push({d,tm,op:opp,R:R||[]}); (R||[]).forEach(e=>tally(tm,e,opp)) });
      /* round 137 (Grokbot: "live stats went backwards once"). A drive is held out of liveShown() while it plays, so
         its plays are credited from the clip on screen. That only ever covered the drive clip, and every drive ends
         with a clip of its own (td, fg, miss, punt, int, fum), so for the length of that clip the drive counted
         nowhere and the panel fell back to the drives before it. Measured on the published build: 22 falls in Total
         yards in one college game, 36 to 0 at the first fumble. The outcome clip carries the same drive (cur.d), so
         credit it there too, from the drive's own record. Minus the scoring play, codes 5 and 6: that play is the
         clip now playing, and the panel must not have the touchdown before the ball arrives. It lands when the hold
         releases and the drive joins liveShown(). cur.plays is _pb minus that play, so the count does not move. */
      const held=cur&&cur.d&&!cur.open&&!L.done&&(typeof liveShown!=="function"||liveShown().indexOf(cur.d)<0)?cur.d:null;
      /* the opening kickoff (open) comes before the drive it belongs to, so it credits nothing either */
      /* the drive clip itself decides by _shownI, null included: a clip that has shown nothing credits nothing.
         Only a real outcome clip means every play of the drive has been seen. */
      if(held&&cur.pre){ const tm=held.home?L.g.home:L.g.away, opp=held.home?L.g.away:L.g.home; cur.pre.concat(cur.kind==="drive"&&cur._shownI!=null?cur.plays.slice(0,cur._shownI):[]).forEach(pl=>{ if(pl._r)tally(tm,pl._r,opp) }) }
      else if(held&&cur.kind==="drive"){ if(cur._shownI!=null)cur.plays.slice(0,cur._shownI).forEach(pl=>{ if(pl._r)tally(cur.tm,pl._r,cur.opp) }) }
      else if(held){ const tm=held.home?L.g.home:L.g.away, opp=held.home?L.g.away:L.g.home, R=Array.isArray(held._pb)?held._pb:Array.isArray(held.pn)?held.pn:dc(held).rec;
        (R||[]).forEach(e=>{ if(cur.xp||e[0]!==5&&e[0]!==6&&e[0]!==7)tally /* nor the interception: its card came up four seconds before the ball was thrown (30 December 2026) */(tm,e,opp) }) } }
    else { (typeof liveShown==="function"?liveShown():L.drives).forEach(d=>{ const v=dc(d); if(v.c)one(v.c,v.c.plays.length); tdAdd(v.td) });
    /* the same hole on the engines before 44, and the same fix: on the outcome clip the drive's own plays, without
       tdAdd, which is the scoring play the clip is showing */
    const heldO=cur&&cur.d&&!cur.open&&!L.done&&(typeof liveShown!=="function"||liveShown().indexOf(cur.d)<0)?cur.d:null;
    if(heldO&&cur.kind==="drive"){ if(cur._shownI!=null)one(cur,cur._shownI) }
    else if(heldO){ const v=dc(heldO); if(v.c)one(v.c,v.c.plays.length) } }
    // round 121 (Ian: "a way to see team stats in game"): each side's totals from the same plays
    /* round 137 (Ian: "no turnovers and no time of possession"). Turnovers are the drives the screen has shown that
       ended in a pick or a fumble, which is where the engine keeps them (d.kind), counted against the side that had
       the ball. Possession is the share of plays each side has run, and it is called that rather than time of
       possession on purpose: the clock here is modelled per drive (fbClock), not per play, so a minutes-and-seconds
       figure would be made up. */
    const shownD=(typeof liveShown==="function"?liveShown():L.drives)||[];
    const TO={}, DR={}; [L.g.home,L.g.away].forEach(tm=>{ TO[tm]=0; DR[tm]=0 });
    shownD.forEach(d=>{ const tm=d.home?L.g.home:L.g.away; if(TO[tm]==null)return; DR[tm]++; if(d.kind==="INT"||d.kind==="FUM")TO[tm]++ });
    const PL={}; [L.g.home,L.g.away].forEach(tm=>{ PL[tm]=Object.values(rows).filter(r=>r.tm===tm).reduce((t,r)=>t+(r.att||0)+(r.car||0),0) });
    const plAll=PL[L.g.home]+PL[L.g.away];
    const TT={}; [L.g.home,L.g.away].forEach(tm=>{ const R=Object.values(rows).filter(r=>r.tm===tm), s=k=>R.reduce((t,r)=>t+(r[k]||0),0);
      TT[tm]=[["Total yards",s("py")+s("ry")],["Passing",`${s("cmp")}/${s("att")}, ${s("py")} yds`],["Rushing",`${s("car")} car, ${s("ry")} yds`],
        ["Turnovers",TO[tm]],["Drives",DR[tm]],["Possession, by plays",plAll?`${Math.round(PL[tm]/plAll*100)}%`:"\u2014"]] });
    const td=n=>n?`, ${n} TD`:"";
    /* 23 December 2026: the list was never in order: one side of this sum was missing (pd), so every comparison was not a number. A defender is ranked on his picks, sacks and tackles, a tackle he missed last of all */
    const lsV=r=>(r.py*0.5+r.ry+r.cy+(r.ptd+r.rtd+r.ctd)*20)+(r.ints*60+r.sck*40+(r.tk||0)*10+(r.pd||0)*15+(r.tfl||0)*8);
    const T=lsOut(rows,(a,b)=>lsV(b)-lsV(a),r=>[r.att?`${r.cmp}/${r.att}, ${r.py} yds passing${td(r.ptd)}`:"",r.car?`${r.car} car, ${r.ry} yds${td(r.rtd)}`:"",r.rec?`${r.rec} rec, ${r.cy} yds${td(r.ctd)}`:"",r.tk?`${r.tk} tackle${r.tk>1?"s":""}`:"",r.sck?`${r.sck} sack${r.sck>1?"s":""}`:"",r.ints?`${r.ints} INT${r.ints>1?"s":""}`:"",r.tfl?`${r.tfl} for a loss`:""].filter(Boolean).join("; ")); /* round 151: the panel shows four men a side, and every defensive line is shorter than a receiver's yardage, so
       on merit alone not one defender ever reached the screen, which is the complaint itself. The best two of each
       side's defenders are lifted in behind the two best attackers, so the player sees who is beating his line
       while he is watching it happen. */
    Object.keys(T).forEach(tm=>{ const R=T[tm]||[], off=R.filter(r=>!r.dfn), dfn=R.filter(r=>r.dfn);
      if(dfn.length)T[tm]=off.slice(0,2).concat(dfn.slice(0,2),off.slice(2),dfn.slice(2)) });
    T.__team=TT; T.__rec=REC; return T }
  /* round 136 (engine 44): what a live game keeps of each drive for the box score: what the page showed (d._pb), or for a
     drive it didn't show, its plays as the full match draws them */
  const recAll=(L,d)=>{ if(Array.isArray(d._pb))return d._pb; if(!d||d.start==null)return null; try{ const X=clips(L,d,"full")||[], c=X.find(x=>x.kind==="drive"); return c?c.rec:Array.isArray(d.tp)&&X.rec||null }catch(e){ return null } };
  /* whose the flags were, for the box score (Muse, 31 December 2026: twelve penalties and no name): the same man the picture shows, off the same plays. [home side, his name, number, the foul, yards] */
  function flagMen(g){ const L={g,drives:(g.drives||[]).map(d=>Object.assign({},d)),done:true}, out=[]; L.drives.forEach(d=>{ if(!(Array.isArray(d.pf)&&d.pf.length)&&!Array.isArray(d.tp)&&!d.rk)return; let c=null; try{ c=playsFor1(L,d) }catch(e){ } if(c)(c.plays||[]).forEach(pl=>{ if(pl.t!=="pen")return; let m=null; try{ m=foulBy(c,pl) }catch(e){ } out.push([!!pl.own===!!d.home,m?m.nm:null,m?m.no:null,String(pl.flag||"Penalty"),Math.abs(pl.g||0)]) }) }); return out }
  const playsFor1=(L,d)=>mkDrive(L,d,clips0(L,d,"full"));
  return {fbMissMen,flagMen,liveStats, recAll, stNums, drivePos:()=>driveFrame.pos||null,
    /* round 151, for measurement only (as drivePos is): which roster man stands in each defensive clip slot,
       so a test can say whether the missed tackle can ever fall on the first-choice men */
    defMap:(L,d)=>{ try{ const c=(clips(L,d,"full")||[]).find(x=>x.kind==="drive");
      return c?{dri:(c.dri||[]).slice(),dnm:(c.dnm||[]).slice(),opp:c.opp,ori:(c.ori||[]).slice(),onm:(c.onm||[]).slice(),offN:(c.offN||[]).slice(),tm:c.tm}:null }catch(e){ return null } }, replaces:".field", collapseIdle:true, ambient:true, fullMs:700, m3:"football", clipLife:{rec:1,L:114,W:55,v:8.2,b:28,arc:c=>{ /* a kick is laid out in real seconds (pk3) and plays in them. The life clock slowed it wherever the third quickest man passed eight metres a second, so the ball sped up and slowed down in the air (31 December 2026, play test) */ if(c.k3&&!puntFrame.oldT){ const n=48, w=c.base*1.6/n; return Array.from({length:n+1},(_,i)=>i*w) } const G=HL_SPORT.clipLife, a=G.arc; G.arc=null; try{ return hlLife(c) }finally{ G.arc=a } }}, aspect:0.46,   // round 99: Full match offered (each drive played snap by snap); nothing drawn between drives
           clips, pitch, idle, frame, headClock, footText, headLive, headTick, allLabel:"Every big play", fullLabel:"Full game", goalsLabel:"Late touchdowns",
           namesOf:(L,d)=>d&&Array.isArray(d._pb)?d._pb:null, playText, kickStats,
           /* what the picture would show of a drive under a given book (test/fb-playbook.js) */
           bookProbe:(L,d,book)=>{ const keep=d.pb; d.pb=book==="own"?undefined:book; const out=clips0(L,d,"full"), c=mkDrive(L,d,out), R=[]; if(c)c.plays.forEach((pl,i)=>{ if(pl.t==="pen"||pl.t==="kneel"||pl.hail)return; const Z=fbShape(c,pl), k=fbForm(c,pl), e=fbCon(c,pl,i); if(!e)return; const o={t:pl.t,rc:pl.rc,g:pl.g,from:pl.from,con:e.n,fam:k.fam,air:0,fit:1,vmax:0};
             if(pl.t==="pass"||pl.t==="inc"){ const q=fbPlan3(c,pl,i,Z[0],Z[1],pl.t==="inc"?incKind(c,pl):null), r=fbRteOf(e.n,pl.rc,Z[0][pl.rc][0]<-3,e.fl); o.air=q.C[0]; o.rte=r&&r[0]; o.fit=r?fbRteFit(r[0],fbAir(c.tm+"|"+c.q+"|"+c.start+"|"+i,pl.g,fbPlayS(pl),pl.rc)):0; for(let m=0;m<6;m++)for(let t=0.1;t<q.A-0.1;t+=0.1){ const a=q.offAt(m,t), b=q.offAt(m,t+0.1), v=Math.hypot(b[0]-a[0],b[1]-a[1])/0.1; if(v>o.vmax){ o.vmax=v; o.who=m } } } R.push(o) }); d.pb=keep; return R }, leadUp, koFirst, called, mkSl, playsFor:(L,d)=>{ const out=clips0(L,d,"full"); const c=mkDrive(L,d,out); return c?{plays:c.plays,tm:c.tm,opp:c.opp,d:c.d,onm:c.onm,dnm:c.dnm,offN:c.offN,defN:c.defN,ori:c.ori,dri:c.dri,start:c.start,end:c.end,left:c.left,forced:c.forced,conv:c.conv,rec:c.rec,next:out.map(o=>({kind:o.kind,los:o.los,togo:o.togo,len:o.len}))}:null }};
})();
