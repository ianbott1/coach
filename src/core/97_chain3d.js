/* ===== THE CHAINS COME OUT =====
   30 December 2026 (Ian: "making sure we have all of the plays ... and movement and reactions/celebrations that you have in real life"). Close enough that nobody can say: the ball is put down, the chain crew
   bring the sticks across from the sideline, the chain is pulled tight beside it, and the referee bends down and looks. The game has already decided it; this is only how it is told, so nothing on the page says
   which until he does. hint.chn: t seconds in, x,z the line to gain and the ball's place across the field, d the way they are going, mk made */
const CHN={ms:6400,say:3.7,tight:2.35};
/* the men: two with the sticks, a boy on the chain where it is held, and the referee over the ball */
function chnMen(w,h){ const H=h.chn, t=H.t, d=H.d, go=(a,b)=>hlEase(m3ck((t-a)/(b-a),0,1)), cw=m3Off([0.72,0.24,0.03],[0.012,0.012,0.015]), wh=m3Off([0.8,0.8,0.8],[0.012,0.012,0.015],{stripe:1,lid:[0.85,0.85,0.85]}), st=m3Off([0.8,0.8,0.8],[0.012,0.012,0.015],{stripe:1}),
    one=(id,x,z,vx,vz,c,o)=>Object.assign({id:"off|chn|"+id,ext:"off",kit:{fill:"#official"},o:{},x,z,c,v:[x,z,vx,vz],cap:1,pu:Math.PI/2},o), u=go(-0.6,2.05), z0=H.z-0.42, v=t<2.05&&t>-0.1?2.6*Math.sin(Math.PI*m3ck((t+0.6)/2.65,0,1)):0, zf=hlLerp(z0-6.2,z0,u), zb=hlLerp(z0-7.4,z0,go(-0.9,1.7));
  H.p=[[H.x+d*0.02,zf],[H.x-d*9.144,zb]]; return [one("f",H.x+d*0.1,zf-0.46,0,v,cw,{pose:v>0.5?null:"chn",pv:["f",t]}),one("k",H.x-d*9.24,zb-0.46,0,t<1.7?v:0,cw,{pose:t<1.7&&v>0.5?null:"chn",pv:["k",t]}),
    one("r",H.x+d*1.05,H.z-0.1,0,0,wh,{pose:"chn",pu:d>0?Math.PI:0,pv:["r",t,H.mk,d]}),one("u",H.x-d*1.9,H.z-1.7,0,0,st,{pose:"stand",pu:0.6*d+Math.PI/2-0.6})] }
function chnPose(q,A,arm,s,T){ const k=q.pv[0], t=q.pv[1]; A.face=q.pu; A.wide=0.06; if(k!=="r"){ /* one hand on the stick, the other low on it, and he leans on it to pull the chain tight */ const p=k==="f"?m3Bump(t,2.0,2.3,2.6,3.2):0; A.lean=0.06+0.1*p; A.cr=Math.max(A.cr||0,0.12*p); arm("R",[0.42,0.02,1.42],1); arm("L",[0.4,-0.02,1.12],0.95); A.nod=0.3; return }
  const mk=q.pv[2], d=q.pv[3], b=m3Bump(t,0.9,1.6,CHN.say-0.45,CHN.say), on=hlEase(m3ck((t-CHN.say)/0.28,0,1)); A.lean=0.05+0.62*b; A.cr=Math.max(A.cr||0,0.34*b); A.nod=0.45*b; arm("R",[0.3,0.24,0.62],b); arm("L",[0.3,-0.24,0.62],b);
  if(on>0){ if(mk){ /* first down: up, and the arm out that way, behind him as he stands facing the ball */ A.face=q.pu+on*Math.PI/2*(d>0?-1:1); const y=d>0?-1:1; arm(y<0?"L":"R",[0.12,y*hlLerp(0.3,0.78,on),1.44],1); A.tw=0.15*y*on } else { /* that much: two hands held apart, and he shows it to both sides */ const g=0.15+0.012*Math.sin(t*5); arm("R",[0.4,g,1.38],on); arm("L",[0.4,-g,1.38],on); A.face=q.pu+Math.PI/2*(d>0?-1:1)*hlEase(m3ck((t-CHN.say-0.2)/0.5,0,1)) } } }
/* two poles, a bull's eye on top of each, and ten yards of chain that lies on the grass until it is pulled */
function chnDraw(w,h){ const H=h.chn, P=H.p, d=H.d; if(!P)return; const t=H.t, or=[0.95,0.3,0.02], bk=[0.02,0.02,0.02], stk=(x,z,y,ln)=>{ const top=[x+ln,y+1.72,z]; for(let i=0;i<8;i++){ const a=i/8, b=(i+1)/8; m3Seg([x+ln*a,y+1.72*a,z],0.019,[x+ln*b,y+1.72*b,z],0.019,i%2?or:[0.8,0.8,0.8],0.3) } m3Seg(m3Add(top,[0,0.12,-0.02]),0.15,m3Add(top,[0,0.12,0.02]),0.15,or,0.2); m3Seg(m3Add(top,[0,0.12,0.018]),0.085,m3Add(top,[0,0.12,0.03]),0.085,bk,0.2) };
  const up=0.16*(1-hlEase(m3ck((t-1.85)/0.35,0,1))), up2=0.16*(1-hlEase(m3ck((t-1.5)/0.35,0,1))), pull=hlEase(m3ck((t-2.05)/0.3,0,1)); stk(P[0][0],P[0][1],up,d*0.05*pull); stk(P[1][0],P[1][1],up2,-d*0.03*pull);
  const A=[P[0][0],0.1+up,P[0][1]], B=[P[1][0],0.1+up2,P[1][1]], n=30; let a=A; for(let i=1;i<=n;i++){ const u=i/n, s=Math.sin(Math.PI*u), b=[hlLerp(A[0],B[0],u),Math.max(0.02,hlLerp(A[1],B[1],u)-0.6*s*(1-pull)),hlLerp(A[2],B[2],u)+(1-pull)*(0.16*Math.sin(u*17)*s)]; m3Seg(a,0.011,b,0.011,i%2?[0.5,0.5,0.52]:[0.22,0.22,0.24],0.8); a=b } }
/* low, square to the line, and creeping in while he looks; then back far enough to see him say it */
function chnCam(w){ const H=M3.show.hint.chn, t=H.t, nar=w.W<480, two=t>=CHN.say-0.12, k="chn"+(two?1:0), cut=M3.camK!==k; M3.camS=null; if(two){ const a=t-CHN.say; return {eye:[H.x-H.d*(1.0-0.1*a),1.35,H.z+5.6],at:[H.x+H.d*0.5,0.85,H.z],fov:nar?40:30,cut,k} }
  const u=hlEase(m3ck((t-1.6)/1.6,0,1)); return {eye:[H.x+H.d*(0.5-0.5*u),hlLerp(1.35,1.0,u),H.z+hlLerp(4.6,3.5,u)],at:[H.x-H.d*hlLerp(0.35,0.1,u),hlLerp(0.5,0.1,u),H.z-0.2],fov:hlLerp(nar?46:36,nar?27:20,u),cut,k} }
/* nobody stands between the lens and the ball, and nobody of the pile lies on it */
const chnHide=(q,H)=>Math.abs(q.x-H.x)<3.2&&q.z>H.z-1.1&&q.z<H.z+6.4;
/* the ball, on the grass where they put it: the nose over the line, or short of it */
function chnBall(H){ M3.bd=[1,0,0]; return [H.x+H.d*(H.mk?-0.17:-0.42),M3.world.C.ball,H.z] }
