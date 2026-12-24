/* ===== WHO STANDS ROUND THE PLAY =====
   Ian, 23 December 2026: "look for anything that doesn't look 100% realistic". Between the lines and the seats there is always somebody:
   photographers low behind the goal or under the basket, ball kids, stewards watching the crowd and not the match, the men with the
   chain, the scorers at their table, the next batter on deck, substitutes keeping warm. Drawing only: each has his place and looks at the ball. */
const M3RING={};
function m3Ring(w,T,dt,b,men,SF,k0,k1){ const C=w.C, K=w.K, L=[], X=C.len/2, Z=C.wid/2, tm=w.teams||["home","away"], hint=SF.hint||{}, bx=b[0], bz=b[2], blk=[0.014,0.014,0.018], vis=[0.62,0.72,0.02], dim=[0.05,0.055,0.07];
  if(M3.q||M3.soft)return L;
  const add=(id,x,z,o,c)=>{ const q=Object.assign({id:"ring|"+K+"|"+tm[0]+"|"+id,ext:"off",kit:{fill:"#official"},o:{},x,z,c:c||m3Off(dim,blk),ring:1},o||{}); L.push(q); return q }, look=(x,z)=>Math.atan2(bz-z,bx-x), lkF=i=>typeof m3FanLook==="function"?(M3RING[i]=M3RING[i]||m3FanLook(i)):null;
  const coat=i=>m3Off([[0.03,0.035,0.05],[0.09,0.1,0.12],[0.05,0.07,0.05],[0.12,0.09,0.05]][i%4],[blk,[0.03,0.04,0.08],[0.1,0.085,0.06]][i%3]), shot=(i,x,z,low)=>add("ph"+i,x,z,{pose:"snap",low:low?1:0,hold:"cam",pu:look(x,z),fs:1,cap:i%3===0?1:0,lk:i%4===1?lkF(8):undefined},coat(i));
  if(K==="soccer"){ [-1,1].forEach((s,j)=>{ [-13.4,-12.1,-10.7,-9.6,9.4,10.8,12.0,13.5].forEach((z,i)=>shot(j*8+i,s*(X+3.4+(i%3)*0.35),z)); [-23,23].forEach((z,i)=>add("kid"+j+i,s*(X+2.6),z,{pose:"kid",hold:i?"ball":null,pu:look(s*(X+2.6),z),lk:lkF(11)},m3Off(k0.shirt,k0.short)));
      [-19,-4,17].forEach((z,i)=>add("st"+j+i,s*(X+6.1),z,{pose:"guard",pu:s>0?0:Math.PI,fs:1,cap:i===1?1:0,lk:i===2?lkF(6):undefined},m3Off(vis,blk))) });
    [-47,-36,-22,22,37,47].forEach((x,i)=>add("sf"+i,x,-Z-2.35,{pose:"guard",pu:-Math.PI/2,fs:1,cap:i%2,lk:i===3?lkF(3):undefined},m3Off(vis,blk))); [-41,-29,29,42].forEach((x,i)=>add("kf"+i,x,-Z-1.5,{pose:"kid",hold:i%2?"ball":null,pu:look(x,-Z-1.5),lk:lkF(11)},m3Off(k0.shirt,k0.short)));
    add("4th",0.4,-Z-1.3,{pose:"stand",pu:look(0.4,-Z-1.3)},m3Off(blk,blk)); }
  else if(K==="basketball"){ [-1,1].forEach((s,j)=>[-6.4,-5.4,-4.5,-3.3,3.2,4.2,5.3,6.3].forEach((z,i)=>{ if(i===2||i===5)return; shot(j*8+i,s*(X+1.35),z,1) }));
    [-3.1,-1.6,-0.2,1.3,2.9].forEach((x,i)=>add("tb"+i,x,-Z-1.3,{pose:"desk",pu:Math.PI/2+(i-2)*0.05,fs:1,lk:i===1?lkF(6):i===3?lkF(3):undefined},m3Off(i===2?[0.25,0.26,0.28]:[0.04,0.045,0.06],blk)));
    [-1,1].forEach(s=>add("mop"+s,s*(X+1.2),-s*1.9,{pose:"kid",low:1,pu:look(s*(X+1.2),-s*1.9),lk:lkF(11)},m3Off(k0.shirt,blk))) }
  else if(K==="hockey"){ [0,1].forEach(s=>add("eq"+s,(s?1:-1)*8.9,-Z-1.5,{pose:"stand",lift:0.35,pu:Math.PI/2},m3Off((s?k1:k0).shirt,blk))); [-1,1].forEach(s=>add("pb"+s,s*1.5,Z+1.1,{pose:"stand",lift:0.3,pu:-Math.PI/2},m3Off([0.3,0.31,0.33],blk))) }
  else if(K==="football"&&!hint.fg){ const d=hint.dir||1, lx=M3.lx0!=null?M3.lx0:bx, st=m3Off([0.75,0.75,0.75],blk), z=-Z-2.0; let g=M3RING.g; if(hint.togo!=null)M3RING.g=g=hint.togo; const x1=lx+d*Math.min(g==null?10:g,30)*0.914, o={pose:"pole",hold:"pole",pu:Math.PI/2,cap:1};
    const mv=(id,x,zz,oo,c)=>{ const p=m3Go("ch"+id,x,zz,dt,5), on=Math.hypot(p[2],p[3])>0.6; add("ch"+id,p[0],p[1],Object.assign({v:p},oo,on?{pu:Math.atan2(p[3],p[2])}:{}),c) }; if(!hint.ko){ mv("a",x1-d*9.14,z,o,m3Off([0.85,0.32,0.02],blk)); mv("b",x1,z,o,m3Off([0.85,0.32,0.02],blk)); mv("c",lx,z+0.15,Object.assign({},o,{hold:"box"}),m3Off([0.85,0.32,0.02],blk)) }
    [-1,1].forEach((s,j)=>{ [-17,-14.5,-12,12.5,14,17].forEach((zz,i)=>shot(j*6+i,s*(X+3.2),zz)); [-9,2,10].forEach((zz,i)=>add("gd"+j+i,s*(X+6),zz,{pose:"guard",pu:s>0?0:Math.PI,fs:1,cap:1},m3Off(vis,blk))) });
    [-1,1].forEach((s,j)=>[-23,-19.5,20.5,24,-9.6].forEach((x,i)=>add("sd"+j+i,x,s*(Z+2.6+(i%2)*0.8),{pose:i%3===2?"guard":"stand",pu:look(x,s*(Z+2.6)),fs:1,cap:i%2,lk:i===1?lkF(1):undefined},m3Off(j?k1.dark:k0.dark,i%2?blk:[0.3,0.26,0.18])))); [-1,1].forEach(s=>add("bb"+s,s*16+4,s*(Z+1.5),{pose:"kid",hold:"ball",pu:look(s*16,s*(Z+1.5)),lk:lkF(11)},m3Off([0.02,0.1,0.4],blk))) }
  else if(K==="baseball"){ const f=M3.bat, s=f===w.kits[1].fill?1:0; if(f&&!hint.chg){ const p=m3Dug(s?-1:1,7.6,6.4), R=typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[tm[s]]||[], used={}; men.forEach(q=>{ if(q.o.num!=null)used[q.kit.fill+"|"+q.o.num]=1 }); let no=null; for(let i=1;i<R.length&&no==null;i++){ const n=R[i]?shirtNo(tm[s],i):null; if(n!=null&&!used[f+"|"+n]&&i<9)no=n }
      L.push({id:"deck|"+tm[s],ext:"sub",kit:w.kits[s],o:{num:no},c:s?k1:k0,x:p[0],z:p[1],pose:"deck",pu:Math.atan2(-18-p[1],-p[0]),cap:1,ring:1}) }
    [1,-1].forEach((d,j)=>{ [0,1,2].forEach(i=>{ const p=m3Dug(d,27.6+i*1.1,2.5); shot(j*3+i,p[0],p[1],1) }); const p=m3Dug(d,33,2.4); add("bg"+j,p[0],p[1],{pose:"kid",pu:look(p[0],p[1]),lk:lkF(11),cap:1},m3Off(k0.shirt,k0.pant||k0.short)); const g=m3Dug(d,29.9,1.4); add("sg"+j,g[0],g[1],{pose:"guard",pu:Math.atan2(0.62,d*0.784),fs:1,cap:1},m3Off([0.02,0.05,0.2],blk)) }) }
  return L }
/* how each of them holds himself (m3ExtPose hands these on) */
function m3RingPose(q,A,arm,s,T){ const v=s.h%5;
  if(q.pose==="snap"){ A.cr=1.34; A.sit=1; A.jump=q.low?-0.27:-0.06; A.face=q.pu; A.lean=0.18; const u=(T*0.17+(s.h%53)/53)%1<0.78?1:0.25, e=s.sn=s.sn==null?u:s.sn+(u-s.sn)*0.08; arm("R",[0.27,0.075,0.72+0.42*e],1); arm("L",[0.4,-0.05,0.7+0.41*e],1); A.hy=0; return true }
  if(q.pose==="desk"){ A.cr=1.34; A.sit=1; A.jump=0.24; A.face=q.pu; A.lean=v%2?0.3:0.12; arm("L",[0.4,-0.14,0.72],1); arm("R",[0.4,0.12+0.03*Math.sin(T*2.2+s.h),0.72],1); return true }
  if(q.pose==="kid"){ if(q.low||v===1){ A.cr=1.34; A.sit=1; A.jump=q.low?-0.27:-0.22; A.lean=0.35; arm("L",[0.42,-0.1,0.72],1); arm("R",[0.42,0.1,0.72],1) } else if(q.hold){ arm("L",[0.24,-0.12,1.0],1); arm("R",[0.24,0.12,1.0],1) } else { arm("L",[-0.12,-0.1,0.92],1); arm("R",[-0.12,0.1,0.92],1) } A.face=q.pu; return true }
  if(q.pose==="guard"){ A.face=q.pu; A.hy=0.5*Math.sin(T*0.23+s.h%7); if(v<2){ arm("L",[0.17,0.05,1.0],1); arm("R",[0.21,-0.05,0.98],1) } else if(v<4){ arm("L",[-0.13,-0.07,0.95],1); arm("R",[-0.13,0.07,0.95],1) } return true }
  if(q.pose==="pole"){ A.face=q.pu; arm("R",[0.27,0.13,1.25],1); return true }
  if(q.pose==="deck"){ const c=T*0.24%1, u=c<0.3?Math.sin(c/0.3*Math.PI*2):0; A.face=q.pu+u*0.3; A.wide=0.12; A.cr=0.12; arm("L",[0.3,0.05+u*0.25,1.02],1); arm("R",[0.24,0.12+u*0.25,1.05],1); A.bat=[0.9+u*1.7,0.75-Math.abs(u)*0.6]; return true } }
/* what is in his hands */
function m3RingHold(q,h,k,s,T){ const L=h[0], R=h[1]; if(!L||!R)return; const a=s.ang, f=[Math.cos(a),0,Math.sin(a)], blk=[0.012,0.012,0.014];
  if(q.hold==="cam"){ const c=m3Add(R,[0,0.05*k,0]); m3Seg(c,0.055*k,m3Add(c,m3Mul(f,0.07*k)),0.055*k,blk,0.35); const e=m3Add(c,m3Mul(f,(s.h%2?0.42:0.26)*k)), wl=s.h%3===0?[0.55,0.55,0.53]:blk; m3Seg(m3Add(c,m3Mul(f,0.08*k)),0.038*k,e,0.052*k,wl,0.4); if((T*1.7+s.h%11)%23<0.05)m3Seg(m3Add(c,[0,0.09*k,0]),0.05,m3Add(c,[0,0.1*k,0]),0.05,[4,4,4.4],0) }
  else if(q.hold==="ball"){ const c=[(L[0]+R[0])/2+f[0]*0.03,(L[1]+R[1])/2,(L[2]+R[2])/2+f[2]*0.03]; m3Seg(c,0.115,c,0.115,M3.world&&M3.world.K==="football"?[0.2,0.07,0.03]:[0.8,0.8,0.8],0.3) }
  else if(q.hold==="pole"||q.hold==="box"){ const x=R[0]+f[0]*0.03, z=R[2]+f[2]*0.03, bx=q.hold==="box"; m3Seg([x,0.02,z],0.022,[x,2.35,z],0.022,bx?[0.8,0.8,0.8]:[0.9,0.3,0.02],0.3); if(bx){ m3Seg([x-0.02,2.32,z],0.17,[x+0.02,2.62,z],0.17,[0.9,0.3,0.02],0.2,[0,0,1],0.25) } else { m3Seg([x,2.32,z],0.085,[x,2.48,z],0.085,[0.9,0.3,0.02],0.3) } } }
