/* Skating (22 December 2026, night). A man on blades is not a man running: he drives when he wants speed (a long push out and back, the free leg low and quick under him), coasts between
   pushes, crosses his feet over round a turn, carves a C with each skate going backwards, and stops by throwing both blades across his path in a spray of snow. What he does is read off
   how he is really moving (speed, push, turn, which way he faces), and how well from his skating. Returns both feet in his own frame: forward, out from the middle, up. */
function m3Skate(s,sp,dt,T,sk,mine){ const g=s.gl||[0,0], ang=s.ang||0, ca=Math.cos(ang), sa=Math.sin(ang), v=Math.max(0.05,Math.hypot(s.vx,s.vz)), lf=sp>0.05?(s.vx*ca+s.vz*sa)/v:1, on=M3.fr-(s.skF||-99)<30, S=on&&s.sk||(s.sk={e:0.4,b:0,x:0,sn:0,ph:(s.h%97)/97,sd:1}), ck=m3ck, to=(n,t,r)=>{ S[n]+=(t-S[n])*Math.min(1,dt*r) }; s.skF=M3.fr;
  const f=((s.ax||0)*s.vx+(s.az||0)*s.vz)/v, tn=(-(s.ax||0)*s.vz+(s.az||0)*s.vx)/v, mv=ck(sp/0.9,0,1), rest=((T*0.31+(s.h%89)/89)%1)<0.36&&sp>3?0.75:0;
  to("e",ck(0.25+0.42*f+0.09*Math.max(0,sp-3.5)-rest,0,1)*mv,f>1?7:3.5); to("b",lf<-0.35&&sp>0.7?1:0,5); to("x",sp>2.2&&S.b<0.5?ck(tn/4.2,-1,1):0,6);
  const st=f<-3.6&&sp>1.9&&lf>0.3||S.hs&&f<-1.2&&sp>0.5?1:0; if(st&&!S.hs){ S.sd=(s.h>>>3)%2?1:-1; if(M3.rec!==false&&sp>3)s.sno={t:T,x:s.vx,z:s.vz,v:sp} } S.hs=st; to("sn",st,st?11:6);
  S.ph=(S.ph+(0.42+0.85*S.e+0.25*Math.abs(S.x))*(0.92+0.16*sk)*mv*dt)%1; const e=S.e, deep=0.82+0.3*sk, gl=1-e;
  const foot=d=>{ const p=(S.ph+(d>0?0:0.5))%1, z=p<0.55?hlEase(p/0.55):0, q=p<0.55?0:(p-0.55)/0.45, back=p<0.55?z:1-hlEase(q), amp=(0.22+0.78*e)*deep*mv;
    /* the push goes out and back to a straight leg; the free leg comes home low, the heel up behind him */
    let F=0.16-0.58*amp*back, R=0.1+0.5*amp*Math.pow(back,1.25), u=q>0?Math.sin(Math.PI*q)*(0.05+0.13*e)*mv:0, pt=q>0?0.55*e*Math.sin(Math.PI*Math.min(1,q*1.3))*mv:0.22*z*e;
    F=F*(1-gl*0.55)+gl*0.55*(d*((s.h>>>5)%2?1:-1)*0.11+0.03); R=R*(1-gl*0.35)+gl*0.35*0.15;
    const x=Math.abs(S.x)*mv; if(x>0.05){ const inn=(S.x>0?1:-1)===d, w=ck((x-0.05)*1.5,0,1); /* the outside skate steps over the inside one, which drives under him to the outside */ const xf=inn?0.05-0.2*back:0.02+0.32*(q>0?Math.sin(Math.PI*q):0.1)-0.18*z, xr=inn?0.1-0.4*back:0.24-0.38*(p<0.55?1-z:hlEase(q)), xu=q>0?Math.sin(Math.PI*q)*0.1:0; F=hlLerp(F,xf,w); R=hlLerp(R,xr,w); u=hlLerp(u,xu,w) }
    if(S.b>0.02){ const c=p*Math.PI*2, bf=0.08+0.17*Math.cos(c), br=0.16+0.2*Math.max(0,Math.sin(c)); F=hlLerp(F,bf,S.b); R=hlLerp(R,br,S.b); u*=1-S.b; pt*=1-S.b }
    if(S.sn>0.02){ F=hlLerp(F,d*S.sd*0.05,S.sn); R=hlLerp(R,0.25,S.sn); u*=1-S.sn; pt*=1-S.sn }
    return {f:F,r:R,u,p:pt} };
  return {L:foot(-1),R:foot(1),lean:hlLerp(hlLerp(0.36+0.3*e,0.26,S.b),0.28,S.sn)*(0.4+0.6*mv)+0.12*(1-mv),cr:(0.12+0.1*e+0.07*Math.abs(S.x)+0.12*S.b)*(0.35+0.65*mv)*deep+0.24*S.sn,yaw:S.sd*1.25*S.sn,e:e*(1-S.b)*(1-S.sn),sw:Math.sin(S.ph*Math.PI*2),b:S.b,sn:S.sn,x:S.x} }
/* the snow off his blades: thrown the way he was going, up a little and gone in under half a second */
function m3Snow(s,p,T,k){ const o=s.sno; if(!o)return; const t=T-o.t; if(t<0||t>0.62){ s.sno=null; return } const v=Math.hypot(o.x,o.z)||1, dx=o.x/v, dz=o.z/v, a=ck1(t/0.12)*(1-ck1((t-0.18)/0.42)), pw=m3ck(o.v/7,0.35,1); if(a<=0.02)return;
  for(let i=0;i<9;i++){ const h=((s.h>>>(i%16))^i*7)%11/11, sd=(i-4)*0.075+(h-0.5)*0.08, d=(0.12+0.95*t*(0.5+h))*pw, y=Math.max(0.02,(0.75*t-1.9*t*t)*(0.35+0.9*h)*pw+0.03), c=[p[0]+dx*(0.1+d)*k-dz*sd*k,y*k,p[1]+dz*(0.1+d)*k+dx*sd*k], r=(0.03+0.055*ck1(t/0.25))*a*k*(o.r||1); m3Seg(c,r,[c[0]+dx*0.09*k,c[1]+0.05*k,c[2]+dz*0.09*k],r*0.55,o.c||[0.93,0.96,1],0.05) } }
const ck1=v=>v<0?0:v>1?1:v;
