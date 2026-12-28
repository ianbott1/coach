/* ===== THE MANAGERS REACT =====
   Ian, 27 December 2026 (note 78): "You should see managers reactions to things at times, like if they are heated or yelling at the refs". They stood with their hands on their hips
   through everything. A sport says what has just been seen to happen (m3Rx: whose manager, which reaction, how long ago); this file is what he does about it, and who he does it to.
   Drawing only: which one, and whether the picture goes to him, is by the hash of the play. Nothing here is a booking or a technical foul: those would have to be in the books. */
const M3RX={
  /* kind: seconds it lasts, is he talking, is there an official in front of him */
  rail:{d:3,talk:1,off:1}, why:{d:2.6,talk:1,off:0}, whyo:{d:2.8,talk:1,off:1}, shout:{d:2.6,talk:1,off:0}, head:{d:2.8,talk:0,off:0}, clap:{d:2.6,talk:0,off:0}, fist:{d:2.2,talk:1,off:0}, watch:{d:2.8,talk:1,off:1}, turn:{d:2.6,talk:0,off:0} };
/* one in n of these, the same one every time the play is drawn */
function m3RxPick(key,n){ let h=strHash("rx|"+key)>>>0; h=Math.imul(h^h>>>15,0x2c1b3c6d); h=Math.imul(h^h>>>12,0x297a2d39); return ((h^h>>>15)>>>0)%n } /* stirred: keys that differ by a letter came out odd or even together, so football only ever clapped and never punched the air */
function m3Rx(s,k,t,why){ if(M3RX.off||!M3RX[k]||t<0||t>M3RX[k].d+0.6)return false; m3Hint({cut:"boss",side:s,why,rx:{s,k,t:Math.min(t,M3RX[k].d)}}); return true } /* a little longer than the reaction: the picture stays with him rather than jumping away for its last few frames */
/* which way the pitch is from where he stands */
function m3RxBase(K,x,z){ return K==="baseball"?Math.atan2(-0.62,-0.784*Math.sign(x||1)):Math.atan2(-Math.sign(z||-1),0) }
/* what this side's manager is doing now: what the sport says, or the celebration he can see */
function m3RxOf(w,hint,s,T){ if(M3RX.off||hint.fin||hint.tmo)return null; const r=hint.rx; if(r)return r.s===s?r:null; const P=M3.party; if(!P||P.fill==null){ M3X.rxp=null; return null } if(M3X.rxp==null||T<M3X.rxp)M3X.rxp=T; const t=T-M3X.rxp, us=w.kits[s]&&w.kits[s].fill===P.fill, h=m3RxPick(M3.show.key+"|"+s,2), k=us?(h?"fist":"clap"):(h?"head":"turn"); return t<6?{s,k,t:Math.min(t,M3RX[k].d-0.6),bg:1}:null }
/* the official he is talking to: beside him, nearer the pitch, on the far side from the lens */
function m3RxMan(w,K,r,x,z){ if(!M3RX[r.k].off||r.bg||!/^(soccer|football|basketball)$/.test(K))return null; const b=m3RxBase(K,x,z), sg=r.s?-1:1, a=b-sg*1.12, ox=x+Math.cos(a)*1.22, oz=z+Math.sin(a)*1.22, blk=[0.012,0.012,0.015], g=[0.8,0.8,0.8], c=K==="soccer"?m3Off(w.rk||[0.6,0.72,0.04],blk):K==="football"?m3Off(g,blk,{stripe:1}):m3Off([0.32,0.33,0.36],blk);
  return {id:"off|rx|"+r.s,ext:"off",boss:0,rxo:r,kit:{fill:"#official"},o:{},x:ox,z:oz,v:[ox,oz,0,0],c,cap:K==="football",pose:"stand",pu:Math.atan2(z-oz,x-ox),age:40} }
function m3RxPose(q,A,arm,s,T){ const o=q.rxo, r=o||q.rx; if(!r)return false; if(q.lift)A.jump=q.lift; const D=M3RX[r.k].d, t=r.t, e=m3Bump(t,-0.12,0.22,D-0.35,D+0.1), h=(s.h%13)/13;
  if(o){ /* he has heard it before: palms down, and a shake of the head */ const p=0.5+0.5*Math.sin(t*5.2); A.act=1; A.face=q.pu; A.lean=-0.03; A.hy=0.16*Math.sin(t*4.1)*m3Bump(t,0.9,1.2,D-0.4,D); arm("R",[0.34,0.17,1.02+0.09*p],1); arm("L",[0.3,-0.17,1.0+0.09*p],1); return true }
  const b=m3RxBase(M3.world&&M3.world.K||"soccer",q.x,q.z), off=q.rxf; A.act=1; A.face=off!=null?off:b; const k=r.k, y=M3RX[k].talk?m3ck(0.42+0.5*Math.sin(t*13+h*6)+0.3*Math.sin(t*20.7),0,1)*m3Bump(t,0.05,0.25,D-0.6,D-0.2):0;
  q.jaw=0.15*y+0.85*y*(k==="shout"||k==="fist"?1:0.8); q.mad=(k==="clap"||k==="fist")?-0.7*e:e;
  if(k==="rail"){ /* right up to him, one hand cutting down on every word, the other thrown out toward the pitch */ const c=Math.max(0,Math.sin(t*7.4)), z=0.5+0.5*Math.sin(t*2.1); A.lean=0.17*e+0.05*c; A.nod=0.1*c; arm("R",[0.46+0.06*c,0.1,1.46-0.3*c],1); arm("L",[0.12+0.22*z,-0.5,1.1+0.22*z],1) }
  else if(k==="why"||k==="whyo"){ /* both arms out, palms up: what was that? */ const z=m3Bump(t,0,0.3,1.05,1.35), z2=m3Bump(t,1.3,1.6,D-0.5,D-0.1), g=Math.max(z,z2); A.lean=0.1-0.12*g; A.nod=-0.12*g; A.hy=0.14*Math.sin(t*3.3); arm("L",[0.3+0.06*g,-0.24-0.2*g,0.98+0.2*g+0.04*Math.sin(t*9)*g],1); arm("R",[0.3+0.06*g,0.24+0.2*g,0.98+0.2*g+0.04*Math.sin(t*9+0.6)*g],1) }
  else if(k==="shout"){ /* hands round his mouth, then where he wants them */ const u=m3Bump(t,-0.1,0.2,1.35,1.6); A.lean=0.14; if(u>0.5){ arm("L",[0.24,-0.095,1.47],1); arm("R",[0.24,0.095,1.47],1) } else { const p=Math.sin((t-1.5)*8); arm("R",[0.6,0.24+0.12*p,1.42],1); arm("L",[0.02,-0.27,0.98],1) } }
  else if(k==="head"){ /* hands on his head, and down over his face */ const d=m3ck((t-1.5)/0.7,0,1); A.lean=0.02+0.22*d; A.nod=0.1+0.4*d; A.tw=0.06*Math.sin(t*1.7); arm("L",[hlLerp(0.07,0.2,d),hlLerp(-0.1,-0.065,d),hlLerp(1.7,1.6,d)],1); arm("R",[hlLerp(0.07,0.2,d),hlLerp(0.1,0.065,d),hlLerp(1.7,1.6,d)],1) }
  else if(k==="turn"){ /* he can't look: away from it, a hand thrown down */ const v=hlEase(m3ck((t-0.35)/0.7,0,1)), f=m3Bump(t,0.15,0.4,0.55,0.95); A.face+=v*2.1*(h<0.5?1:-1); A.lean=0.06+0.1*v; A.nod=0.3*v; arm("R",[0.25+0.2*f,0.28,1.0+0.45*f-0.25*v],1); arm("L",[-0.02,-0.27,0.98],1) }
  else if(k==="clap"){ const c=Math.abs(Math.sin(t*9.2)); A.lean=0.06; arm("L",[0.38,-0.035-0.13*c,1.3],1); arm("R",[0.38,0.035+0.13*c,1.33],1) }
  else if(k==="fist"){ const p=Math.max(m3Bump(t,0.05,0.25,0.35,0.6),m3Bump(t,0.6,0.8,0.95,1.25),0.8*m3Bump(t,1.2,1.4,1.55,1.9)); A.lean=0.1+0.1*p; A.cr=0.12*p; arm("R",[0.34,0.2,1.05+0.5*p],1); arm("L",[0.24,-0.24,1.05+0.22*p],1) }
  else if(k==="watch"){ /* his wrist up, and a finger on it */ const p=Math.max(0,Math.sin(t*8)); A.lean=0.1; A.nod=0.05; arm("L",[0.33,-0.02,1.32],1); arm("R",[0.31+0.04*p,0.06,1.38+0.05*p],1) }
  return true }
/* the picture of it: from the pitch, wide enough for the two of them */
function m3RxCam(w,T,hint,narrow){ const r=hint.rx, B=M3.boss&&M3.boss[r.s]; if(!B)return null; const K=w.K, two=M3RX[r.k].off&&/^(soccer|football|basketball)$/.test(K), id="rx|"+r.s+"|"+M3.show.key, b=m3RxBase(K,B[0],B[1]), sg=r.s?-1:1, S=M3.nr1, cut=!S||S.id!==id||M3.camK!=="near1", a=b+sg*0.34+0.05*r.t*sg, D=K==="hockey"?4.6:5.4, m=two?0.42:0, oa=b-sg*1.12, at=[B[0]+Math.cos(oa)*1.22*m,K==="hockey"?1.88:1.46,B[1]+Math.sin(oa)*1.22*m]; M3.camS=null; if(cut)M3.nr1={id,a,D,at,t:T}; else S.at=at;
  return {eye:[at[0]+Math.cos(a)*D,K==="hockey"?2.45:1.6,at[2]+Math.sin(a)*D],at,fov:(two?23:20.5)*(narrow?1.12:1),cut,k:"near1"} }
