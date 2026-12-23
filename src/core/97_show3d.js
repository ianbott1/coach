/* ===== EVERYONE ELSE AT THE MATCH, AND ITS SOUND =====
   Ian: "I am watching the actual sports game and every detail is fully realistic". The officials, each where his sport puts
   him; the coaches on the touchline; the real reserves on the bench (the men their photos show); and the noise. All of it is
   drawing and sound: it reads where the ball is and knows nothing else. */
const M3X={st:{},key:null};
const m3Off=(shirt,pant,o)=>Object.assign({shirt,trim:pant,num:[0.8,0.8,0.8],short:pant,dark:pant,pant,lid:[0.015,0.015,0.02]},o||{});
/* an official or a coach in long trousers, whatever the sport's own men wear */
function m3Cx(w,q){ const k=(q.cap?1:0)+(q.skate?2:0), Z=w.cx=w.cx||{}; return Z[k]=Z[k]||Object.assign({},w.C,{tank:0,pads:0,helmet:0,cap:q.cap?1:0,skate:q.skate?1:0}) }
function m3ExtPose(q,A,arm,s,T,slow){ const up=M3.party&&M3.party.fill===q.kit.fill, v=s.h%5;
  if(q.pose==="sit"&&!up){ A.cr=1.34; A.sit=1; A.lean=v===1?0.55:v===2?-0.1:0.16; A.face=q.pu; if(v===1){ arm("L",[0.42,-0.05,0.72],1); arm("R",[0.42,0.05,0.72],1) } else if(v===2){ arm("L",[0.19,0.05,0.7],1); arm("R",[0.255,-0.05,0.67],1); A.fold=1 } else { arm("L",[0.36,-0.17,0.6],1); arm("R",[0.36,0.17,0.6],1) } if(q.lift)A.jump=q.lift }
  else if(q.pose==="sig"){ if(q.pu!=null){ A.face=q.pu; A.hy=0 } m3Sig(q.sig,A,arm,T) }
  else if(q.pose==="armup"){ arm("R",[0.02,0.16,2.2],1) }
  else if(q.pose==="ump"){ A.cr=0.5; A.lean=0.42; A.wide=0.14; A.face=q.pu; arm("L",[0.3,-0.2,0.72],1); arm("R",[0.3,0.2,0.72],1) }
  else if(q.pose==="drop"){ A.lean=0.62; A.cr=0.28; A.face=q.pu; arm("R",[0.5,0.04,0.55],1); arm("L",[-0.12,-0.2,0.95],1) }
  else if(q.pose==="td"){ arm("L",[0.05,-0.2,2.1],1); arm("R",[0.05,0.2,2.1],1) }
  else if(q.pose==="point"){ A.face=q.pu; arm("R",[0.62,0.05,1.42],1) }
  else if(q.pose==="stand"&&!up){ if(q.lift)A.jump=q.lift; const c=(T*0.11+(s.h%37)/37)%1, m=c<0.55?v:(v+2)%5; if(m===0||m===3){ arm("L",[0.17,0.05,1.12],slow); arm("R",[0.235,-0.05,1.09],slow); A.fold=slow } else if(m===1){ arm("L",[-0.02,-0.27,0.98],slow); arm("R",[-0.02,0.27,0.98],slow); } else if(m===2&&q.boss){ const b=Math.sin(T*3.1+s.h); arm("R",[0.55,0.1,1.35+0.12*b],slow); arm("L",[0.12,-0.24,0.95],slow) } } }
/* the officials' hands. One set of signals for every sport, each a keyed movement in seconds from when it began: the football
   referee's calls, the basketball referee's, the plate umpire's. `d` is the side he points to (his left or right). */
function m3Sig(g,A,arm,T){ const t=g.t, k=g.k, on=m3Bump(t,g.t0||0,(g.t0||0)+0.28,g.t1||3,(g.t1||3)+0.35), b=Math.sin(T*9);
  if(g.pre==="fist"){ const v=m3Bump(t,0,0.2,(g.t0||1)-0.15,(g.t0||1)+0.1); if(v>0)arm("R",[0.04,0.18,2.2],v) }
  if(k==="hold"){ arm("L",[0.3,0.06,1.42],on); arm("R",[0.33,0.03+0.0*b,1.24+0.05*b*on],on) }                 // grasps the wrist
  else if(k==="pf"){ const c=Math.max(0,Math.sin(Math.min(t,1.7)*7.4)); arm("L",[0.24,-0.02,1.98],on); arm("R",[0.22,0.2-0.16*c,2.0],on) }   // chops one wrist with the other
  else if(k==="contact"){ arm("R",[0.62,0.08,1.38],on); arm("L",[-0.02,-0.27,0.98],on*0.8) }                  // one open hand straight out
  else if(k==="pi"){ const c=0.5+0.5*Math.sin(Math.min(t,1.9)*6.5); arm("L",[0.3+0.3*c,-0.16,1.42],on); arm("R",[0.3+0.3*c,0.16,1.42],on) }   // pushes with both hands
  else if(k==="fstart"){ const a=t*9; arm("L",[0.27+0.075*Math.cos(a),-0.1,1.3+0.075*Math.sin(a)],on); arm("R",[0.27-0.075*Math.cos(a),0.1,1.3-0.075*Math.sin(a)],on) }   // rolls one forearm over the other
  else if(k==="offside"){ arm("L",[0.03,-0.21,1.0],on); arm("R",[0.03,0.21,1.0],on) }   // both hands on his hips
  else if(k==="inc"){ const c=Math.sin(t*7.5); arm("L",[0.42,-0.36*c,1.12],on); arm("R",[0.42,0.36*c,1.06],on) }   // sweeps both arms across
  else if(k==="fd"){ const c=m3ck((t-0.05)/0.22,0,1); A.tw=(g.d||1)*0.22*on; const h=[0.16+0.22*c,(g.d||1)*(0.2+0.5*c),1.2+0.24*c]; arm((g.d||1)>0?"R":"L",h,on) }   // first down: the arm out, that way
  else if(k==="fist"){ arm("R",[0.04,0.18,2.2],on) }                                                         // stops the clock
  else if(k==="block"){ arm("L",[0.02,-0.26,0.98],on); arm("R",[0.02,0.26,0.98],on) }
  else if(k==="two"){ arm("R",[0.1,0.24,2.12],on); arm("L",[0.05,-0.2,0.9],0) }
  else if(k==="safe"){ const c=m3ck((t-0.12)/0.2,0,1); arm("L",[0.3-0.1*c,-0.1-0.62*c,1.32],on); arm("R",[0.3-0.1*c,0.1+0.62*c,1.32],on); A.lean=0.2*on }
  else if(k==="out"){ const p=m3Keys(t,[[0,0.3,1.1],[0.22,0.12,1.95],[0.42,0.46,1.5],[0.9,0.4,1.45]]); arm("R",[p[0],0.18,p[1]],on); A.lean=0.18*on }
  else if(k==="strike"){ const p=m3Keys(t,[[0,0.35,1.0],[0.2,0.5,1.4],[0.42,0.1,1.62],[1,0.12,1.55]]); arm("R",[p[0],0.34,p[1]],on); A.tw=0.25*on }
  if(g.d2&&t>(g.t1||3)+0.2){ const v=m3Bump(t,(g.t1||3)+0.25,(g.t1||3)+0.5,9,9.4), h=[0.26,g.d2*0.66,1.44]; arm(g.d2>0?"R":"L",h,v); arm(g.d2>0?"L":"R",[0.02,-g.d2*0.24,0.92],v) } }
/* one that moves: it makes for a spot at a man's pace */
function m3Go(id,x,z,dt,vmax){ let p=M3X.st[id]; if(!p||Math.hypot(p[0]-x,p[1]-z)>20)p=M3X.st[id]=[x,z,0,0]; const dx=x-p[0], dz=z-p[1], d=Math.hypot(dx,dz), v=d<0.7?0:Math.min(vmax||6,(d-0.4)*1.5), k=Math.min(1,dt*4); p[2]+=((d?dx/d*v:0)-p[2])*k; p[3]+=((d?dz/d*v:0)-p[3])*k; p[0]+=p[2]*dt; p[1]+=p[3]*dt; return p }
function m3Crew(w,T,dt,b,men,SF){
  const C=w.C, K=w.K, L=[], X=C.len/2, Z=C.wid/2, k0=m3Kit(w.kits[0]), k1=m3Kit(w.kits[1]), tm=w.teams||["home","away"], far=(a,c)=>Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1])+Math.abs(a[2]-c[2]);
  const off=(id,x,z,c,o)=>L.push(Object.assign({id:"off|"+K+"|"+(tm[0]||"")+"|"+id,ext:"off",kit:{fill:"#official"},o:{},x,z,c},o||{})), go=(id,x,z,c,o,v)=>{ const p=m3Go(id,x,z,dt,v); off(id,p[0],p[1],c,Object.assign({v:p},o||{})) };
  const bx=b[0], bz=b[2], hint=SF.hint||{}, black=[0.012,0.012,0.015];
  if(K==="soccer"){ if(!w.rk)w.rk=[[0.6,0.72,0.04],black,[0.02,0.42,0.6],[0.62,0.12,0.02]].map(c=>[Math.min(far(c,k0.shirt),far(c,k1.shirt)),c]).sort((a,c)=>c[0]-a[0])[0][1]; const c=m3Off(w.rk,black);
    const bk=hint.cut==="ref"?men.find(q=>q.star):null; M3.refp=null; if(bk){ const l=Math.hypot(bk.x,bk.z)||1, tx=bk.x-bk.x/l*1.35, tz=bk.z-bk.z/l*1.35, P0=M3X.st.ref; if(!P0||Math.hypot(P0[0]-tx,P0[1]-tz)>1.2)M3X.st.ref=[tx,tz,0,0]; const p=m3Go("ref",tx,tz,dt,2), an=Math.atan2(bk.z-p[1],bk.x-p[0]); M3.refp=[(p[0]+bk.x)/2,(p[1]+bk.z)/2,an+Math.PI/2]; off("ref",p[0],p[1],c,{v:[p[0],p[1],0,0],pose:"card",pu:an}) }
    else { const sd=M3X.rs=!M3X.rs?(bz>0?1:-1):M3X.rs*bz<-7?-M3X.rs:M3X.rs, P=M3X.st.ref||[bx,bz]; let tx=bx*0.86-Math.sign(bx||1)*3, tz=bz*0.45-sd*9, px=0, pz=0;
      men.concat([{x:bx,z:bz,far:6}]).forEach(q=>{ const r=q.far||2.6, dx=P[0]-q.x, dz=P[1]-q.z, l=Math.hypot(dx,dz)||0.1; if(l<r){ px+=dx/l*(r-l); pz+=dz/l*(r-l) } }); go("ref",px||pz?P[0]+px*2+(tx-P[0])*0.25:tx,px||pz?P[1]+pz*2+(tz-P[1])*0.25:tz,c,null,6.6) } [1,-1].forEach(s=>{ const xs=men.map(q=>q.x*s).sort((a,c)=>c-a), x=m3ck(Math.max(xs[1]||0,bx*s),0,X-0.5)*s; go("ar"+s,x,-s*(Z+0.9),c,null,7) }) }
  else if(K==="football"&&hint.fg){ const d=hint.dir||1, px=d*(C.len/2+2.6), st=m3Off([0.8,0.8,0.8],black,{stripe:1}), wh=m3Off([0.8,0.8,0.8],black,{stripe:1,lid:[0.85,0.85,0.85]}), kg=hint.kg||0; if(!kg)M3X.kgT=null; else if(M3X.kgT==null)M3X.kgT=T; const t=kg?T-M3X.kgT:0;
    /* a kick at goal: a man under each upright, and between them they say it: both arms up, or swept low and wide */
    [["fj",-3.15],["bj",3.15]].forEach(([id,z])=>off(id,px,z,st,Object.assign({cap:1,pu:d>0?Math.PI:0,v:[px,z,0,0]},kg>0&&t>0.12?{pose:"td"}:kg<0&&t>0.12?{pose:"sig",sig:{k:"safe",t,t0:0.1,t1:1.8}}:{pose:"stand"}))); { if(M3X.fgr==null||!(hint.kq>0))M3X.fgr=bx-d*4.5; off("r",M3X.fgr,4.6,wh,{cap:1,pose:"stand",pu:d>0?0:Math.PI,v:[M3X.fgr,4.6,0,0]}) } }
  else if(K==="football"&&!hint.fg){ const d=hint.dir||1, lx=M3.lx0!=null?M3.lx0:bx, st=m3Off([0.8,0.8,0.8],black,{stripe:1}), o={cap:1,pose:M3.party?"td":null}, dn=(bx-lx)*0.7; const wh=m3Off([0.8,0.8,0.8],black,{stripe:1,lid:[0.85,0.85,0.85]});
    const G=hint.sig||null, call=G&&hint.cut==="ref"; M3.refp=null; if(call){ if(M3X.refT!==G.id){ M3X.refT=G.id; M3X.st.r=[lx-d*13,9.5,0,0] } const p=m3Go("r",lx-d*13,9.5,dt,3); M3.refp=[p[0],p[1],Math.PI/2,1]; off("r",p[0],p[1],wh,{v:[p[0],p[1],0,0],cap:1,pose:"sig",pu:Math.PI/2,sig:G}) }
    else go("r",lx-d*11+dn,7.5,wh,G?Object.assign({},o,{pose:"sig",pu:G.k==="fd"?Math.PI/2:null,sig:G}):o);
    if(hint.flag){ const F=hint.flag, q=L[L.length-1]; q.flag=[lx+d*F[0],F[1],(F[2]-0.5)*C.wid] }
    go("u",lx-d*10+dn,-7.5,st,o); go("dj",lx+dn,Z+0.6,st,o); go("lj",lx+dn,-Z-0.6,st,o); go("sj",lx+d*17+dn,Z-0.8,st,o); go("fj",lx+d*17+dn,-Z+0.8,st,o); go("bj",m3ck(lx+d*23+dn,-X-5,X+5),3,st,o) }
  else if(K==="basketball"){ const c=m3Off([0.3,0.31,0.33],black); if(Math.abs(bx)>2.5||!M3X.bd)M3X.bd=bx<0?-1:1; const d=M3X.bd; const G=hint.sig, call=G&&hint.cut==="ref"; M3.refp=null; if(call){ const rx=d*(X-7.2), rz=4.3; if(M3X.refT!==G.id){ M3X.refT=G.id; M3X.st.lead=[rx-d*0.6,rz-0.5,0,0] } const p=m3Go("lead",rx,rz,dt,2.5); M3.refp=[p[0],p[1],Math.PI/2,1]; off("lead",p[0],p[1],c,{v:[p[0],p[1],0,0],pose:"sig",pu:Math.PI/2,sig:G}) } else go("lead",d*(X+0.75),-4.6,c,null,7); go("slot",d*7.6,Z+0.5,c,null,7); if(hint.tip){ if(!M3X.tp)M3X.st.trail=[0,-0.95,0,0]; go("trail",0,-0.95,c,hint.tip===2?"td":null,2) } else go("trail",d*2.6,-Z+0.4,c,null,7); M3X.tp=hint.tip||0 }
  else if(K==="hockey"){ const c=m3Off([0.8,0.8,0.8],black,{stripe:1}), o={skate:1,icehat:1}; if(hint.fo&&b)M3X.fo=[bx,bz,T]; const FO=M3X.fo&&T-M3X.fo[2]<0.6?M3X.fo:null; if(Math.abs(bx)>5||!M3X.bd)M3X.bd=bx<0?-1:1; const d=M3X.bd; if(FO&&M3X.st.l1&&Math.hypot(M3X.st.l1[0]-FO[0],M3X.st.l1[1]-FO[1])>5&&hint.fo&&!M3X.f0)M3X.st.l1=[FO[0]+0.4,FO[1]-3.4,0,0]; M3X.f0=!!FO; if(FO)go("l1",FO[0]*1,FO[1]-1.7,c,Object.assign({pose:hint.fo?"drop":null,pu:Math.PI/2},o),6); else go("l1",-7.4,-Z+0.9,c,o); go("r1",d*(X-3.4),bz>0?-Z+1.6:Z-1.6,c,o,8); const up=hint.arm?{pose:"armup"}:null; go("r2",m3ck(bx-d*(hint.arm?6:13),-20,20),bz>0?-Z+2:Z-2,c,up?Object.assign(up,o):o,8); M3.boxp=null; (hint.box||[]).forEach((e,s)=>{ if(!e)return; const x=(s?1:-1)*3.1, z=Z+0.95; L.push({id:"box|"+tm[s]+"|"+e[0],ext:"sub",kit:w.kits[s],o:{num:e[0]},c:s?k1:k0,pose:"sit",pu:-Math.PI/2,lift:0.46,x,z}); if(hint.cut==="box"&&(hint.side||0)===s)M3.boxp=[x,z] }); go("l2",7.4,Z-0.9,c,o) }
  else if(K==="baseball"){ const c=m3Off(black,[0.12,0.12,0.13]), o={cap:1}; { if(hint.pitch&&M3X.hp!==1)delete M3X.st.hp; M3X.hp=hint.pitch?1:0; const p=m3Go("hp",hint.pitch||!hint.chg&&Math.hypot(bx,bz)<4?0.25:-4.2,hint.pitch?3.5:2.2,dt,4); off("hp",p[0],p[1],c,{cap:1,v:p,pose:hint.ump&&hint.ump.w==="hp"?"sig":hint.pitch?"ump":null,sig:hint.ump,pu:-Math.PI/2}) } const uz=(n,a)=>hint.ump&&hint.ump.w===n?{cap:1,pose:"sig",sig:hint.ump,pu:a}:o; go("1b",23.5,-25,c,uz("1b",Math.PI*0.72)); go("2b",hint.pitch?-5:-3,-44,c,uz("2b",Math.PI*0.35)); go("3b",-23.5,-25,c,o);
    const f=M3.bat, s=f===w.kits[1].fill?1:0; if(f)[[25.5,-14],[-25.5,-14]].forEach((p,i)=>L.push({id:"bc|"+tm[s]+i,ext:"off",kit:{fill:f},o:{num:i?14:52},x:p[0],z:p[1],c:s?k1:k0,cap:1,pose:"stand",age:51})) }
  // the two benches: the men who didn't start, and the coach
  if(!M3.q&&w.teams){ const on={}; men.forEach(q=>{ if(q.o.num!=null)on[q.kit.fill+"|"+q.o.num]=1 });
    if(!w.bn)w.bn=[0,1].map(s=>{ const R=typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[tm[s]]||[]; return R.map((p,i)=>p?shirtNo(tm[s],i):null).filter(n=>n!=null).reverse() });
    const n={soccer:8,football:15,basketball:7,hockey:9,baseball:12}[K]; [0,1].forEach(s=>{ const kt=w.kits[s], c=s?k1:k0, sd=s?1:-1, nos=w.bn[s].filter(z=>!on[kt.fill+"|"+z]).slice(0,n), boss=m3Off(K==="soccer"?[0.02,0.022,0.03]:K==="football"?c.dark:[0.03,0.035,0.055],K==="football"?[0.3,0.26,0.18]:[0.025,0.028,0.04],{lid:c.shirt});
      nos.forEach((no,i)=>{ const e={id:"sub|"+tm[s]+"|"+no,ext:"sub",kit:kt,o:{num:no},c,pose:"sit",pu:Math.PI/2};
        if(K==="soccer"){ e.x=sd*(8+i*0.95); e.z=-Z-2.7 } else if(K==="basketball"){ e.x=sd*(5.6+i*0.86); e.z=-Z-0.85 } else if(K==="hockey"){ e.x=sd*(2.2+i*0.8); e.z=-Z-0.95; e.lift=0.3; if(i%4===3)e.pose="stand" }
        else if(K==="baseball"){ const sit=i%4===2, p=m3Dug(s?-1:1,10.4+i*1.27,sit?1.95:3.12); e.x=p[0]; e.z=p[1]; e.pose=sit?"sit":"stand"; e.pu=Math.atan2(-0.62,s?0.784:-0.784); e.cap=1 }
        else { const z=s?1:-1; e.pose="stand"; e.x=-17+i*2.35+((i*7)%5)*0.22; e.z=z*(Z+2.1+((i*5)%3)*0.75) } L.push(e) });
      const at=K==="soccer"?[sd*6.2,-Z-1.5]:K==="basketball"?[sd*(4.6+Math.sin(T*0.13+s)*0.5),-Z-0.45]:K==="hockey"?[sd*6,-Z-1.35]:K==="baseball"?m3Dug(s?-1:1,9.9,4.3):[2+s*3,(s?1:-1)*(Z+1.4)], p=K==="soccer"||K==="basketball"?m3Go("boss"+s,m3ck(bx*0.12+at[0],sd>0?3.4:-9,sd>0?9:-3.4),at[1],dt,1.5):null;
      (M3.boss=M3.boss||[])[s]=p||at; L.push({id:"coach|"+tm[s],ext:"off",boss:1,kit:{fill:kt.fill},o:{},x:p?p[0]:at[0],z:p?p[1]:at[1],v:p,c:boss,cap:K==="football"||K==="baseball",pose:"stand",lift:K==="hockey"?0.35:0,age:54}) }) }
  return L }
/* how near something is to happening: the crowd's noise and the crowd itself both follow it */
function m3Stir(w,bl,SF,dt){ const C=w.C, K=w.K; let x=0.12; if(bl){ const ax=Math.abs(bl[0]); if(K==="soccer")x+=0.6*m3ck((ax-26)/22,0,1); else if(K==="hockey")x+=0.5*m3ck((ax-10)/14,0,1); else if(K==="basketball")x+=0.45*m3ck(bl[1]/3-0.6,0,1); else if(K==="football")x+=(SF.hint&&SF.hint.pre?0.25:0.1)+0.5*m3ck((bl[1]-2)/3,0,1); else x+=0.8*m3ck((bl[1]-3)/10,0,1) }
  if(M3.party)x=w.kits[1]&&M3.party.fill===w.kits[1].fill?0.42:1; if(M3.rp&&M3.rp.on)x*=0.6; const e=M3X.ex||0; M3X.ex=e+(x-e)*Math.min(1,dt*(x>e?4:1.1)) }
/* he lets go of the bat as he runs, and it lies by the plate till the next man is up */
function m3Dropped(w,T,hint){ const B=M3.bdr; if(w.K!=="baseball"||!B||hint.pitch||hint.chg||T<=B.T+0.02||T-B.T>14)return; const k=B.k, t=T-B.T, u=Math.min(1,t/0.42), bo=t>0.42&&t<0.62?Math.sin((t-0.42)/0.2*Math.PI)*0.09:0, sx=B.h[0]<0?-1:1;
  const x=B.h[0]-sx*(0.35+0.5*u), z=B.h[2]+0.5*u, a=(sx<0?0.5:2.6)+(1-u)*2.4, y=Math.max(0.035,B.h[1]*(1-u*u)+0.035)+bo, h=[x,y,z], e=[x+Math.cos(a)*0.84*k,Math.max(0.045,y+0.5*(1-u)),z+Math.sin(a)*0.84*k], m=[h[0]*0.55+e[0]*0.45,h[1]*0.55+e[1]*0.45,h[2]*0.55+e[2]*0.45];
  m3Seg(h,0.026*k,h,0.026*k,[0.5,0.3,0.12],0.4); m3Seg(h,0.016*k,m,0.022*k,[0.5,0.3,0.12],0.4); m3Seg(m,0.024*k,e,0.036*k,[0.55,0.34,0.15],0.4) }
function m3Show(w,T,dt,b,men,SF){ m3Stir(w,b,SF,dt); { const rp=!!(M3.rp&&M3.rp.on); if(M3X.rp!==rp){ M3X.rp=rp; M3X.st={} } } if(M3X.key!==w.key){ M3X.key=w.key; M3X.st={}; M3X.bd=0 } m3Dropped(w,T,SF.hint||{}); const L=m3Crew(w,T,dt,b||[0,0,0],men,SF), e=M3.eye||[0,9,60], V=M3.vdir||[0,0,-1]; M3.xT=T; M3.xp={}; let n=0;
  const bs=SF.hint&&SF.hint.cut==="boss"&&M3.boss&&M3.boss[SF.hint.side||0];
  const cs=SF.hint&&SF.hint.cut==="man"?men.find(q=>q.star):null;
  L.forEach(q=>{ if(bs&&q.ext==="off"&&!q.boss&&Math.hypot(q.x-bs[0],q.z-bs[1])<3)return; if(cs&&Math.hypot(q.x-cs.x,q.z-cs.z)<4.5)return; if(M3.ask&&q.ext==="off"&&(q.boss||Math.hypot(q.x-e[0],q.z-e[2])<9))return; M3.xp[q.id]=[q.x,q.z,q.v?q.v[2]:0,q.v?q.v[3]:0]; q.nd=9; if(e&&V){ const dx=q.x-e[0], dz=q.z-e[2], f=dx*V[0]+dz*V[2]; if(f<(q.id.indexOf("slot")>0?9.5:2.6)||(M3.camK==="party"&&Math.hypot(dx,dz)<4)||Math.abs(dx*V[2]-dz*V[0])>f*M3.vw+3)return } n++; m3Man(q,w,T,dt,b,null) }); M3.xn=n; M3.xp={} }

/* ---- the noise: a crowd that swells as the ball gets somewhere, and what the ball and the men do ----
   One loop of made noise through two filters; every setting is also told to fade, so when the pictures stop so does the sound. */
let M3S=null;
function m3Hear(w,T,bl,SF,RP){ if(typeof audio!=="function"||typeof document!=="undefined"&&document.hidden)return; const n=M3X.sn=(M3X.sn||0)+1, dt0=m3ck(T-(M3X.hT||T),0,0.1); M3X.hT=T; if(typeof soundOn==="function"&&!soundOn())return; if(typeof live!=="undefined"&&live&&live.paused)return;
  const ac=audio(); if(!ac||ac.state!=="running")return; const t=ac.currentTime, K=w.K, C=w.C;
  try{ const CB=crowdBuild(ac); if(!M3S||M3S.ac!==ac)M3S={ac}; if(CB&&!M3S.lo){ const mk=b=>{ const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=b; s.loop=true; g.gain.value=0; s.connect(g); g.connect(ac.destination); s.start(0,Math.random()*b.duration); return g }; M3S.lo=mk(CB.talk); M3S.hi=mk(CB.roar) }   /* the house: talk under the play, and a roar that comes up with it (97_feel) */
    if(n%6===0){ const e=M3X.ex, set=(g,v)=>{ g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v,t,0.12); g.gain.setTargetAtTime(0,t+0.45,0.18) }; if(M3S.lo){ set(M3S.lo,0.16+0.12*e); set(M3S.hi,0.012+0.34*e*e) } if(e>(M3X.pk||0))M3X.pk=e; else if(!M3.party&&(M3X.pk||0)>0.55&&e<M3X.pk*0.72){ M3X.pk=0; if(!RP)crowd(ac,{f:470,q:0.9,peak:0.085,up:0.16,down:1.1}) } else if(M3.party)M3X.pk=0; else M3X.pk*=0.995 }
    if(typeof speedMult==="function"&&speedMult()>1.01)return;
    const hit=(f,q,pk,ms,ty)=>{ const s=ac.createBufferSource(), F=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=M3S.nb=M3S.nb||noiseBuf(ac,0.5); F.type=ty||"bandpass"; F.frequency.value=f; F.Q.value=q; g.gain.setValueAtTime(pk,t); g.gain.exponentialRampToValueAtTime(0.0001,t+ms/1000); s.connect(F); F.connect(g); g.connect(ac.destination); s.start(t,Math.random()*0.2); s.stop(t+ms/1000+0.02) };
    M3.evs.forEach(e=>{ if(e.snd||e.t>T||T-e.t>0.25)return; e.snd=1; const p=m3ck((e.v||8)/26,0.2,1);
      if(e.kind==="rel"){ if(K==="soccer"){ tone(ac,{f:130,glide:52,dur:0.09,peak:0.16*p}); hit(1500,0.8,0.05*p,35) } else if(K==="hockey")hit(2300,2.2,0.2*p,45); }
      else if(e.kind==="get"){ if(K==="hockey")hit(1700,2,0.05,30); else if(K==="football"||K==="baseball")hit(K==="baseball"?900:420,1.2,0.09,60) }
      else if(e.kind==="check"){ hit(170,0.7,0.36,150,"lowpass"); hit(900,0.9,0.12,220); hit(3100,1.2,0.03,260) }
      else if(e.kind==="tackle"&&K==="football"){ hit(210,0.7,0.34,140,"lowpass"); hit(1200,1.4,0.07,50) }
      else if(e.kind==="fall"&&!RP)[0,1].forEach(i=>tone(ac,{f:2650+i*90,type:"sine",at:0.28,dur:0.24,peak:0.02,vib:32})) });
    if(K==="basketball"&&!RP&&Math.random()<dt0*1.5&&bl)tone(ac,{f:2300+Math.random()*900,glide:1700+Math.random()*700,dur:0.07+Math.random()*0.05,peak:0.012,type:"triangle"});
    const P=M3X.pb; if(bl&&P&&P.k===SF.key&&T>P.T&&T-P.T<0.2){ const D=T-P.T, vy=(bl[1]-P.y)/D, vz=(bl[2]-P.z)/D; if(P.vy<-1.6&&vy>0.6&&bl[1]<0.8){ if(K==="basketball"){ tone(ac,{f:118,glide:74,dur:0.075,peak:0.1}); hit(500,1,0.035,30) } else if(K==="soccer")tone(ac,{f:95,glide:60,dur:0.05,peak:0.04}) }
      if(K==="baseball"&&P.vz>14&&vz<-6){ hit(1900,1.1,0.42,60); tone(ac,{f:640,glide:300,dur:0.06,peak:0.14,type:"triangle"}) } else if(K==="baseball"&&P.vz>14&&Math.abs(vz)<4)hit(700,1,0.2,70); M3X.pb={k:SF.key,T,y:bl[1],z:bl[2],vy,vz} } else M3X.pb=bl?{k:SF.key,T,y:bl[1],z:bl[2],vy:0,vz:0}:null;
    const N=M3.net; if(N&&N!==M3X.net&&T>=N.t){ M3X.net=N; if(T-N.t<0.4)hit(3600,0.7,0.11,190,"highpass") }
  }catch(e){} }
/* ---- before the first whistle: the ground from above with the two names, then along the two line-ups, face by face ----
   The full match only, at normal or slow speed; a click, or Pause, goes straight to the start. The wait it uses is the one
   the match already took before its first stretch, made longer, so nothing of the game is kept back. */
function m3Starters(team,side){ const R=(SEA.roster&&SEA.roster[team])||[], K=m3Kind(), H=new Set(SEA.talent&&SEA.talent.active?SEA.talent.active(team).map(x=>x.idx):[]), n={soccer:11,football:11,basketball:5,hockey:6,baseball:9}[K]; let L=null;
  try{ const X=K==="soccer"&&live.eng&&live.eng.S&&live.eng.S[side]; if(X&&X.on){ const q=X.on.reduce((a,u)=>a.concat(u),[]).filter(i=>typeof i==="number"&&R[i]); if(q.length===11)L=q } }catch(e){}
  if(!L){ L=[]; for(let i=0;i<R.length&&L.length<n;i++)if(R[i]&&!H.has(i))L.push(i) } return L.slice(0,n) }
function m3Open(){ if(typeof live==="undefined"||!live||!live.g||live.ff||live.drives.length||typeof hlMode!=="function"||hlMode()!=="full"||typeof hlCan!=="function"||!hlCan()||!m3On()||(typeof speedMult==="function"&&speedMult()>1.01))return 0;
  if(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches)return 0;
  const g=live.g; try{ M3.op={L:live,t0:Date.now(),a:2900,b:3300,A:[m3Starters(g.home,"home"),m3Starters(g.away,"away")]} }catch(e){ return 0 } M3.op.ms=M3.op.a+2*M3.op.b;
  const lp=()=>{ if(!m3OpOn())return; if(HL.cv&&HL.cv.isConnected&&!(typeof hlAmbOn==="function"&&hlAmbOn()&&HL.amb))hlDraw(null,0); requestAnimationFrame(lp) }; requestAnimationFrame(lp); return M3.op.ms }
function m3OpOn(){ const O=M3.op; if(!O)return false; const L=typeof live!=="undefined"?live:null; if(L===O.L&&!L.done&&!L.pb&&!L.drives.length&&!HL.cur&&!L.ask&&!L.paused&&Date.now()-O.t0<O.ms)return true;
  M3.op=null; M3.st.clear(); M3.buf=[]; M3.evs=[]; M3.camS=null; M3.camK=null; M3.bst=null; M3.own=null; M3X.st={}; M3.wipe=HLK.now||Date.now(); return false }
function m3OpSkip(){ if(!M3.op)return false; M3.op.t0=0; m3OpOn(); if(live&&live.timer&&!live.paused&&!live.done){ clearTimeout(live.timer); live.timer=setTimeout(liveTick,60) } return true }
/* where each man stands: soccer, basketball and hockey in one row across the middle, football's elevens on the two sides of
   the halfway line, baseball's nines along the two base lines */
function m3OpSpot(K,s,i){ const d=s?1:-1; if(K==="baseball"){ const t=9+i*1.25, r=Math.SQRT1_2; return [-d*-1*t*r-d*0.5,-t*r,s?Math.PI*0.25:Math.PI*0.75] }
  const gap=K==="hockey"?1.35:K==="basketball"?1.1:K==="football"?1.15:1.0, z=K==="basketball"?-1.4:K==="hockey"?-2:-3; return [d*(1.5+i*gap),z,Math.PI/2] }
function m3OpDraw(q,W,H){ const O=M3.op, w=M3.world, K=w.K, e=Date.now()-O.t0, g=live.g, us=K!=="soccer", pt=e<O.a?0:e<O.a+O.b?1:2, part=us&&pt?3-pt:pt;   // the visitors first, and "at", as an American broadcast has it
  const px=X=>X/w.mx+W/2, py=Z=>(Z+w.oz)/w.my, tm=[g.home,g.away];
  [0,1].forEach(s=>O.A[s].forEach((ix,i)=>{ const p=m3OpSpot(K,s,i), R=SEA.roster[tm[s]], nm=R[ix]?String(R[ix].n).split(" ").slice(-1)[0]:""; hlPlayer(q,px(p[0]),py(p[1]),6,w.kits[s],{num:shirtNo(tm[s],ix),dir:p[2],sub:part===s+1?nm:""}) }));
  m3Hint({op:Math.max(1,e)}); const sky=m3Sky(w).k, when=w.C.indoor?"":{day:"Afternoon kick-off",dusk:"Evening light",grey:"Grey skies",night:"Under the lights"}[sky];
  if(part===0)M3.hud.push(x=>m3OpCard(x,W,H,us?[tm[1],tm[0]]:tm,us?[w.ink[1],w.ink[0]]:w.ink,K==="soccer"||K==="football"||K==="hockey"||K==="basketball"||K==="baseball"?when.replace("kick-off",K==="baseball"?"first pitch":"kick-off"):"",m3ck(e/450,0,1)*m3ck((O.a-e)/260,0,1),us?"AT":"V"));
  else hlBanner(q,W,H,tm[part-1],w.ink[part-1],(e-O.a-(pt-1)*O.b)/1200) }
function m3OpCard(x,W,H,tm,kits,sub,a,v){ const f=Math.max(18,Math.min(W/15,H/9)), y=H*0.72, half=Math.min(W*0.46,f*8.2), h=f*1.7; x.save(); x.globalAlpha=a; x.textBaseline="middle"; x.font=`800 ${Math.round(f)}px 'Barlow Condensed',Impact,sans-serif`;
  [0,1].forEach(s=>{ const d=s?1:-1, l=s?W/2+f*0.75:W/2-f*0.75-half; x.fillStyle="rgba(10,12,18,.88)"; x.fillRect(l,y-h/2,half,h); x.fillStyle=kits[s].fill; x.fillRect(s?l+half-f*0.28:l,y-h/2,f*0.28,h); x.fillStyle="#fff"; x.textAlign="center"; x.fillText(String(tm[s]).toUpperCase(),l+half/2,y+2,half-f*0.9) });
  x.fillStyle="#F2D24B"; x.fillRect(W/2-f*0.75,y-h/2,f*1.5,h); x.fillStyle="#14161C"; x.textAlign="center"; x.font=`800 ${Math.round(f*(v==="AT"?0.72:1))}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(v,W/2,y+2); if(sub){ x.font=`600 ${Math.round(f*0.48)}px 'Barlow',system-ui,sans-serif`; x.fillStyle="#fff"; x.shadowColor="rgba(0,0,0,.8)"; x.shadowBlur=6; x.fillText(sub,W/2,y+h*0.95) } x.restore() }
/* who the close-up shows: his number, name and place, and his season so far (nothing about tonight, nothing about ratings) */
function m3Strap(x,W,H,w,men,SF,u){ if(u<=0)return; const h=SF.hint||{}, tm=w.teams||[]; let a="", b="", no="", ink="#888"; if(h.cut==="ref"&&h.sig){ no=" "; a=h.sig.a||""; b=h.sig.b||""; ink=h.sig.ink||"#F2D24B"; if(!a)return } else if(h.cut==="box"){ const s=h.side||0, e=(h.box||[])[s]; if(!e)return; no=e[0]; a=e[1]; b="Two minutes"+(e[2]?", "+e[2]:""); ink=w.ink[s].fill } else if(h.cut==="boss"){ const s=h.side||0; if(!tm[s])return; a=tm[s]; b=w.K==="soccer"?"Manager":"Head coach"; ink=w.ink[s].fill }
  else { const q=men.find(z=>z.star), v=q&&typeof m3Who==="function"?m3Who(w,q):null; if(!v||!v.n)return; ink=(w.ink[w.kits.findIndex(k=>k.fill===q.kit.fill)]||q.kit).fill; no=q.o.num!=null?String(q.o.num):""; a=v.n; let sl=""; try{ sl=v.p&&v.p.st2&&v.p.st2.g&&typeof statLine==="function"?String(statLine(v.pos,v.p.st2)||"").replace(/<[^>]*>/g,""):"" }catch(e){} b=(v.pos?v.pos:"")+(sl?(v.pos?" \u00b7 ":"")+sl:"") }
  const f=Math.max(15,Math.round(W/40)), g=Math.max(11,Math.round(W/64)), e=1-Math.pow(1-u,3), l=Math.round(W*0.035), hh=f*1.5+(b?g*1.7:0), y=Math.round(Math.min(H*0.79,H-hh-H*0.05)); x.save(); x.textBaseline="middle"; x.textAlign="left"; x.font=`700 ${f}px 'Barlow Condensed',Impact,sans-serif`; const nw=no?x.measureText(no).width+f*0.9:f*0.35, aw=x.measureText(a).width; x.font=`500 ${g}px 'Barlow',system-ui,sans-serif`; while(b.length>12&&x.measureText(b).width>W*0.6)b=b.replace(/[\s,\u00b7]*\S+$/,"");
  const tw=nw+Math.max(aw,x.measureText(b).width)+f*1.1; x.beginPath(); x.rect(l,y,tw*e,hh); x.clip(); x.fillStyle="rgba(10,12,18,.86)"; x.fillRect(l,y,tw,hh); x.fillStyle=ink; x.fillRect(l,y,nw,hh); const lt=hlLum(ink)>0.45; if(no){ x.fillStyle=lt?"#14161C":"#fff"; x.textAlign="center"; x.font=`800 ${f}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(no,l+nw/2,y+hh/2+1) }
  x.textAlign="left"; x.fillStyle="#fff"; x.font=`700 ${f}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(a,l+nw+f*0.45,y+f*0.82); if(b){ x.fillStyle="rgba(255,255,255,.78)"; x.font=`500 ${g}px 'Barlow',system-ui,sans-serif`; x.fillText(b,l+nw+f*0.45,y+f*1.42+g*0.55) } x.restore() }
function m3OpCam(w){ const O=M3.op, C=w.C, K=w.K, e=M3.show.hint.op, pt=e<O.a?0:e<O.a+O.b?1:2, part=K!=="soccer"&&pt?3-pt:pt, cut=O.sh!==part, narrow=w.W<480; O.sh=part;
  if(part===0){ const u=e/O.a; if(C.fan)return {eye:[hlLerp(-17,-7,u),hlLerp(44,37,u),hlLerp(42,31,u)],at:[5,4,-46],fov:narrow?56:50,cut,k:"open",wide:1}; if(C.indoor){ const X=C.len/2, Z=C.wid/2; return {eye:[hlLerp(-X*0.75,-X*0.45,u),hlLerp(11.5,8.5,u),Z+1.2],at:[X*0.12,1.5,-Z*0.35],fov:narrow?58:52,cut,k:"open"} } { const lz=w.nearZ+24; return {eye:[hlLerp(-78,-60,u),hlLerp(47,38,u),hlLerp(lz+3,lz-7,u)],at:[4,1,-6],fov:narrow?50:42,cut,k:"open",wide:1} } }
  const s=part-1, u=m3ck((e-O.a-(pt-1)*O.b)/O.b,0,1), n=O.A[s].length, k=s?hlLerp(0.6,n-1.4,u):hlLerp(n-1.4,0.6,u), a=m3OpSpot(K,s,0), b=m3OpSpot(K,s,1), P=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k], ang=a[2]+(s?0.42:-0.42), hh=C.h*C.men, D=narrow?3.6:3.0;
  return {eye:[P[0]+Math.cos(ang)*D,hh*0.93,P[1]+Math.sin(ang)*D],at:[P[0],hh*0.83,P[1]],fov:narrow?34:32,cut,k:"open"} }
/* baseball's pitch as a telecast marks it: the strike zone as a box over the plate, where each pitch of the at-bat went, and
   the last one's speed and kind. Nothing is marked before the ball is in the mitt */
function m3Zone(x,W,H,pr,Z){ const z0=0.2, c=[[-0.25,1.1],[0.25,1.1],[0.25,0.49],[-0.25,0.49]].map(p=>pr([p[0],p[1],z0])); if(c.some(p=>!p))return; const w=Math.abs(c[1][0]-c[0][0]);
  x.save(); x.beginPath(); c.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle="rgba(255,255,255,.07)"; x.fill(); x.lineWidth=Math.max(1.2,W/620); x.strokeStyle="rgba(255,255,255,.8)"; x.stroke();
  const f=Math.max(9,Math.round(W/74)); x.textAlign="center"; x.textBaseline="middle"; x.font=`700 ${Math.round(f*0.86)}px 'Barlow Condensed',Impact,sans-serif`;
  Z.mk.forEach((m,i)=>{ const p=pr([m[0],m[1],z0]), last=i===Z.mk.length-1&&m[3]!=null; if(!p)return; const r=Math.max(4,w*0.13)*(last?1+0.5*Math.max(0,1-m[3]/0.3):1); x.globalAlpha=last?1:0.62; x.beginPath(); x.arc(p[0],p[1],r,0,Math.PI*2); x.fillStyle=m[2]==="B"||m[2]==="B4"||m[2]==="H"?"#2E8B57":m[2]==="X"?"#2B62C9":"#C8332B"; x.fill(); x.lineWidth=1; x.strokeStyle="#fff"; x.stroke(); if(r>4.6){ x.fillStyle="#fff"; x.fillText(String(i+1),p[0],p[1]+0.5) } });
  x.globalAlpha=1; if(Z.sp&&Z.a>0.12){ const a=m3ck((Z.a-0.12)/0.2,0,1), n=String(Z.sp.mph), k=String(Z.sp.t||"").toUpperCase(), f2=Math.round(f*1.55); x.globalAlpha=a; x.font=`800 ${f2}px 'Barlow Condensed',Impact,sans-serif`; const n1=x.measureText(n+" MPH").width; x.font=`600 ${f}px 'Barlow Condensed',Impact,sans-serif`; const bw=Math.max(n1,x.measureText(k).width)+f*1.6, bh=f*3.4, l=W-bw-8, t=H*0.2; x.fillStyle="rgba(10,12,18,.84)"; hlRound(x,l,t,bw,bh,4); x.fill(); x.fillStyle="#F4C95D"; x.fillRect(l,t,3,bh); x.fillStyle="#fff"; x.fillText(k,l+bw/2+1,t+bh*0.75); x.font=`800 ${f2}px 'Barlow Condensed',Impact,sans-serif`; x.fillText(n+" MPH",l+bw/2+1,t+bh*0.36) }
  x.restore() }
