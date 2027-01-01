/* ===== THROWN OUT, IN THE PICTURE (1 January 2027) =====
   A man could be thrown out (61_rules.js) and nobody ever saw it: it was a line in the play by play. It is a programme like a man hurt (97_hurt.js, whose clock, camera and card it uses): nose to nose with the referee
   between them, and then he walks. st: warn (a technical or a flag each: one more and he is gone), eject (both gone), target (a hit to the head in the college game: he goes, the other man is not in it).
   Only the picture: the game decided it, and a man watching the flat view reads it as before */
const EJ_ST={ warn:["ONE AWAY","#F2B21D"], eject:["EJECTED","#D3202C"], target:["EJECTED","#D3202C"] }, EJ_T1=3500;
function ejPic(){ const n=live.drives.length, d=live.drives[n-1], e=d&&(d.ev||[]).filter(e=>e.k==="hurt"&&e.th&&/^(down|thrown|broke|target)$/.test(e.w)).pop(); if(!e||(live.ejD=live.ejD||{})[n])return null; live.ejD[n]=1;
  const s=e.side==="home"?0:1, R=SEA.roster[ijTm(s)]||[], ix=R.findIndex(p=>p&&p.n===e.n); if(ix<0)return null; const st=e.w==="down"?"warn":e.w==="target"?"target":"eject", m=st==="target"?null:ruMan(ijTm(1-s)), bb=voxSport()==="basketball";
  return ijShow({s,ix,st,h:(e.u||0)*8+1,ot:m?m.i:-1,why:st==="target"?"Targeting":e.w==="thrown"?"Fighting":st==="warn"?(bb?"Technical foul":"Unsportsmanlike conduct"):(bb?"Second technical":"Second flag")},R[ix],st) }
/* where the two are, t seconds in: chest to chest, a shove if it comes to that, then pulled apart */
function ejAt(w,t,st){ const P=ijSpot(w), k=w.C.men||1, a=hlEase(m3ck(t/0.7,0,1)), sh=st==="eject"?hlEase(m3ck((t-1.45)/0.4,0,1)):0, off=hlEase(m3ck((t-2.1)/0.9,0,1)); return {A:[P[0]-(0.95-0.58*a+0.25*off)*k,P[1]],B:[P[0]+(0.95-0.58*a+0.62*sh+0.3*off)*k,P[1]+0.05*k],sh:st==="eject"?m3ck(1-Math.abs(t-1.6)/0.28,0,1):0,off} }
function ejDraw(w,X,up,t,put,O){ const z=X.z, k=w.C.men||1, P=ijSpot(w), E=ejAt(w,t,X.st), one=X.st==="target", o1=O.A[z.s].filter(i=>i!==z.ix).slice(0,3), o2=O.A[1-z.s].filter(i=>i!==z.ot).slice(0,3);
  if(up){ const A=ijWalk(w,t,false), a=Math.atan2(0.94,0.35); put(z.s,z.ix,A[0],A[1],a,"heat",[t,2,0]); if(M3.rec&&M3.men.length)M3.men[M3.men.length-1].star=1; if(z.ot>=0){ const v=0.9*k*t; if(X.st==="eject")put(1-z.s,z.ot,P[0]+0.9*k+v*0.9,P[1]-v*0.45,Math.atan2(-0.45,0.9),null); else put(1-z.s,z.ot,P[0]+1.6*k,P[1]-0.3*k,Math.PI,"heat",[t,3,0]) } }
  else { if(one)put(z.s,z.ix,P[0]-0.5*k,P[1],0,"heat",[t,3,0]); else { put(z.s,z.ix,E.A[0],E.A[1],0,"heat",[t,0,E.sh,E.off]); if(z.ot>=0)put(1-z.s,z.ot,E.B[0],E.B[1],Math.PI,"heat",[t,1,E.sh,E.off]) } }
  const c=up?[P[0],P[1]]:[(E.A[0]+E.B[0])/2,P[1]], row=(L,s,d)=>L.forEach((ix,i)=>{ const x=P[0]+d*(1.9+0.75*i)*k, y=P[1]-(1.5+0.55*((i+1)%2))*k; put(s,ix,x,y,Math.atan2(c[1]-y,c[0]-x),"easy") }); row(o1,z.s,-1); row(o2,1-z.s,1) }
/* the referee comes in between them, and when it is over he sends them off; a member of staff walks out with the man who goes */
function ejMen(w,h){ const X=M3.op.ij, J=h.ij, k=w.C.men||1, P=ijSpot(w), fb=w.K==="football", bk=[0.012,0.012,0.015], o=[], one=X.st==="target", c=fb?m3Off([0.8,0.8,0.8],bk,{stripe:1,lid:[0.85,0.85,0.85]}):m3Off([0.3,0.31,0.33],bk), u=hlEase(m3ck((J.t-0.3)/1.1,0,1)), z=(one?-0.75:-1.9+1.2*u)*k, x=one?0.75*k:0;
  o.push({id:"off|ej",ext:"off",kit:{fill:"#official"},o:{},x:P[0]+x,z:P[1]+(J.up?-0.7*k:z),v:!J.up&&!one&&u<1?[P[0],P[1]+z,0,1.3]:null,c,cap:fb?1:0,pose:"refej",pu:one?Math.atan2(0.75,-1.25):Math.PI/2,pv:[J.t,J.up?1:0,one?1:0,X.st==="warn"?1:0]});
  if(J.up){ const v=IJ_TR[0], L=youMan(v), fl=w.kits[J.s].fill, cw=youWear(v,fl), A=ijWalk(w,J.t,false), a=Math.atan2(0.94,0.35); if(L)o.push({id:"medic|ej",ext:"off",boss:1,bth:"M0",lk:L,sty:cw.sty,kit:{fill:fl},o:{},x:A[0]-0.72*k,z:A[1]+0.1*k,v:[A[0],A[1],A[2]*0.35,A[2]*0.94],c:cw.c,cap:false,pose:"aid",pu:a,pv:0.8,age:v.a}) }
  return o }
function ejPose(q,A,arm,s,T){ const v=q.pv||[0,0,0,0], t=v[0]; A.face=q.pu; if(q.pose==="refej"){ const r=v[1]?hlEase(m3ck((t-0.2)/0.4,0,1)):0;
    if(v[2]){ const g=hlEase(m3ck((t-0.8)/0.4,0,1)); arm("R",[0.3+0.25*g,0.12,1.05+0.55*g],g); arm("L",[0.05,-0.3,0.95],1); return }
    if(v[1]){ arm("R",[0.1+0.3*r,0.35+0.3*r,1.2+0.35*r],1); arm("L",[0.05,-0.3,0.95],1); return } const g=hlEase(m3ck((t-1.0)/0.5,0,1)); arm("R",[0.3,0.3+0.35*g,1.25],g); arm("L",[0.3,-0.3-0.35*g,1.25],g); return }
  const b=Math.sin(t*5.1+v[1]*2), c=Math.sin(t*3.3+v[1]); q.jaw=s.jw=(s.jw||0)+(Math.max(0,b*0.7)-(s.jw||0))*0.4;
  if(v[1]===2){ A.hy=0.5*m3ck(1-Math.abs(t-1.4)/0.8,0,1); A.nod=0.12; if(t>0.9&&t<2){ arm("R",[0.1,0.45,1.15+0.1*b],1) } return } /* walks, and says one more thing over his shoulder */
  if(v[1]===3){ const g=hlEase(m3ck((t-0.5)/0.5,0,1)); arm("R",[0.22,0.46,1.12+0.03*b],g); arm("L",[0.22,-0.46,1.12+0.03*b],g); A.hy=0.12*c; return } /* what did I do? */
  const off=v[3]||0, sh=v[2]||0; A.lean=(0.13+0.03*b)*(1-off); if(sh>0){ if(v[1]){ A.lean=-0.2*sh; arm("R",[0.2,0.45,1.2],sh); arm("L",[0.2,-0.45,1.2],sh) } else { A.lean=0.24*sh; arm("R",[0.3+0.3*sh,0.16,1.3],1); arm("L",[0.3+0.3*sh,-0.16,1.3],1) } return }
  arm("R",off>0.3?[0.35,0.22,1.25+0.08*b]:[0.2,0.3,0.98+0.05*b],1); arm("L",[-0.08,-0.34,0.92],1); A.hy=0.06*c }
function ejCam(w,cut){ const P=ijSpot(w), k=w.C.men||1, hh=w.C.h*k, t=M3.show.hint.ij.t, nar=w.W<480; return {eye:[P[0]+(0.9-0.12*t)*k,hh*0.9,P[1]+(5.0-0.12*t)*k],at:[P[0]+0.05*k,hh*0.6,P[1]-0.2*k],fov:nar?36:28,cut,k:"open"} }
