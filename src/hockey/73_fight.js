/* ============ the fight (Ian, 23 December 2026, from his example) ============
   Two heavy men drop their gloves at a faceoff: about one game in five, as in the league. It is for the picture, the play by play and the
   penalty minutes alone: both get five, so nobody is short a man, no draw of the engine's is used and no result can move.
   Who: each club's strongest hitter among its depth men, by his own strength and checking; who wins it, by the same.
   When: the first faceoff that is not a penalty's in a stretch picked by a hash. Both sit out their five minutes.
   st is seconds since the whistle: words, the gloves, circling, the fight, one goes down, the linesmen, the box. */
const HKF={per:0.2, el:8, gloves:1.7, grab:3.7, down:9.1, box:11.9, box2:13.5, ms:15100};
function hkFightMen(L,d,six){ const g=L.g, out=[]; for(let s=0;s<2;s++){ const sd=s?"away":"home", tm=s?g.away:g.home, R=(SEA.roster&&SEA.roster[tm])||[], deep=typeof hkDeep==="function"&&hkDeep(R), S=six(L,d,sd,deep?3:1,deep?2:1,null); let b=null, m=0;
    for(let i=1;i<6;i++){ const j=S.idx[i], p=R[j]; if(!p||!S.an[i])continue; const at=m3Attr(p), v=(at("str",0.5)+at("chk",0.5))/2+((strHash("ftm|"+p.n)>>>0)%100)/800; m+=v/5; if(!b||v>b.v)b={i,j,v,n:p.n} }
    if(!b)return null; const an=S.an.map(q=>q&&q.slice()); [an[4],an[b.i]]=[an[b.i],an[4]]; out.push(Object.assign(b,{an,tm,mean:m,no:an[4][0],sub:an[4][1]})) } return out }
/* the fight of this stretch, if it has one: worked out once, with the stretch's own plan */
function hkFightOf(L,d,P,six){ const M=L._ft||(Object.defineProperty(L,"_ft",{value:{},enumerable:false}),L._ft), k=d.seg; if(M[k]!==undefined)return M[k]; M[k]=null;
  if(typeof HK_NOFIGHT!=="undefined"||typeof k!=="number"||d.ot||d.so||k<1||k>9||Object.keys(M).some(q=>M[q]))return null;
  const h=strHash("ft|"+L.g.home+"|"+L.g.away+"|"+k+"|"+JSON.stringify([d.T||0,d.sog||0,d.ev||0]))>>>0 /* what happened in the stretch: the two clubs and the score alone gave one pairing the same fight every season */
   , i=P.moves.findIndex((m,z)=>z>0&&m.T[0].k==="faceoff"&&P.moves[z-1].end!=="pen"&&m.f0<0.9); if(i<0)return null;
  const A=hkFightMen(L,d,six); if(!A)return null; const hot=(A[0].v+A[1].v)/2; const pr=HKF.per/HKF.el*Math.max(0.3,Math.min(2,0.5+hot)); if(HKF.log)HKF.log.push(pr); if((h%10000)/10000>=pr)return null;
  const w=(((h>>>14)%1000)/1000)<Math.max(0.12,Math.min(0.88,0.5+(A[0].v-A[1].v)*1.3))?0:1; return M[k]={i,f:P.moves[i].T[0].f,seg:k,A,win:w,h} }
/* five minutes in the box: until then somebody else takes his shift. A shot's own men are the shot's, and stay */
function hkFightOut(L,d,P,six){ const M=L._ft; if(!M)return; Object.keys(M).forEach(k=>{ const F=M[k]; if(!F)return; const at=(+k+F.f)*5; P.moves.forEach(m=>{ const t=(d.seg+m.f0)*5; if(t<at-1e-6||t>=at+5)return; [["six",m.side],["oSix",1-m.side]].forEach(([q,s])=>{ const S=m[q], a=F.A[s]; if(!S||S.clip||!S.idx)return; const i=S.idx.indexOf(a.j); if(i<1)return;
    for(let l=0;l<4;l++){ const Z=six(L,d,s?"away":"home",l,Math.min(l,2),null), j=Z.idx[i]; if(j==null||j===a.j||S.idx.indexOf(j)>=0||!Z.an[i])continue; m[q]=Object.assign({},S,{idx:S.idx.map((x,z)=>z===i?j:x),an:S.an.map((x,z)=>z===i?Z.an[i]:x)}); break } }) }) }) }
function hkFightIn(L,d,f){ const F=L._ft&&L._ft[d.seg]; return F&&F.f<=f?F:null }
/* the picture: where the two are at st, in metres from the middle of the rink; the others stay where the draw set them */
function hkFightAt(F,dot,st){ const len=60, dir=dot[0]>4?-1:dot[0]<-4?1:(F.h%2?1:-1), c=[dot[0]+dir*7.2,dot[1]*0.72], sn=(F.h>>>3)%2?1:-1, ph=Math.PI/2+sn*(st<HKF.grab?0.9*(st-HKF.grab)/2:0.32*Math.sin((st-HKF.grab)*0.62)*(st<HKF.down?1:0)+(st>=HKF.down?0.32*Math.sin((HKF.down-HKF.grab)*0.62):0));
  const D=m3Keys(st,[[HKF.gloves,3.4],[2.7,2.9],[HKF.grab,0.98],[5.2,0.86],[6.4,0.98],[7.6,0.84],[HKF.down,0.95],[HKF.down+0.7,1.35],[11,1.7]])[0], ax=[Math.cos(ph),Math.sin(ph)], wob=0.12*Math.sin(st*1.7+F.h%7); c[0]+=wob; c[1]+=0.1*Math.sin(st*1.3+F.h%5);
  return {c,dir,ax,p:[0,1].map(s=>{ const e=s?1:-1; return [c[0]+ax[0]*e*D/2,c[1]+ax[1]*e*D/2] })} }
/* the men who are watching stand off, on the far side of it from the camera */
function hkFightOff(A,o,s,i){ const a=(A.dir>0?Math.PI:0)+((i-3)*2+(s?0.9:-0.1))*0.24*(i>3?0.9:1), r=5.4+((i*7+s*3)%4)*0.55, x=A.c[0]+Math.cos(a)*r, z=A.c[1]+Math.sin(a)*r; const f=(o[0]-A.c[0])*A.dir; return f<-2.2&&Math.hypot(o[0]-A.c[0],o[1]-A.c[1])>3.6?o:[m3ck(x,-28,28),m3ck(z,-11.6,11.6)] }
/* his punches: when each lands, and whether it does. The winner throws more, and the last one is his */
function hkFightHits(F,s){ if(F.hits)return F.hits[s]; F.hits=[0,1].map(z=>{ const r=mulberry32((F.h^(z?77:31))>>>0), o=[]; let t=HKF.grab+0.45+r()*0.5; const wn=F.win===z; while(t<HKF.down-0.55){ o.push([t,r()<(wn?0.62:0.42)?1:0]); t+=(r()<0.45?0.3:0.62)+r()*(wn?0.35:0.6) } if(wn)o.push([HKF.down-0.06,1]); return o }); return F.hits[s] }
function m3FightPose(q,A,arm,s,T){ const v=q.pv, t=v[0], F=M3.show&&M3.show.hint&&M3.show.hint.fight&&M3.show.hint.fight.F, sd=v[1]; A.face=q.pu; if(!F)return; A.act=1; const wn=F.win===sd, H=hkFightHits(F,sd), O=hkFightHits(F,1-sd);
  if(t<HKF.gloves){ A.lean=0.3; A.hy=0; return }
  if(t<HKF.gloves+0.45){ const u=(t-HKF.gloves)/0.45, z=Math.sin(u*Math.PI*5)*0.05; arm("L",[0.3,-0.5,0.92+z],1); arm("R",[0.3,0.5,0.92-z],1); A.lean=0.12; return }
  A.cr=0.2; A.wide=0.12;
  if(t>=HKF.down&&!wn){ const a=hlEase(m3ck((t-HKF.down)/0.55,0,1)); A.tilt=1.46*a; A.ta=q.pu+Math.PI; A.cr=0.2+0.3*m3Bump(t,HKF.down,HKF.down+0.25,HKF.down+0.6,HKF.down+1); arm("L",[0.15,-0.62,1.3+0.25*a],1); arm("R",[0.1,0.6,1.35+0.2*a],1); A.lean=0; return }
  if(t>=HKF.down){ const a=hlEase(m3ck((t-HKF.down-0.5)/0.8,0,1)); arm("L",[0.42-0.26*a,-0.2-0.12*a,1.2-0.3*a],1); arm("R",[0.4-0.26*a,0.16+0.16*a,1.25-0.33*a],1); A.lean=0.32-0.2*a; A.cr=0.2-0.1*a; return }
  if(t<HKF.grab){ const b=0.03*Math.sin(t*9+sd*2); arm("L",[0.4,-0.13,1.5+b],1); arm("R",[0.27,0.17,1.44-b],1); A.lean=0.16; A.cr=0.24; return }
  /* one hand has hold of the shoulder of the other man's jersey and never lets go; the other throws over the top of it */
  let pu=0, wd=0; H.forEach(h=>{ const u=t-h[0]; pu=Math.max(pu,m3Bump(u,-0.13,0,0.05,0.26)); wd=Math.max(wd,m3Bump(u,-0.36,-0.17,-0.13,-0.01)) }); let got=0, dg=0; O.forEach(h=>{ const u=t-h[0]; got=Math.max(got,h[1]*m3Bump(u,-0.01,0.07,0.12,0.42)); dg=Math.max(dg,(1-h[1])*m3Bump(u,-0.16,-0.02,0.08,0.3)) });
  const g=0.05*Math.sin(t*4.1+sd*3); arm("L",[0.56,-0.06+g,1.36+0.04*Math.sin(t*3.3)],1); const r0=[0.22,0.3,1.34], back=[-0.16,0.46,1.42], hit=[0.72,-0.03,1.6]; arm("R",r0.map((a,i)=>a+(back[i]-a)*wd*(1-pu)+(hit[i]-a)*pu),1);
  A.tw=-0.38*wd*(1-pu)+0.55*pu; A.lean=0.2+0.14*pu-0.34*got+0.16*dg; A.roll=(A.roll||0)+(sd?1:-1)*0.16*got+0.12*dg; A.cr=0.2+0.14*dg; A.hy=0.5*got }
/* what he let fall: his stick and two gloves, on the ice where he stood */
function m3FightKit(q,k){ const v=q.pv, x=v[2], z=v[3], a=v[4], c=q.c.dark, P=(f,r,y)=>[x+(Math.cos(a)*f-Math.sin(a)*r)*k,y*k,z+(Math.sin(a)*f+Math.cos(a)*r)*k], u=m3ck((v[0]-HKF.gloves)/0.32,0,1), y=(1-u*u)*0.8;
  const b=P(0.95,0.75,0.03+y), e=P(-0.35,1.0,0.03+y*0.9); m3Seg(e,0.02*k,b,0.02*k,[0.05,0.045,0.04],0.4); m3Seg(b,0.036*k,P(1.18,0.6,0.03+y),0.03*k,[0.015,0.015,0.015],0.2); [[0.5,-0.72],[0.15,0.5]].forEach(([f,r],i)=>{ const h=P(f,r,0.06+y), g=P(f+0.17,r+(i?0.1:-0.06),0.055+y); m3Seg(h,0.055*k,g,0.075*k,c,0.1) }) }
/* a camera that has come down for it: from the side, the men who are watching behind them */
function m3FightCam(w,T,h,narrow){ if(h.t<HKF.gloves-0.2||h.t>=HKF.box)return null; const near=h.t>=HKF.grab-0.4, key="fight"+(near?1:0), cut=M3.camK!==key, a=(h.dir>0?0:Math.PI)+0.14*Math.sin(h.t*0.4), D=near?6.4:10.5, c=h.c; let S=M3.fcm; if(cut||!S)S=M3.fcm=[c[0],c[1]]; else { const k=Math.min(1,0.05); S[0]+=(c[0]-S[0])*k; S[1]+=(c[1]-S[1])*k } M3.camS=null;
  const low=near?hlEase(m3ck((h.t-HKF.down)/1.2,0,1)):0; return {eye:[S[0]+Math.cos(a)*D,near?1.75:2.6,S[1]+Math.sin(a)*D],at:[S[0],near?1.12-0.4*low:0.95,S[1]],fov:(near?26+5*low:28)*(narrow?1.25:1),cut,k:key} }
/* their names, a side each */
function hkFightCard(x,W,H,F,kits,a,sw){ if(a<=0)return; if(typeof M3!=="undefined"&&M3.rec){ M3.hud.push(q=>hkFightCard(q,W,H,F,kits,a,sw)); return } const f=Math.max(14,Math.round(W/42)), h=f*1.7, y=Math.round(H*0.8); x.save(); x.globalAlpha*=a; x.textBaseline="middle"; [0,1].forEach(s=>{ const z=sw?1-s:s, A=F.A[z], ink=kits[z].fill, lt=hlLum(ink)>0.45; x.font=`700 ${f}px 'Barlow Condensed',Impact,sans-serif`; const nw=f*1.9, tw=nw+x.measureText(A.sub).width+f*1.1, l=s?W/2+f*0.5:W/2-f*0.5-tw; x.fillStyle="rgba(10,12,18,.86)"; x.fillRect(l,y,tw,h); x.fillStyle=ink; const nx=s?l+tw-nw:l; x.fillRect(nx,y,nw,h); x.fillStyle=lt?"#14161C":"#fff"; x.textAlign="center"; x.fillText(A.no,nx+nw/2,y+h/2+1); x.fillStyle="#fff"; x.textAlign=s?"right":"left"; x.fillText(A.sub,s?nx-f*0.45:nx+nw+f*0.45,y+h/2+1) }); x.restore() }
