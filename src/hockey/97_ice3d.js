/* The ice marks (29 December 2026, Ian's list: "the ice never marks"). A period starts on a clean sheet. From there every blade that is down leaves the line it really ran, a hard stop or a hard turn
   leaves snow, and by the end of twenty minutes it is grey with cuts, worst in front of the nets, round the dots and by the benches. When the picture joins a period part way (a highlight, a jump over
   dull minutes) the wear it would have by then is laid down first, the same for everybody who watches that match. Between periods it is made again. Drawing only.
   One canvas the shape of the rink: red is cuts, green is snow; the ground's shader (97_match3d.js, uMk) turns them into ice. */
const ICE={cv:null,x:null,tx:null,k:"",n:0,m:-1,P:null,up:0,dirty:false};
function iceRnd(i,sd){ return mulberry32((Math.imul(i+1,0x9E3779B1)^sd)>>>0) }
/* one old mark, the i-th of the period: most run up and down the ice, more of them where the play stands about */
function iceOld(i,sd,L,Wd,S){ const r=iceRnd(i,sd), x=ICE.x, z=r(), gx=0.41*L, g=()=>r()+r()+r()-1.5, sx=r()<0.5?-1:1; let px,pz,a,len,snow=0;
  if(z<0.13){ /* the goalkeeper's edges, across his crease */ px=sx*(gx-0.4-r()*1.5); pz=g()*1.3; a=Math.PI/2+g()*0.5; len=0.4+r()*1.2; snow=0.5 }
  else if(z<0.3){ /* round the dots */ const q=r()<0.75?[sx*L*0.34,(r()<0.5?-1:1)*Wd*0.26]:[0,0]; px=q[0]+g()*1.6; pz=q[1]+g()*1.6; a=r()*6.28; len=0.5+r()*2.2; snow=r()<0.5?0.3:0 }
  else if(z<0.4){ /* off and on at the benches */ px=sx*(2+r()*8); pz=-Wd/2+0.6+r()*2; a=r()<0.5?g()*0.6:1.2+g()*0.5; len=0.6+r()*2.5; snow=r()<0.6?0.35:0 }
  else if(z<0.52){ /* the slot */ px=sx*(gx-2-r()*7); pz=g()*4; a=r()*6.28; len=0.8+r()*3; snow=r()<0.35?0.3:0 }
  else { px=(r()-0.5)*L*0.94; pz=(r()-0.5)*Wd*0.92; a=(r()<0.5?0:Math.PI)+g()*0.55; len=3+r()*11 }
  const b=g()*(len>3?0.16:0.5), n=Math.max(3,Math.ceil(len/0.8)); x.beginPath(); for(let k=0;k<=n;k++){ x[k?"lineTo":"moveTo"]((px+L/2)*S,(pz+Wd/2)*S); px+=Math.cos(a)*len/n; pz+=Math.sin(a)*len/n; a+=b*len/n*0.5 }
  if(snow){ x.strokeStyle=`rgba(0,255,0,${(snow*(0.24+0.32*r())).toFixed(3)})`; x.lineWidth=(0.1+r()*0.24)*S; x.stroke() } x.strokeStyle=`rgba(255,0,0,${(0.2+0.4*r()).toFixed(3)})`; x.lineWidth=(0.03+r()*0.028)*S; x.stroke() }
function iceWear(g,u,w,T){ const F=M3.show, h=F&&F.hint, off=()=>{ g.uniform1f(u.uMn,0) }; if((M3.q||0)>1||M3.noIce)return off(); const L=w.C.len, Wd=w.C.wid, I=ICE;
  if(!I.cv){ const c=document.createElement("canvas"); c.width=M3.soft?1024:2048; c.height=Math.round(c.width*Wd/L); I.cv=c; I.x=c.getContext("2d",m3Cpu()); I.k="" } const x=I.x, S=I.cv.width/L, now=performance.now();
  const rp=!!(M3.rp&&M3.rp.el>M3.rp.cel), hc=typeof HL!=="undefined"&&HL.cur, hm=h&&h.ice!=null?h.ice:hc&&hc.m!=null?hc.m+((hc.e&&hc.e.u!=null?hc.e.u:50)%60)/60:null, /* the full match gives its own clock; a highlight is at the minute of its chance */ m=hm!=null&&!rp?hm:I.m, per=m<0?0:Math.min(3,Math.floor(m/20+1e-6)), fr=m<0?0:Math.min(1,(m-per*20)/20+(per===3?0.12:0)), sd=strHash("ice|"+(w.teams||[]).join("|")+"|"+(typeof SEA!=="undefined"&&SEA?SEA.year+"|"+SEA.step:0)+"|"+per)>>>0, k=sd+"|"+per; x.lineCap="round"; x.lineJoin="round"; x.globalCompositeOperation="lighter";
  if(I.k!==k||I.gl!==g){ I.k=k; I.gl=g; I.n=0; I.P=null; I.m=-1; x.globalCompositeOperation="source-over"; x.fillStyle="#000"; x.fillRect(0,0,I.cv.width,I.cv.height); x.globalCompositeOperation="lighter"; I.dirty=true; I.up=0 }
  /* what was skated while nobody watched */ const N=Math.floor(fr*1500); if(I.m<0||fr*20-I.f*20>0.12){ for(let i=I.n;i<N;i++)iceOld(i,sd,L,Wd,S); if(N>I.n){ I.dirty=true; I.up=0 } } I.n=Math.max(I.n,N); I.m=m; I.f=fr;
  /* and what is being skated now: the feet as they were drawn */ if(!rp){ const Q=new Map(), O=I.P, dt=O?T-O.T:9, on=dt>0&&dt<0.2; (M3.fts||[]).forEach(f=>{ if(f.id==null)return; Q.set(f.id,f); const o=on&&O.Q.get(f.id); if(!o)return; const s=M3.st.get(f.id), sk=s&&s.sk, hs=sk&&sk.hs, cv=s&&s.crv&&T-s.crv[0]<0.09&&T>=s.crv[0]?s.crv[2]:0;
      for(let j=0;j<2;j++){ if(f[4+j]>0.21||o[4+j]>0.21)continue; const a=f[j*2], b=f[j*2+1], c=o[j*2], d=o[j*2+1], l=Math.hypot(a-c,b-d); if(l<0.015||l>1.3||Math.abs(a)>L/2||Math.abs(b)>Wd/2)continue; x.beginPath(); x.moveTo((c+L/2)*S,(d+Wd/2)*S); x.lineTo((a+L/2)*S,(b+Wd/2)*S);
        if(hs||cv>0.3){ x.strokeStyle=`rgba(0,255,0,${hs?0.2:0.16*cv})`; x.lineWidth=(hs?0.26:0.11)*S; x.stroke() } x.strokeStyle="rgba(255,0,0,.5)"; x.lineWidth=0.045*S; x.stroke(); I.dirty=true } }); if(!on||dt>=0)I.P={T,Q} }
  if(I.dirty&&now-I.up>(M3.soft?400:220)){ I.up=now; I.dirty=false; g.activeTexture(g.TEXTURE12); I.tx=m3Tex(I.cv,I.gx===g?I.tx:null); I.gx=g }
  if(!I.tx||I.gx!==g)return off(); g.activeTexture(g.TEXTURE12); g.bindTexture(g.TEXTURE_2D,I.tx); g.uniform1i(u.uMk,12); g.uniform1f(u.uMn,1); g.activeTexture(g.TEXTURE0) }
