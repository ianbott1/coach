/* ---- one look for every man, in the match and in his photo (Ian, 21 December: "we might need to update player photos to
   make them better (3D) and match what they look like in games") ----
   The look is faceOf's (core 93): skin, hair, beard, eyes and jaw from his name and where he comes from, greying with age.
   The 3D match builds his head from it and so does the photo, with the same parts, the same light and his club's shirt.
   Display only: the page's markup is still the drawn face; the photo is laid into it once the page is up, and where the
   device can't draw 3D the drawn face stays. */
const M3_LOOK=new Map();
/* a man's size by the job he does, a little of it his own */
const M3_BUILD={C:{basketball:[1.07,1.1],football:[1.0,1.24],hockey:[1.0,1.0],baseball:[0.97,1.08]},PF:[1.045,1.07],SF:[1.01,1.0],SG:[0.98,0.96],PG:[0.95,0.93],
  QB:[1.01,1.0],RB:[0.95,1.06],FB:[0.98,1.14],WR:[0.98,0.93],TE:[1.03,1.08],OL:[1.03,1.27],LT:[1.04,1.26],LG:[1.02,1.29],RG:[1.02,1.29],RT:[1.04,1.27],OT:[1.04,1.26],OG:[1.02,1.29],DL:[1.02,1.24],DT:[1.02,1.3],DE:[1.03,1.14],EDGE:[1.03,1.12],LB:[1.0,1.09],CB:[0.96,0.93],S:[0.98,0.97],DB:[0.97,0.94],K:[0.97,0.95],P:[0.98,0.95],
  GK:[1.04,1.02],G:[1.02,1.05],CB_:[1.03,1.04],DEF:[1.02,1.03],"1B":[1.03,1.12],DH:[1.03,1.14],SP:[1.03,1.0],RP:[1.02,1.02],CL:[1.02,1.03],"2B":[0.96,0.95],SS:[0.98,0.96],CF:[0.98,0.95]};
function m3Look(n,age,pos){ const key=n+"|"+(age==null?"":age)+"|"+(pos||""); let L=M3_LOOK.get(key); if(L)return L; if(typeof faceOf!=="function")return null;
  const f=faceOf(n,age), h=strHash(n+"|build")>>>0, sp=typeof SPORT!=="undefined"?SPORT.id:"", p=String(pos||"").toUpperCase(); let b=M3_BUILD[p]; if(b&&!Array.isArray(b))b=b[sp]; if(sp==="soccer"&&p==="CB")b=M3_BUILD.CB_; b=b||[1,1];
  L={skin:m3Col(f.tone),hair:m3Col(f.hair),style:f.style,beard:f.beard,eyeC:m3Col(f.eyeC),brow:f.brow,nose:f.nose,mouth:f.mouth,jaw:f.jaw,ear:f.ear,tall:b[0]*(0.975+(h%6)*0.01),wide:b[1]*(0.97+((h>>>4)%7)*0.01),turn:((h>>>9)%2?1:-1)*(0.16+((h>>>10)%10)*0.018)};
  if(M3_LOOK.size>3000)M3_LOOK.clear(); M3_LOOK.set(key,L); return L }
/* who wears that shirt: the two rosters by number, made once for a game */
function m3Who(w,q){ if(!w.teams)return null; if(!w.who){ w.who={}; w.teams.forEach((tm,s)=>{ const R=typeof SEA!=="undefined"&&SEA&&SEA.roster&&SEA.roster[tm]; if(!R)return; R.forEach((p,i)=>{ if(!p)return; const no=shirtNo(tm,i), pos=typeof POS!=="undefined"&&POS[i%POS.length]?POS[i%POS.length].p:""; if(no==null)return; const v={n:p.n,age:p.age,pos}; const k=w.kits[s].fill+"|"+no; if(!w.who[k])w.who[k]=v; if(/^(G|GK)$/.test(pos)&&!w.who["k"+s+"|"+no])w.who["k"+s+"|"+no]=v }) }) }
  const no=q.o&&q.o.num; if(no==null)return null; return w.who[q.kit.fill+"|"+no]||(q.solo?w.who["k0|"+no]||w.who["k1|"+no]:null)||null }
/* the head, from parts. Hd(f,r,u): forward, right, up from the neck's top; G draws one part; bare: no hat or helmet on it */
function m3Face(L,Hd,G,bare,near){ const s=L.skin, hc=L.hair, jw=[0.94,1.0,1.1][L.jaw], mix=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u], sk=mix(s,[0.4,0.12,0.09],0.12);
  G(Hd(0.03,0,0.074),0.047,Hd(0.01,0,0.128),0.081,s,0.05,jw*1.04); G(Hd(0.006,0,0.14),0.086,Hd(-0.012,0,0.196),0.099,s,0.06,1.0);
  [-1,1].forEach(d=>{ G(Hd(-0.008,d*0.087,0.135),0.015,Hd(-0.014,d*(L.ear?0.1:0.094),0.163),0.02,sk,0.05,0.6) });
  if(near){ [-1,1].forEach(d=>{ const y=0.168+[0,-0.003,0.003][L.brow]; G(Hd(0.076,d*0.034,y),0.0165,Hd(0.0765,d*0.036,y),0.0165,[0.82,0.82,0.8],0.5); G(Hd(0.0895,d*0.0335,y),0.0082,Hd(0.0895,d*0.0335,y),0.0082,L.eyeC,0.8); G(Hd(0.078,d*0.034,y+0.0095),0.0162,Hd(0.0765,d*0.037,y+0.0095),0.0158,s,0.04);
      const by=y+0.03+[0.001,-0.002,0.003][L.brow], r=[0.0062,0.0075,0.0068][L.brow]; G(Hd(0.0905,d*0.018,by+0.002),r*0.85,Hd(0.0865,d*0.038,by+0.005),r*0.85,mix(hc,s,0.12),0.03); G(Hd(0.0865,d*0.038,by+0.005),r*0.85,Hd(0.074,d*0.057,by-0.001),r*0.55,mix(hc,s,0.12),0.03) });
    const nw=[0.0165,0.021,0.0185][L.nose]; G(Hd(0.088,0,0.172),0.0095,Hd(0.101,0,0.134),nw*0.8,s,0.07); [-1,1].forEach(d=>G(Hd(0.094,d*nw*0.62,0.129),nw*0.6,Hd(0.094,d*nw*0.62,0.129),nw*0.6,s,0.05));
    const m=[0.4,0.13,0.11], my=0.094, sm=[0.004,0,0.003][L.mouth]; [-1,1].forEach(d=>G(Hd(0.0865,0,my),0.0062+(L.mouth===2?0.0015:0),Hd(0.079,d*0.025,my+sm),0.0045,mix(s,m,0.62),0.25)); G(Hd(0.082,-0.012,my-0.008),0.0068,Hd(0.082,0.012,my-0.008),0.0068,mix(s,m,0.36),0.25) }
  if(L.beard===1)G(Hd(0.027,0,0.07),0.0513,Hd(0.0095,0,0.112),0.0808,mix(s,hc,0.3),0.03,jw);
  else if(L.beard===2){ G(Hd(0.032,0,0.062),0.053,Hd(0.0085,0,0.1),0.0835,hc,0.03,jw); if(near)G(Hd(0.0905,-0.024,0.107),0.0075,Hd(0.0905,0.024,0.107),0.0075,hc,0.03) }
  if((L.beard===3||L.beard===2)&&near)[-1,1].forEach(d=>G(Hd(0.0945,0,0.1105),0.0078,Hd(0.084,d*0.027,0.104),0.006,hc,0.03));
  if(!bare)return; const cap=(r,dy,wd,c)=>G(Hd(-0.026,0,0.188+dy),r,Hd(-0.02,0,0.213+dy),r,c||hc,0.05,wd||1), st=L.style, comb=(n,f)=>{ for(let i=0;i<n;i++){ const r=(i/(n-1)-0.5)*2; f(r) } };
  if(st==="bald")return; if(st==="buzz")cap(0.0985,0.003,1.02,mix(s,hc,0.75));
  else if(st==="fade"){ cap(0.0975,0,1.02,mix(s,hc,0.5)); G(Hd(-0.022,0,0.213),0.0955,Hd(-0.008,0,0.222),0.0905,hc,0.05,1.02) }
  else if(st==="afro")G(Hd(-0.045,0,0.2),0.118,Hd(-0.028,0,0.238),0.119,hc,0,1.08);
  else if(st==="curly"){ cap(0.1,0.002,1.03); for(let i=0;i<34;i++){ const a=i*2.4, q=Math.sqrt((i+0.4)/34)*1.5, sq=Math.sin(q)*0.099; if(Math.cos(a)*sq>0.074&&Math.cos(q)<0.4)continue; const h=Hd(-0.026+Math.cos(a)*sq,Math.sin(a)*sq*1.03,0.205+Math.cos(q)*0.1); G(h,0.0235,h,0.0235,hc,0.05) } }
  else if(st==="twists"){ cap(0.0995,0.001,1.03); for(let i=0;i<30;i++){ const a=i*2.4, q=Math.sqrt((i+0.4)/30)*1.25, sq=Math.sin(q)*0.098, cq=Math.cos(q)*0.1; G(Hd(-0.026+Math.cos(a)*sq,Math.sin(a)*sq,0.205+cq),0.0135,Hd(-0.026+Math.cos(a)*sq*1.28,Math.sin(a)*sq*1.28,0.207+cq*1.24),0.0095,hc,0.03) } }
  else if(st==="cornrows"){ cap(0.0975,0,1.02,mix(s,hc,0.62)); for(let i=-4;i<=4;i++){ const r=i*0.0215, z=Math.sqrt(Math.max(0,1-Math.pow(r/0.101,2))); let a=null; for(let j=0;j<=6;j++){ const t=0.42+j*0.42, b=Hd(-0.022+Math.cos(t)*0.099*z,r,0.206+Math.sin(t)*0.099*z); if(a)G(a,0.0088,b,0.0088,hc,0.05); a=b } } }
  else if(st==="long"){ cap(0.103,0.002,1.03); G(Hd(-0.05,0,0.2),0.096,Hd(-0.058,0,0.035),0.074,hc,0.06,1.12); [-1,1].forEach(d=>{ G(Hd(0.018,d*0.052,0.275),0.03,Hd(0.0,d*0.09,0.2),0.024,hc,0.06); G(Hd(0.0,d*0.09,0.2),0.024,Hd(-0.03,d*0.092,0.04),0.026,hc,0.06) }) }
  else if(st==="quiff"){ cap(0.0995,0.001,1.02); comb(6,r=>G(Hd(0.05-0.012*r*r,r*0.056,0.262),0.02,Hd(-0.02,r*0.052,0.305-0.012*r*r),0.028,hc,0.06)) }
  else if(st==="side"){ cap(0.1005,0.002,1.02); comb(6,r=>G(Hd(0.052-0.018*r*r,r*0.056-0.012,0.257-0.004*r),0.019,Hd(-0.012,r*0.05+0.024,0.297-0.013*r*r),0.027,hc,0.06)) }
  else { cap(0.1,0.002,1.02); comb(7,r=>G(Hd(0.05-0.02*r*r,r*0.062,0.257-0.01*r*r),0.0165,Hd(0.0,r*0.055,0.289-0.012*r*r),0.022,hc,0.05)) } }
/* a peaked cap: the crown, its button, a thin curved peak */
function m3CapOn(Hd,G,c,trim,near){ G(Hd(-0.026,0,0.212),0.1035,Hd(-0.02,0,0.236),0.1,c,0.04,1.02); G(Hd(-0.02,0,0.336),0.007,Hd(-0.02,0,0.339),0.007,trim,0.05); if(!near){ G(Hd(0.06,0,0.236),0.045,Hd(0.128,0,0.226),0.035,c,0.05,1.5); return }
  for(let i=0;i<9;i++){ const r=(i/8-0.5)*2, e=0.072*Math.sqrt(1-r*r*0.75); G(Hd(0.052-0.03*r*r,r*0.07,0.236-0.012*r*r),0.0105,Hd(0.075+e,r*0.066,0.23-0.018*r*r),0.0085,c,0.04) } [-1,1].forEach(d=>G(Hd(0.0785,d*0.014,0.262),0.009,Hd(0.0745,0,0.282),0.009,trim,0.05)) }

/* ---- the photo ---- */
const M3PH={by:new Map(),reg:new Map(),q:[],busy:0,n:0,ms:0};
function m3Ready(){ if(M3.ok===null){ try{ M3.ok=m3Init() }catch(e){ M3.ok=false; M3.err=String(e&&e.message||e) } } return !!M3.ok }
function m3PhotoInit(){ const g=M3.gl, N=320, mk=(f,s)=>{ const b=g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER,b); if(s)g.renderbufferStorageMultisample(g.RENDERBUFFER,s,f,N,N); else g.renderbufferStorage(g.RENDERBUFFER,f,N,N); return b }, fb=(c,d)=>{ const f=g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,f); g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,c); if(d)g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d); return f };
  const s=Math.min(4,g.getParameter(g.MAX_SAMPLES)); M3PH.gl=g; M3PH.N=N; M3PH.a=fb(mk(g.RGBA8,s),mk(g.DEPTH_COMPONENT24,s)); M3PH.b=fb(mk(g.RGBA8,0)); g.bindFramebuffer(g.FRAMEBUFFER,null);
  // the same limb as the match's, cut finer for a close-up
  const V=[], I=[], n=30, R=[]; for(let i=0;i<=8;i++)R.push([-90+i*11.25,0]); for(let i=0;i<=8;i++)R.push([i*11.25,1]);
  R.forEach(([d,t])=>{ for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2, e=d*Math.PI/180; V.push(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),t) } }); for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){ const a=r*(n+1)+i, b=a+n+1; I.push(a,b,a+1,a+1,b,b+1) }
  const D=M3PH.dyn={b:g.createBuffer(),a:new Float32Array(16*320),n:0,m:I.length}; D.v=g.createVertexArray(); g.bindVertexArray(D.v); const vb=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,vb); g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,3,g.FLOAT,false,16,0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1,1,g.FLOAT,false,16,12);
  const eb=g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,eb); g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),g.STATIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER,D.b); for(let i=0;i<4;i++){ g.enableVertexAttribArray(2+i); g.vertexAttribPointer(2+i,4,g.FLOAT,false,64,i*16); g.vertexAttribDivisor(2+i,1) } g.bindVertexArray(null);
  M3PH.cv=document.createElement("canvas"); M3PH.cv.width=M3PH.cv.height=N; M3PH.x=M3PH.cv.getContext("2d",{willReadFrequently:true}); M3PH.out=document.createElement("canvas"); M3PH.out.width=M3PH.out.height=176; M3PH.ox=M3PH.out.getContext("2d") }
/* one man's picture: head and shoulders in his club's shirt, turned a little, lit from one side, his club's colour behind him */
function m3Photo(n,ink,age){ const g=M3.gl, t0=performance.now(); if(M3PH.gl!==g)m3PhotoInit(); const L=m3Look(n,age), D=M3PH.dyn, N=M3PH.N, C=M3_SPORT[m3Kind()]||M3_SPORT.soccer, K=m3Kind(), kit=m3Kit(Object.assign({trim:hlLum(ink)>0.45?"#14161C":"#F6F4EE",num:"#fff"},{fill:ink})), keep=M3.cur;
  D.n=0; M3.cur=D; const G=(a,ra,b,rb,c,gl,wd)=>m3Seg(a,ra,b,rb,c,gl,[0,0,1],wd), Hd=(f,r,u)=>[f+0.045,u,r], W=L.wide, sh=kit.shirt, pad=C.pads||0;
  const y0=0.082, S=(f,u,r)=>[f,u+y0,r];
  G(S(0.004,-0.14,0),0.066*W,Hd(-0.014,0,0.075),0.06*Math.sqrt(W),L.skin,0.05); G(S(-0.01,-0.44,0),0.128*W,S(-0.004,-0.215,0),0.128*W,sh,0.04,1.42);
  [-1,1].forEach(d=>{ G(S(-0.006,-0.105,d*0.045),0.044*W,S(-0.012,-0.17,d*0.165*W),0.066*W+pad*0.02,C.tank?L.skin:sh,0.04,1.05); if(C.tank){ G(S(-0.01,-0.18,d*0.205*W),0.066*W,S(0,-0.46,d*0.238*W),0.052*W,L.skin,0.05); { G(S(-0.014,-0.1,d*0.118*W),0.052*W,S(0.022,-0.2,d*0.118*W),0.07*W,sh,0.04); G(S(0.022,-0.2,d*0.118*W),0.07*W,S(0.0,-0.4,d*0.1*W),0.115*W,sh,0.04) } } else G(S(-0.01,-0.178,d*0.196*W),0.076*W+pad*0.034,S(0,-0.46,d*0.238*W),0.066*W,sh,0.04) });
  { let a=null; for(let i=0;i<=20;i++){ const u=i/20*Math.PI*2, b=S(0.004+Math.cos(u)*(C.tank?0.092:0.074)*W,-0.112-Math.cos(u)*(C.tank?0.052:0.028),Math.sin(u)*(C.tank?0.084:0.078)*W); if(a)G(a,C.tank?0.0095:0.0125,b,C.tank?0.0095:0.0125,kit.trim,0.04); a=b } }
  m3Face(L,Hd,G,K!=="baseball",true);
  if(K==="baseball")m3CapOn(Hd,G,sh,kit.trim,true);
  M3.cur=keep; const yaw=L.turn, at=[0.03,0.118,0], di=1.75, eye=[at[0]+Math.cos(yaw)*di,at[1]+0.05,Math.sin(yaw)*di], VP=m3MM(m3Persp(15.4,1,0.3,6),m3Look3(eye,at)), la=yaw+0.5*(L.turn>0?-1:1), sun=m3Norm([Math.cos(la),0.55,Math.sin(la)]), LP=m3MM(m3Ortho(0.62,0.1,6),m3Look3(m3Add([0,-0.05,0],m3Mul(sun,3)),[0,-0.05,0]));
  g.bindBuffer(g.ARRAY_BUFFER,D.b); g.bufferData(g.ARRAY_BUFFER,D.a.subarray(0,D.n*16),g.DYNAMIC_DRAW); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.depthMask(true); const draw=()=>{ g.bindVertexArray(D.v); g.drawElementsInstanced(g.TRIANGLES,D.m,g.UNSIGNED_SHORT,0,D.n) };
  let P=M3.P.segD; g.bindFramebuffer(g.FRAMEBUFFER,M3.sh.f); g.viewport(0,0,M3.sh.N,M3.sh.N); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(P.p); g.uniformMatrix4fv(P.u.uVP,false,LP); if(P.u.uMir)g.uniform1f(P.u.uMir,1); draw();
  P=M3.P.seg; const u=P.u; g.bindFramebuffer(g.FRAMEBUFFER,M3PH.a); g.viewport(0,0,N,N); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT); g.useProgram(P.p); g.uniformMatrix4fv(u.uVP,false,VP); g.uniformMatrix4fv(u.uLP,false,LP); g.uniform1f(u.uMir,1); g.uniform3fv(u.uSun,sun); g.uniform3fv(u.uEye,eye); g.uniform3fv(u.uAmb,[0.5,0.52,0.57]); g.uniform3fv(u.uFog,[0,0,0]); g.uniform1f(u.uFogD,0); g.uniform1f(u.uShOn,1); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D,M3.sh.t); g.uniform1i(u.uSh,3); g.activeTexture(g.TEXTURE0); draw(); g.bindVertexArray(null);
  g.bindFramebuffer(g.READ_FRAMEBUFFER,M3PH.a); g.bindFramebuffer(g.DRAW_FRAMEBUFFER,M3PH.b); g.blitFramebuffer(0,0,N,N,0,0,N,N,g.COLOR_BUFFER_BIT,g.NEAREST); g.bindFramebuffer(g.FRAMEBUFFER,M3PH.b); const px=new Uint8Array(N*N*4); g.readPixels(0,0,N,N,g.RGBA,g.UNSIGNED_BYTE,px); g.bindFramebuffer(g.FRAMEBUFFER,null);
  const im=M3PH.x.createImageData(N,N), o=im.data; for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const a=((N-1-y)*N+x)*4, b=(y*N+x)*4, A=px[a+3]; if(!A)continue; const q=255/A; o[b]=px[a]*q; o[b+1]=px[a+1]*q; o[b+2]=px[a+2]*q; o[b+3]=A } M3PH.x.putImageData(im,0,0);
  const x=M3PH.ox, Z=176, gr=x.createRadialGradient(Z*0.5,Z*0.42,Z*0.08,Z*0.5,Z*0.5,Z*0.72); const lum=hlLum(ink); gr.addColorStop(0,hlShade(ink,lum<0.12?0.42:lum>0.6?-0.42:0.12)); gr.addColorStop(1,hlShade(ink,lum>0.6?-0.75:-0.66)); x.fillStyle=gr; x.fillRect(0,0,Z,Z); x.imageSmoothingQuality="high"; x.drawImage(M3PH.cv,0,0,Z,Z);
  const url=M3PH.out.toDataURL("image/jpeg",0.9); M3PH.n++; M3PH.ms+=performance.now()-t0; return url }
const m3Look3=(e,c)=>m3Look_(e,c,[0,1,0]);
/* the drawn faces on the page give way to the photos: those already taken at once, the rest a few a frame */
function facePhotos(){ if(typeof document==="undefined"||!document.querySelectorAll||typeof requestAnimationFrame!=="function"||!M3PH.reg.size)return; let left=0;
  try{ document.querySelectorAll("svg.pface:not([data-p3])").forEach(e=>{ const n=e.getAttribute("aria-label"), p=e.querySelector("path"), r=n&&M3PH.reg.get(n+"|"+(p&&p.getAttribute("fill"))); if(!r)return; const u=M3PH.by.get(r.k); if(u){ e.setAttribute("data-p3","1"); e.innerHTML=`<image href="${u}" width="80" height="80"/>` } else left++ }) }catch(e){ return }
  if(left&&!M3PH.busy){ M3PH.busy=1; requestAnimationFrame(facePhotoStep) } }
function facePhotoStep(){ M3PH.busy=0; if(!m3Ready())return; const t=performance.now(); let any=0;
  try{ for(const e of document.querySelectorAll("svg.pface:not([data-p3])")){ const n=e.getAttribute("aria-label"), p=e.querySelector("path"), r=n&&M3PH.reg.get(n+"|"+(p&&p.getAttribute("fill"))); if(!r||M3PH.by.has(r.k))continue; if(M3PH.by.size>700)M3PH.by.clear(); M3PH.by.set(r.k,m3Photo(r.n,r.ink,r.age)); any=1; if(performance.now()-t>9)break } }catch(e){ M3PH.err=String(e&&e.stack||e); return }
  if(any)facePhotos() }
