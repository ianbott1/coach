/* ---- the head, sculpted (Ian, 21 December: "push this game to the limit") ----
   One head, modelled as a smooth solid (cranium, jaw, cheekbones, brow, nose, lips, ears melted into each other) and
   turned into a mesh once. Each man's own shape (jaw, face length, nose, eyes, lips) is a gentle warp of it on the graphics
   card, and his skin, eyes, brows, lips, stubble and hairline are painted per pixel. Hair, beards, caps and helmets are
   shells over the same head. The match and the photo draw the same thing. q = (forward, right, up) from the neck's top. */
const M3H={gl:null,m:{},fr:[]};
const m3Smin=(a,b,k)=>{ const h=Math.max(0,k-Math.abs(a-b))/k; return Math.min(a,b)-h*h*k*0.25 }, m3Smax=(a,b,k)=>-m3Smin(-a,-b,k);
const m3SS=(a,b,x)=>{ const t=m3ck((x-a)/(b-a),0,1); return t*t*(3-2*t) };
const m3El=(p,c,r)=>{ const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2], k=Math.hypot(x,y,z), j=Math.hypot(x/r[0],y/r[1],z/r[2]); return j<1e-6?-Math.min(r[0],r[1],r[2]):k*(k-1)/j };
const m3Cp=(p,a,b,ra,rb)=>{ const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], e=[p[0]-a[0],p[1]-a[1],p[2]-a[2]], t=m3ck((e[0]*d[0]+e[1]*d[1]+e[2]*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]+1e-9),0,1); return Math.hypot(e[0]-d[0]*t,e[1]-d[1]*t,e[2]-d[2]*t)-(ra+(rb-ra)*t) };
function m3Skull(p){ let d=m3El(p,[-0.018,0,0.2],[0.1,0.081,0.099]); d=m3Smin(d,m3El(p,[0.012,0,0.135],[0.08,0.069,0.09]),0.05); return d }
function m3HeadSdf(q){ const p=[q[0],Math.abs(q[1]),q[2]]; let d=m3Skull(p);
  d=m3Smin(d,m3El(p,[0.02,0,0.086],[0.066,0.054,0.043]),0.035); d=m3Smin(d,m3Cp(p,[-0.022,0.053,0.1],[0.058,0.016,0.056],0.015,0.017),0.028);
  d=m3Smin(d,m3El(p,[0.074,0,0.058],[0.018,0.021,0.017]),0.022); d=m3Smin(d,m3El(p,[0.056,0.046,0.136],[0.027,0.022,0.018]),0.026);
  d=m3Smin(d,m3Cp(p,[0.0845,0.004,0.186],[0.066,0.054,0.187],0.0095,0.009),0.02);
  d=m3Smax(d,-m3El(p,[0.103,0.0335,0.163],[0.026,0.0225,0.0165]),0.017); d=m3Smin(d,m3El(p,[0.0665,0.0325,0.1635],[0.0178,0.0178,0.0165]),0.004);
  d=m3Smin(d,m3Cp(p,[0.0865,0,0.178],[0.1085,0,0.136],0.0068,0.0088),0.014); d=m3Smin(d,m3El(p,[0.1085,0,0.1315],[0.0125,0.0112,0.0102]),0.007); d=m3Smin(d,m3El(p,[0.0955,0.0128,0.1282],[0.0125,0.0074,0.0082]),0.005);
  d=m3Smax(d,-m3El(p,[0.1015,0.0068,0.1195],[0.0065,0.0036,0.004]),0.004);
  d=m3Smin(d,m3Cp(p,[0.0915,0.004,0.1035],[0.078,0.024,0.0985],0.0062,0.0035),0.007); d=m3Smin(d,m3Cp(p,[0.0895,0,0.0925],[0.078,0.021,0.0965],0.0072,0.004),0.007); d=m3Smax(d,-m3Cp(p,[0.1005,0,0.0985],[0.0855,0.026,0.0985],0.0035,0.0025),0.004);
  d=m3Smax(d,-m3Cp(p,[0.1012,0,0.118],[0.0995,0,0.109],0.0022,0.0026),0.008);
  let e=m3El(p,[-0.018,0.087,0.153],[0.0215,0.0095,0.033]); e=m3Smax(e,-m3El(p,[-0.008,0.0965,0.156],[0.011,0.007,0.019]),0.006); return m3Smin(d,e,0.009) }
/* the hairline by the angle round the head (0 the face, pi the back): the same curve in the shader */
const M3_HL=[[0,0.243],[0.45,0.241],[0.8,0.226],[1.05,0.2],[1.28,0.155],[1.42,0.128],[1.52,0.15],[1.62,0.192],[1.85,0.194],[2.05,0.15],[2.3,0.098],[3.2,0.078]];
const M3_BL=[[0,0.1185],[0.3,0.115],[0.5,0.1035],[0.85,0.104],[1.15,0.122],[1.36,0.16],[1.44,0.16],[1.5,0.05],[3.2,0.02]];
const m3Pw=(K,t)=>{ for(let i=1;i<K.length;i++)if(t<=K[i][0]){ const a=K[i-1],b=K[i]; return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]) } return K[K.length-1][1] };
const m3PwG=(n,K)=>`float ${n}(float t){ float v=${K[0][1].toFixed(4)}; ${K.slice(1).map((b,i)=>{ const a=K[i]; return `v=mix(v,mix(${a[1].toFixed(4)},${b[1].toFixed(4)},clamp((t-${a[0].toFixed(3)})/${(b[0]-a[0]).toFixed(3)},0.,1.)),step(${a[0].toFixed(3)},t));` }).join("")} return v; }`;
const m3Hsh=(x,y,z)=>{ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s) };
function m3Cell(x,y,z){ const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z); let m=9; for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){ const a=X+i,b=Y+j,c=Z+k, d=Math.hypot(a+m3Hsh(a,b,c)-x,b+m3Hsh(b,c,a+7)-y,c+m3Hsh(c,a,b+3)-z); if(d<m)m=d } return m }
function m3Vn(x,y,z){ const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z), f=t=>t*t*(3-2*t), u=f(x-X),v=f(y-Y),w=f(z-Z), L=hlLerp; return L(L(L(m3Hsh(X,Y,Z),m3Hsh(X+1,Y,Z),u),L(m3Hsh(X,Y+1,Z),m3Hsh(X+1,Y+1,Z),u),v),L(L(m3Hsh(X,Y,Z+1),m3Hsh(X+1,Y,Z+1),u),L(m3Hsh(X,Y+1,Z+1),m3Hsh(X+1,Y+1,Z+1),u),v),w) }
/* a mesh from a centre: a ray each way in to the solid, T(q,dir) more or less than its surface */
function m3Star(c,sd,T,nu,nv,fc){ const V=[], P=[]; for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){ const a=(i/nu*2-1)*Math.PI, lo=a-fc*Math.sin(a), b=(j/nv*2-1)*Math.PI/2, el=b-fc*0.35*Math.sin(2*b), d=[Math.cos(el)*Math.cos(lo),Math.cos(el)*Math.sin(lo),Math.sin(el)]; let t=0.42; for(let n=0;n<60;n++){ const s=sd([c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t]); t-=s*0.92; if(s<0.0003)break } let q=[c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t]; if(T){ t+=T(q,d); q=[c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t] } P.push(q) }
  const at=(i,j)=>P[j*(nu+1)+((i%nu)+nu)%nu], I=[]; for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){ const q=P[j*(nu+1)+i], e=m3Sub(at(i+1,j),at(i-1,j)), f=m3Sub(at(i,Math.min(nv,j+1)),at(i,Math.max(0,j-1))); let n=m3Cross(e,f); n=Math.hypot(n[0],n[1],n[2])<1e-9?[0,0,j?1:-1]:m3Norm(n); V.push(q[0],q[1],q[2],n[0],n[1],n[2]); if(j<nv&&i<nu){ const k=j*(nu+1)+i, l=k+nu+1; I.push(k,k+1,l,k+1,l+1,l) } } return {v:V,i:I} }
const M3_C=[-0.004,0,0.165];
const m3Th=q=>Math.atan2(Math.abs(q[1]),q[0]+0.01), m3Tp=q=>m3SS(0,0.03,q[2]-m3Pw(M3_HL,m3Th(q)));
const M3_HAIR={
  fade:(q)=>-0.002+0.013*m3SS(0.215,0.262,q[2])*m3Tp(q),
  short:(q)=>-0.002+(0.008+0.009*m3SS(0.2,0.28,q[2])+0.003*m3Vn(q[0]*70,q[1]*160,q[2]*60))*m3Tp(q),
  side:(q)=>-0.002+(0.007+(0.02+0.007*m3Vn(q[0]*45,q[1]*30+q[0]*60,5))*m3SS(0.215,0.285,q[2])*(0.55+0.45*m3SS(-0.052,-0.034,q[1]))+0.004*m3SS(0.02,0.08,q[0]))*m3Tp(q),
  quiff:(q)=>-0.002+(0.006+0.036*m3SS(0.225,0.285,q[2])*m3SS(-0.09,0.055,q[0])+0.007*m3Vn(q[1]*95,q[0]*22,2)*m3SS(0.22,0.27,q[2]))*m3Tp(q),
  curly:(q)=>-0.002+(0.014+0.012*m3SS(0.2,0.27,q[2])+0.02*Math.max(0,0.85-m3Cell(q[0]*42,q[1]*42,q[2]*42)*1.15))*m3Tp(q),
  afro:(q)=>-0.002+(0.05+0.02*m3SS(0.2,0.3,q[2])+0.007*(1-m3Cell(q[0]*60,q[1]*60,q[2]*60)))*m3SS(0,0.045,q[2]-m3Pw(M3_HL,m3Th(q))),
  twists:(q)=>-0.002+(0.007+0.042*Math.pow(Math.max(0,1-m3Cell(q[0]*38,q[1]*38,q[2]*38)*1.35),1.1)*m3SS(0.17,0.24,q[2]))*m3Tp(q),
  cornrows:(q)=>-0.002+(0.003+0.009*Math.sqrt(Math.abs(Math.sin((q[1]/(0.35+Math.sqrt(Math.max(0,1-Math.pow((q[2]-0.2)/0.12,2)))*0.0+0.65))*165+1.57))))*m3SS(0,0.012,q[2]-m3Pw(M3_HL,m3Th(q))),
  beard:(q)=>{ const t=m3Th(q), m=m3SS(-0.004,0.012,m3Pw(M3_BL,t)-q[2])*(1-m3SS(1.42,1.5,t)); return -0.002+m*(0.0085+0.007*m3SS(0.1,0.05,q[2])*m3SS(1.1,0.2,t)+0.004*m3Vn(q[0]*190,q[1]*190,q[2]*90)) },
  tash:(q)=>-0.002+0.0075*m3SS(0.036,0.024,Math.abs(q[1]))*m3SS(0.1215,0.116,q[2])*m3SS(0.0985,0.104,q[2])*(q[0]>0.05?1:0),
  cap:(q)=>0.0135+0.012*m3SS(0.24,0.3,q[2])*m3SS(-0.06,0.05,q[0]),
  bathelm:()=>0.024, icehelm:(q)=>0.026+0.004*Math.max(0,Math.sin(q[1]*110)), grid:()=>0.036 };
const m3LongSdf=q=>{ const p=[q[0],Math.abs(q[1]),q[2]]; let d=m3El(p,[-0.02,0,0.205],[0.111,0.094,0.112]); d=m3Smin(d,m3El(p,[-0.05,0,0.11],[0.068,0.1,0.13]),0.05); return m3Smin(d,m3Cp(p,[0.03,0.066,0.245],[-0.005,0.092,0.05],0.024,0.017),0.03) };
/* the neck and shoulders of the photo, and what he wears on them: a cut round the neck, or a vest */
const m3BustSdf=pad=>q=>{ const p=[q[0],Math.abs(q[1]),q[2]]; let d=m3Cp(p,[-0.014,0,0.1],[-0.022,0,-0.1],0.0555,0.062); d=m3Smin(d,m3Cp(p,[-0.028,0.02,0.0],[-0.024,0.15,-0.1],0.038,0.048+pad*0.02),0.05); d=m3Smin(d,m3El(p,[-0.014,0.19+pad*0.02,-0.135+pad*0.02],[0.07+pad*0.035,0.066+pad*0.03,0.08+pad*0.012]),0.05); d=m3Smin(d,m3El(p,[-0.005,0,-0.27],[0.118+pad*0.02,0.185,0.2]),0.05); d=m3Smin(d,m3El(p,[0.06,0.075,-0.2],[0.06,0.085,0.07]),0.05); d=m3Smin(d,m3Cp(p,[0.02,0.012,-0.078],[0.0,0.15,-0.068],0.009,0.011),0.02); return m3Smin(d,m3Cp(p,[-0.018,0.05,0.09],[0.034,0.012,-0.07],0.011,0.009),0.025) };
/* the trunk: from the hips (u 0) to the neck, in the cloth of his sport; a boot; a hand */
const m3TrunkSdf=(kind)=>q=>{ const p=[q[0],Math.abs(q[1]),q[2]], pad=kind==="p"?1:0, ice=kind==="h"?1:0; let d=m3El(p,[-0.008,0,0.01],[0.096+ice*0.02,0.127+ice*0.02,0.11]); d=m3Smin(d,m3El(p,[-0.045,0.05,-0.025],[0.064,0.062,0.072]),0.04); d=m3Smin(d,m3El(p,[0,0,0.17],[0.092+ice*0.022,0.137+ice*0.024,0.16]),0.07);
  d=m3Smin(d,m3El(p,[-0.002,0,0.325],[0.114+pad*0.018,0.168+pad*0.018,0.155]),0.06); d=m3Smin(d,m3El(p,[0.062,0.07,0.37],[0.048+pad*0.02,0.072,0.056]),0.04); d=m3Smin(d,m3El(p,[-0.06,0.085,0.37],[0.05+pad*0.014,0.066,0.09]),0.04);
  d=m3Smin(d,m3El(p,[-0.004,0.182+pad*0.034+ice*0.016,0.452+pad*0.02],[0.064+pad*0.034+ice*0.016,0.06+pad*0.03+ice*0.016,0.066+pad*0.014+ice*0.01]),0.045); d=m3Smin(d,m3Cp(p,[-0.018,0.03,0.525],[-0.01,0.14,0.475],0.036,0.036+pad*0.02),0.045); return m3Smin(d,m3Cp(p,[-0.006,0,0.5],[0.012,0,0.625],0.056,0.053),0.035) };
const m3TCut=(q,tank)=>{ const r=Math.abs(q[1]), e=Math.hypot((q[0]+0.004)/(tank?0.112:0.071),r/(tank?0.108:0.073))-1; return q[2]<0.36&&!tank?1:Math.min(e+(q[2]<0.3?2:0),tank?(0.158+0.5*Math.max(0,0.4-q[2])-r)/0.1:9) };
const m3BootSdf=q=>{ let d=m3El(q,[0.105,0.004,-0.05],[0.078,0.041,0.03]); d=m3Smin(d,m3El(q,[-0.018,0,-0.042],[0.046,0.035,0.04]),0.05); d=m3Smin(d,m3Cp(q,[0.0,0,-0.02],[-0.008,0,0.03],0.036,0.036),0.04); return m3Smax(d,-0.072-q[2],0.008) };
const m3HandSdf=q=>{ let d=m3El(q,[0.034,0,0],[0.046,0.017,0.036]); for(let i=0;i<4;i++){ const u=0.027-i*0.018, L=[0.034,0.042,0.038,0.026][i]; d=m3Smin(d,m3Cp(q,[0.066,0,u],[0.066+L,0.016,u*0.9],0.0098,0.008),0.007) } return m3Smin(d,m3Cp(q,[0.022,0.004,0.03],[0.066,0.022,0.052],0.0115,0.009),0.012) };
const m3Cut=(q,tank)=>{ const r=Math.abs(q[1]); if(!tank)return Math.hypot((q[0]+0.012)/0.076,r/0.076)-1; const e=Math.hypot((q[0]+0.012)/0.118,r/0.112)-1; return Math.min(e,(0.166+0.35*Math.max(0,-0.15-q[2])-r)/0.112) };
function m3HMesh(k){ const o=M3H.m[k]; if(o)return o; M3.skipW=1; let m; const fine=k==="curly"||k==="twists"||k==="cornrows"||k==="afro";
  if(k==="head")m=m3Star(M3_C,m3HeadSdf,null,112,96,0.5); else if(k==="long")m=m3Star([-0.02,0,0.15],m3LongSdf,(q)=>0.005*(m3Vn(q[1]*70,q[0]*70,q[2]*8)-0.5)*2,72,60,0);
  else if(k.startsWith("bust")){ const tank=k[4]==="t", pad=k[4]==="p"?1:0, s=m3BustSdf(pad); m=m3Star([-0.01,0,-0.13],s,(q)=>{ const c=m3Cut(q,tank); return m3SS(-0.02,0.03,c)*(0.0065+0.004*m3SS(0.14,0.04,c)*m3SS(0,0.03,c)+(tank?0:0.006*(m3Vn(q[0]*14,q[1]*22+q[2]*16,q[2]*7)-0.5))) },128,110,0) }
  else if(k.startsWith("trunk")){ const kd=k[5], tank=kd==="t"; m=m3Star([0,0,0.24],m3TrunkSdf(kd),q=>{ const c=m3TCut(q,tank); return m3SS(-0.02,0.03,c)*(0.005+0.004*m3SS(0.14,0.04,c)*m3SS(0,0.03,c)+(kd==="p"?0.003:0.013)*(m3Vn(q[0]*13+3,q[1]*20+q[2]*11,q[2]*9)-0.5)*m3SS(0.5,0.3,q[2])) },72,72,0) }
  else if(k==="ball"){ m=m3Star([0,0,0],q=>Math.hypot(q[0],q[1],q[2])-0.4,null,40,28,0); for(let i=0;i<m.v.length;i++)if(i%6<3)m.v[i]*=2.5 }
  else if(k==="boot")m=m3Star([0.03,0,-0.03],m3BootSdf,null,40,28,0); else if(k==="hand")m=m3Star([0.045,0.002,0],m3HandSdf,null,44,32,0);
  else m=m3Star(M3_C,k==="beard"||k==="tash"?m3HeadSdf:m3Skull,M3_HAIR[k],fine?132:80,fine?100:66,k==="beard"||k==="tash"?0.5:0);
  if(k==="cap"||k==="bathelm"){ const b=m.v.length/6, nu=22, nv=6, B=k==="bathelm"?0.7:1; for(let s=0;s<2;s++)for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){ const r=i/nu*2-1, v=j/nv, L=0.075*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(r),2.6)*0.92))*B, f0=0.092*Math.sqrt(Math.max(0,1-r*r*0.72)), q=[f0-0.006+L*v,r*(0.076-0.006*v*v),0.2235-0.02*r*r-0.012*v-s*0.0045+0.004]; const n=m3Norm([0.16,r*0.5,1]); m.v.push(q[0],q[1],q[2],s?-n[0]:n[0],s?-n[1]:n[1],s?-n[2]:n[2]); if(j<nv&&i<nu){ const c=b+s*(nu+1)*(nv+1)+j*(nu+1)+i, l=c+nu+1; m.i.push(c,c+1,l,c+1,l+1,l) } } }
  const g=M3.gl, v=g.createVertexArray(); g.bindVertexArray(v); const vb=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,vb); g.bufferData(g.ARRAY_BUFFER,new Float32Array(m.v),g.STATIC_DRAW); [0,1].forEach(i=>{ g.enableVertexAttribArray(i); g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12) });
  const eb=g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,eb); g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.i),g.STATIC_DRAW); const ib=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,ib); for(let i=0;i<9;i++){ g.enableVertexAttribArray(2+i); g.vertexAttribPointer(2+i,4,g.FLOAT,false,144,i*16); g.vertexAttribDivisor(2+i,1) } g.bindVertexArray(null); return M3H.m[k]={v,ib,n:m.i.length} }
const M3H_VS=`#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 iO; layout(location=3) in vec4 iF; layout(location=4) in vec4 iR; layout(location=5) in vec4 iU; layout(location=6) in vec4 iS; layout(location=7) in vec4 iH; layout(location=8) in vec4 iE; layout(location=9) in vec4 iA; layout(location=10) in vec4 iB;
uniform mat4 uVP,uLP; uniform float uMir; uniform highp int uPart; out vec3 vN,vP,vQ,vM; out vec4 vL,vS,vH,vE,vB; out vec3 vF;
void main(){ vec3 q=aP; vQ=aP; vM=aN; if(uPart<4){ float lo=smoothstep(.15,.05,q.z); q.y*=1.+iA.x*lo+iF.w*.6*(1.-lo); if(q.z<.165)q.z=.165+(q.z-.165)*(1.+iA.y);
  if(uPart==0||uPart==2){ float g=exp(-(q.y*q.y/.00042+pow((aP.z-.134)/.026,2.)))*smoothstep(.07,.09,q.x); q.x+=iA.w*g; q.y*=1.+iA.z*g; float l=exp(-pow((aP.z-.098)/.011,2.)-q.y*q.y/.0008)*step(.06,q.x); q.x+=iB.y*l; } } else if(uPart==4){ q.y*=1.+iF.w; q.z+=.02; } else if(uPart==5)q.y*=iF.w; else if(uPart==8){ if(iH.a>1.5&&iH.a<2.5){ float x=q.x; q.x*=1.72; q.yz*=1.-.16*x*x*x*x; } } else q*=iF.w;
 vec3 p=iO.xyz+(iF.xyz*q.x+iR.xyz*q.y+iU.xyz*q.z)*iO.w; vec3 n=normalize(iF.xyz*aN.x+iR.xyz*aN.y+iU.xyz*aN.z); p.y*=uMir; n.y*=uMir; vP=p; vN=n; vF=iF.xyz; vS=iS; vH=iH; vE=iE; vB=uPart==5?iA:vec4(iB.x,iR.w,iU.w,iB.w); vL=uLP*vec4(p,1.); gl_Position=uVP*vec4(p,1.); }`;
const M3H_CUT=`bool hatCut(vec3 q,vec3 m,float k){ bool brim=q.x>.086&&q.z>.183&&abs(m.z)>.62; if(k<.5)return q.z<.2-.02*smoothstep(0.,.1,-q.x)&&!brim; if(k<1.5)return (q.z<.205&&q.x>0.&&!brim)||q.z<.13; if(k<2.5)return (q.z<.212&&q.x>.02)||q.z<.13||(q.z<.165&&q.x>-.045&&q.x<.03); return (q.x>.045&&max(abs(q.y)-.082,max(q.z-.206,.04-q.z))<0.)||q.z<.028; }`;
const M3H_DF=`#version 300 es
precision highp float; in vec3 vQ,vM; in vec4 vH; out vec4 o; uniform highp int uPart;
${M3H_CUT}
void main(){ if(uPart==3&&hatCut(vQ,vM,vH.a))discard; o=vec4(1.); }`;
const M3H_FS=`#version 300 es
precision highp float; in vec3 vN,vP,vQ,vM,vF; in vec4 vL,vS,vH,vE,vB; out vec4 o; uniform highp int uPart; uniform float uClose,uTank; uniform sampler2D uNum; uniform vec3 uTrim; ${M3_LIT}
${m3PwG("hl",M3_HL)} ${m3PwG("bl",M3_BL)}
float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
${M3H_CUT}
float aa(float d,float w){ return smoothstep(-w,w,d); }
void main(){ vec3 q=vQ, N=normalize(vN), V=normalize(uEye-vP); if(uPart>=1&&uPart<=3&&dot(N,V)<0.)N=-N; float ar=abs(q.y), th=atan(ar,q.x+.01), px=max(fwidth(q.z),fwidth(q.y))+1e-5, gloss=.0, eyL=0., pw=22., wrap=0.; vec3 c;
 if(uPart==0){ float face=smoothstep(.045,.06,q.x); c=vS.rgb; wrap=1.; gloss=.13;
  float bl_=exp(-pow((ar-.046)/.02,2.)-pow((q.z-.13)/.018,2.))*.55*face+exp(-pow(ar/.013,2.)-pow((q.z-.132)/.011,2.))*.5*face+smoothstep(.083,.092,ar)*.6; c=mix(c,c*vec3(1.1,.76,.7),bl_*.55); c*=1.-.16*exp(-pow((ar-.03)/.015,2.)-pow((q.z-.149)/.006,2.))*face; c*=.95+.1*n(q*90.);
  if(uClose>.5)c*=.965+.07*n(q*620.);
  // lips
  float sm=vB.z, um=.0985+sm*(ar/.025)*(ar/.025), w=1.-pow(ar/.0255,2.), up=um+.0068*sqrt(max(w,0.))*(1.-.35*exp(-pow(ar/.0035,2.))), lw=um-(.0088)*sqrt(max(w,0.)); float lp=step(0.,w)*aa(up-q.z,px+.0009)*aa(q.z-lw,px+.0011)*face; c=mix(c,mix(c*vec3(.86,.5,.48),vec3(.36,.1,.09),.22),lp*.85); gloss=mix(gloss,.2,lp); gloss*=1.-.9*exp(-pow(ar/.016,2.)-pow((q.z-.1115)/.008,2.)); c*=1.-.72*exp(-pow((q.z-um)/(.0009+px*.5),2.))*step(ar,.0265)*face;
  c*=1.-.8*exp(-pow((ar-.0072)/.0036,2.)-pow((q.z-.1225)/.0026,2.))*step(.088,q.x);
  // brows
  float bt=vB.x, bu=.1865+.0045*sin(clamp((ar-.012)/.042,0.,1.)*2.6)-.0035*smoothstep(.042,.056,ar), bw=.0052*bt*smoothstep(.009,.018,ar)*(1.-.75*smoothstep(.034,.056,ar)); float br=aa(bw-abs(q.z-bu),px+.0011)*step(.0095,ar)*step(ar,.0565)*face; if(uClose>.5)br*=.72+.6*n(vec3(ar*520.-q.z*300.,q.z*180.+ar*200.,1.)); vec3 hc=mix(vH.rgb,vec3(.02,.014,.01),.45); c=mix(c,hc,clamp(br,0.,1.)*.88);
  // the scalp's short hair, and stubble
  float hd=q.z-hl(th), nz=n(q*vec3(420.,420.,300.)), st=vS.a; if(st>.01){ float k=smoothstep(-.004,.007+.004*nz,hd); if(st>1.5)k*=smoothstep(.1,.255,q.z)*.95+.05; else k*=st; c=mix(c,vH.rgb*(.75+.5*nz),k*.93); gloss*=1.-k*.6; }
  float bd=vH.a; if(bd>.01){ float b=smoothstep(-.003,.009,bl(th)-q.z)*(1.-smoothstep(1.4,1.48,th)); b*=1.-lp; b*=smoothstep(-.02,.055,q.z-.0)*1.; c=mix(c,vH.rgb,b*bd*(.55+.5*nz)); }
  // eyes
  float bk=vE.a, e=(ar-.0325)/.0162, ew=1.-e*e, u1=.1634+.0074*bk*pow(max(ew,0.),.62)+.0008*e, u0=.1634-.0058*bk*pow(max(ew,0.),.8)+.0008*e; float ey=step(0.,ew)*aa(u1-q.z,px*.7+.0003)*aa(q.z-u0,px*.7+.0003)*face;
  if(ey>0.){ vec2 d=vec2(q.y-sign(q.y)*.0325-vB.y,q.z-.1637); float r=length(d); vec3 w3=vec3(.8,.785,.77)*(1.-.35*e*e); w3=mix(w3,vec3(.5,.25,.22),smoothstep(-.8,-1.,e)*.6); float ir=aa(.0058-r,px+.0002); vec3 ic=vE.rgb*(.65+.8*smoothstep(.0018,.0054,r))*(.85+.3*n(vec3(atan(d.y,d.x)*5.,r*300.,2.))); ic*=1.-.65*smoothstep(.0046,.0058,r); w3=mix(w3,ic,ir); w3=mix(w3,vec3(.004),aa(.0025-r,px+.0002)); w3*=.62+.38*smoothstep(0.,.0036,u1-q.z); w3+=vec3(.9)*aa(.0012-length(d-vec2(-.0022,.0024)),px*.6+.0002)*step(.5,bk);
   eyL=ey; c=mix(c,w3,ey); gloss=mix(gloss,.1,ey); wrap=1.-ey; N=normalize(mix(N,normalize(vF+.35*N),ey*.55)); }
  c*=1.-.78*exp(-pow((q.z-u1)/(.0011+px*.4),2.))*step(0.,ew)*face; c*=1.-.25*exp(-pow((q.z-u0)/(.0009+px*.4),2.))*step(0.,ew)*face; c*=1.-.28*exp(-pow((q.z-u1-.0046)/.0012,2.))*smoothstep(-.1,.5,ew)*face;
  if(uClose>.5)N=normalize(N+(vec3(n(q*480.),n(q*480.+9.),n(q*480.+17.))-.5)*.07); }
 else if(uPart==1){ float hd=q.z-hl(th); if((vB.w<.5||vB.w>1.5)&&hd<.0005+.004*n(q*240.))discard; if(vB.w>1.2&&vB.w<1.5&&q.z>.2)discard; if(vB.w>.5&&vB.w<1.5&&th<.95&&q.z<.236-.03*smoothstep(.3,.95,th)&&q.x>.0)discard; float s=n(vec3(q.y*330.,q.z*46.+q.x*46.,q.x*120.)), s2=n(q*vec3(150.,150.,60.)); if(vB.w>1.5){ s=n(q*430.); s2=n(q*210.+4.); } c=vH.rgb*(vB.w>1.5?.4+.75*s*s+.45*s2:.62+.5*s+.3*s2); gloss=vB.w>1.5?.04:.26*s; pw=16.; N=normalize(N+(vec3(s,s2,n(q*300.))-.5)*(vB.w>1.5?1.3:.5)); }
 else if(uPart==2){ float b=bl(th)-q.z; float lx=pow(ar/.0275,2.)+pow((q.z-.0972)/(.0088),2.); if(vB.w<.5&&(b<.002*n(q*260.)||lx<1.||th>1.46))discard; if(vB.w>.5&&(q.z<.1025-.12*max(0.,ar-.02)||ar>.034||q.z>.12))discard; float s=n(vec3(q.y*420.,q.z*90.,q.x*300.)); c=vH.rgb*(.6+.7*s); gloss=.12*s; N=normalize(N+(vec3(s,n(q*350.),n(q*310.+5.))-.5)*.55); }
 else if(uPart==3){ c=vH.rgb; float k=vH.a; if(hatCut(q,vM,k))discard; if(k<.5){ float a=abs(fract(atan(q.y,q.x+.02)/1.0472+.0)-.5)*2.; float r=length(vec2(q.x+.02,q.y)); if(q.z>.226||q.x<.08){ c*=1.-.3*exp(-pow((1.-a)*r/.0016,2.)); if(r<.0075&&q.z>.28)c=uTrim; } float lg=max(abs(q.y)-.017,abs(q.z-.262)-.014); float ring=length(vec2(q.y,(q.z-.262)*1.1)); if(q.x>.05&&ring<.018&&ring>.0115)c=uTrim; gloss=.05; if(q.z<.2275&&q.x>.09)c*=.92; }
  else if(k<1.5){ gloss=.8; pw=70.; }
  else if(k<2.5){ gloss=.55; pw=50.; if(abs(fract(q.y*22.)-.5)<.1&&q.z>.26)c*=.35; }
  else { float op=max(abs(q.y)-.082,max(q.z-.206,.04-q.z)); float s=abs(q.y); if(s<.016&&q.z>.2)c=uTrim; else if(s<.021&&q.z>.2)c*=.5; if(length(vec2(q.x+.005,q.z-.13))<.009&&s>.08)c=vec3(.01); if(q.x>.045&&op<.006)c*=.3; gloss=.9; pw=90.; } }
 else if(uPart==5){ float r=ar; bool tank=vS.a>.5&&vS.a<1.5; float ct=q.z<.36&&!tank?1.:length(vec2((q.x+.004)/(tank?.112:.071),r/(tank?.108:.073)))-1.+(q.z<.3?2.:0.); if(tank)ct=min(ct,(.158+.5*max(0.,.4-q.z)-r)/.1); float w=px*9.+.004, sh=aa(ct,w), k=n(q*900.); c=vS.rgb; vec3 k3=vH.rgb*(.95+.1*n(q*34.)); if(uClose>.5)k3*=.93+.14*k;
   k3=mix(k3,vE.rgb,sh*(1.-aa(ct-(tank?.075:.16),w))); float side=abs(vM.x); if(vS.a>.5)k3=mix(k3,vE.rgb,aa(.17-side,.05)*step(q.z,.36)*step(-.02,q.z)*.9);
   if(vH.a>=0.){ float d=vM.x>0.?1.:-1., sc=d>0.?.2:.29, no=floor(vH.a+.5); vec2 uv=vec2(.5-d*q.y/sc,.5-(q.z-(d>0.?.335:.3))/sc); if(uv.x>.04&&uv.x<.96&&uv.y>.04&&uv.y<.96&&side>.3){ float a=textureLod(uNum,(vec2(mod(no,10.),floor(no/10.))+uv)/10.,clamp(log2(px*1000./(10.*sc)),0.,4.)).a; k3=mix(k3,vE.rgb,smoothstep(.35,.6,a)); } }
   c=mix(c,k3,sh); float hem=vB.a; float pn=aa(hem-q.z,px+.002); c=mix(c,vB.rgb,pn); if(vS.a>1.5&&vS.a<2.5)c=mix(c,vec3(.02),aa(.011-abs(q.z-hem),px+.001)); c*=1.-.4*exp(-pow((q.z-hem)/.006,2.))*step(q.z,hem)*step(.03,distance(vB.rgb,vH.rgb)); wrap=1.-max(sh,pn); gloss=mix(.13,.04,max(sh,pn)); }
 else if(uPart==6){ c=vH.rgb; gloss=.45; pw=40.; float so=aa(-.0585-q.z,px+.001); c=mix(c,vE.rgb,so); float st=exp(-pow((q.x-.045-.4*(q.z+.03))/.006,2.))*step(-.055,q.z)*step(.02,ar); c=mix(c,vE.rgb,st*.8); if(q.z>.012)c=mix(c,vS.rgb,.85); if(q.x>.02&&q.x<.075&&ar<.013&&q.z>-.045)c*=.7+.6*step(.5,fract(q.x*90.)); }
 else if(uPart==7){ c=vS.rgb*(.95+.1*n(q*200.)); wrap=vS.a; gloss=.08; }
 else if(uPart==8){ float k=vH.a; c=vH.rgb; gloss=.35; pw=30.; float w=px*1.2+.004;
   if(k<.5){ float m=0.; vec3 a=abs(q); vec2 g=vec2(.8507,.5257); m=max(max(a.x*g.x+a.y*g.y,a.y*g.x+a.z*g.y),a.z*g.x+a.x*g.y); float m2=0.; { float d1=a.x*g.x+a.y*g.y,d2=a.y*g.x+a.z*g.y,d3=a.z*g.x+a.x*g.y; m2=d1+d2+d3-m-min(d1,min(d2,d3)); } c=mix(c,vec3(.018,.02,.03),aa(m-.935,w)); c*=1.-.45*(1.-aa(abs(m-m2)-.012,w))*step(m,.935); }
   else if(k<1.5){ float l=min(min(abs(q.y),abs(q.z)),abs(abs(q.y)-.42-.38*q.x*q.x)); c=mix(c*(.8+.35*n(q*60.)),vec3(.012),1.-aa(l-.026,w)); gloss=.12; }
   else if(k<2.5){ c=vec3(.2,.072,.024)*(.8+.35*n(q*40.)); float e=abs(q.x); c=mix(c,vec3(.75),aa(e-.6,w)*(1.-aa(e-.7,w))); float lc=step(e,.3)*step(0.,q.z); c=mix(c,vec3(.8),lc*max(1.-aa(abs(q.y)-.035,w),step(abs(q.y),.16)*(1.-aa(abs(fract(q.x*10.)-.5)-.16,w*6.)))); gloss=.2; }
   else { float a=atan(q.y,q.x), z=.62*sin(2.*a), l=abs(q.z-z); c=mix(vec3(.82,.81,.77),vec3(.5,.02,.02),(1.-aa(l-.05,w))*(.55+.45*step(.4,fract(a*9.)))); gloss=.15; } }
 else { float r=ar, ct; if(uTank<.5)ct=length(vec2((q.x+.012)/.076,r/.076))-1.; else ct=min(length(vec2((q.x+.012)/.118,r/.112))-1.,(.166+.35*max(0.,-.15-q.z)-r)/.112); float sh=aa(ct,px*9.+.004); c=vS.rgb*(.95+.1*n(q*80.)); wrap=1.-sh; gloss=mix(.14,.03,sh); float k=n(vec3(q.y*900.,q.z*900.,q.x*900.)); vec3 k3=vH.rgb*(.93+.14*k)*(.97+.06*n(q*30.)); float tr=aa(ct,px*9.+.004)*(1.-aa(ct-(uTank<.5?.15:.075),px*9.+.004)); k3=mix(k3,uTrim*(.9+.2*k),tr); if(uTank<.5)k3*=1.-.25*exp(-pow((r-.158)/.0016,2.)); c=mix(c,k3,sh); c*=1.-.35*exp(-pow((ct+.03)/.05,2.))*(1.-sh); }
 float nl=dot(N,uSun), s=mix(shade(vL,max(nl,0.)),1.,eyL*.75), d=max(nl,0.); vec3 df=vec3(d*s); if(wrap>0.){ vec3 wr=clamp((vec3(nl)+vec3(.34,.13,.08))/(1.+vec3(.34,.13,.08)),0.,1.); df=mix(df,wr*mix(s,1.,.12),wrap); }
 vec3 H=normalize(uSun+V); float fr=pow(1.-max(dot(N,V),0.),4.), sp=pow(max(dot(N,H),0.),pw)*gloss*s*1.5; vec3 amb=uAmb*(.55+.45*N.y)+vec3(.05,.045,.035)*max(-N.y,0.); vec3 r=c*(amb+vec3(1.5,1.42,1.28)*df)+vec3(sp)+uAmb*fr*(.14+c*.7); o=vec4(tone(fog(r,vP)),1.); }`;
/* what goes to the card for one man: where his head is, and what makes it his */
function m3HeadAdd(Z,L,O,F,R,U,k,o){ const j=L.sh, st=L.style, b=(o.blink==null?1:o.blink), paint=st==="bald"?0:st==="fade"?2:st==="buzz"?0.85:1, rec=(hair,al,flag)=>[O[0],O[1],O[2],k,F[0],F[1],F[2],j.w,R[0],R[1],R[2],o.gaze||0,U[0],U[1],U[2],j.smile,L.skin[0],L.skin[1],L.skin[2],paint,hair[0],hair[1],hair[2],al,L.eyeC[0],L.eyeC[1],L.eyeC[2],b,j.jaw,j.len,j.nw,j.nl,j.brow,j.lip,0,flag||0];
  const put=(p,r)=>{ const a=Z[p]=Z[p]||[]; for(let i=0;i<36;i++)a.push(r[i]) }; put("head",rec(L.hair,L.beard===1?0.42:L.beard===2?0.8:0)); if(L.beard===2)put("beard",rec(L.hair,0)); if(L.beard===3)put("tash",rec(L.hair,0,1));
  if(o.hat)put(o.hat,rec(o.hatC,{cap:0,bathelm:1,icehelm:2,grid:3}[o.hat])); if((!o.hat||(st==="long"&&o.hat!=="grid"))&&st!=="bald"&&st!=="buzz")put(st,rec(L.hair,0,st==="long"?(o.hat?1.25:1):st==="afro"||st==="curly"||st==="twists"?2:0)) }
/* a part of the body: its place and frame, width, skin (and what he wears), shirt and number, trim, shorts and where the shirt ends */
function m3BodyAdd(Z,part,O,F,R,U,k,wd,sk,st,a,an,b,bn,c,cn){ const z=Z[part]=Z[part]||[]; z.push(O[0],O[1],O[2],k,F[0],F[1],F[2],wd,R[0],R[1],R[2],0,U[0],U[1],U[2],0,sk[0],sk[1],sk[2],st,a[0],a[1],a[2],an,b[0],b[1],b[2],bn||0,c?c[0]:0,c?c[1]:0,c?c[2]:0,cn||0,0,0,0,0) }
const m3PartOf=k=>k==="head"?0:k==="beard"||k==="tash"?2:k==="cap"||k==="bathelm"||k==="icehelm"||k==="grid"?3:k.startsWith("bust")?4:k.startsWith("trunk")?5:k==="boot"?6:k==="hand"?7:k==="ball"?8:1;
function m3HeadInit(){ if(M3H.gl===M3.gl)return; M3H.m={}; M3H.gl=M3.gl; M3H.P=m3Prog(M3H_VS,M3H_FS); M3H.D=m3Prog(M3H_VS,M3H_DF) }
function m3HeadUp(Z){ const g=M3.gl; for(const k in Z){ if(!Z[k].length)continue; const m=m3HMesh(k); g.bindBuffer(g.ARRAY_BUFFER,m.ib); g.bufferData(g.ARRAY_BUFFER,new Float32Array(Z[k]),g.DYNAMIC_DRAW) } }
function m3HeadDraw(Z,P,mir){ const g=M3.gl, u=P.u; g.uniform1f(u.uMir,mir||1); for(const k in Z){ const c=Z[k].length/36; if(!c)continue; const m=m3HMesh(k); if(u.uPart)g.uniform1i(u.uPart,m3PartOf(k)); g.bindVertexArray(m.v); g.drawElementsInstanced(g.TRIANGLES,m.n,g.UNSIGNED_SHORT,0,c) } }
/* the shapes are made ahead, one in each idle moment, so a match's first frame has nothing to build */
function m3Warm(){ if(M3H.warm||typeof document==="undefined"||typeof requestAnimationFrame!=="function"||!M3_SPORT[m3Kind()])return; M3H.warm=1; const K=m3Kind(), C=M3_SPORT[K], L=["head","trunk"+(K==="football"?"p":K==="hockey"?"h":C.tank?"t":"n"),"boot","hand","ball","beard","tash"].concat(C.helmet?[K==="football"?"grid":"icehelm"]:C.cap?["cap","bathelm"]:[],K==="football"?[]:C.cap||C.helmet?["long"]:Object.keys(M3_HAIR).filter(k=>!/beard|tash|cap|helm|grid/.test(k)).concat("long"),"bust"+(C.tank?"t":C.pads?"p":"n"));
  const idle=typeof requestIdleCallback==="function"?f=>requestIdleCallback(f,{timeout:4000}):f=>setTimeout(f,60), step=()=>{ try{ if(M3.ok===false||m3Flat()||!m3Ready())return; if(M3H.gl!==M3.gl){ m3HeadInit(); idle(step); return } const k=L.shift(); if(!k)return; m3HMesh(k); idle(step) }catch(e){ M3H.err=String(e&&e.message||e) } }; setTimeout(()=>idle(step),700) }
/* the ball, turning as it goes: rolling on the ground, spinning in the air; a football flies nose first in a spiral */
function m3BallAdd(Z,kd,p,r,v,sp,c,man,T){ let B=M3.brot; if(!B)B=M3.brot=[[1,0,0],[0,0,1],[0,1,0]]; const d=Math.hypot(v[0],v[1],v[2]);
  if(kd===2){ if(sp>3&&d<4&&!man)M3.bd=m3Norm(v); const a=man&&man.ang!=null?man.ang:0, n=man?m3Norm([Math.cos(a),0.3,Math.sin(a)]):M3.bd||[1,0,0], s=T*(man?0:26), x=m3Norm(m3Cross(n,Math.abs(n[1])>0.9?[1,0,0]:[0,1,0])), y=m3Cross(x,n), R=m3Add(m3Mul(x,Math.cos(s)),m3Mul(y,Math.sin(s))); B=[n,R,m3Cross(n,R)] }
  else if(d>1e-4&&d<4){ const ax=m3Norm(m3Cross([0,1,0],v)), an=Math.min(1.1,d/r*(p[1]>r*1.6?0.35:1)), co=Math.cos(an), si=Math.sin(an); if(Math.hypot(ax[0],ax[1],ax[2])>0.5)B=M3.brot=B.map(e=>{ const t=m3Dot(ax,e)*(1-co), q=m3Cross(ax,e); return m3Norm([e[0]*co+q[0]*si+ax[0]*t,e[1]*co+q[1]*si+ax[1]*t,e[2]*co+q[2]*si+ax[2]*t]) }) }
  m3BodyAdd(Z,"ball",p,B[0],B[1],B[2],kd===2?r*0.82:r,1,c,0,c,kd,c) }
