/* ===== THE MATCH IN 3D =====
   Nothing here decides anything and nothing here knows a result. Every sport's drawing file already works out where its
   men and its ball are and hands them to hlPlayer, hlDot and hlBall. With the 3D view on, those three hand their spots
   to this file instead of painting discs; the scene is built from them and drawn with WebGL2 (no library: each game
   stays one file). What a sport paints straight onto the canvas (the line of scrimmage, a pass's path) lands on a clear
   sheet laid over the turf, so it reads as paint on the grass. The sport's own pitch() is the ground. The score bug,
   the ticker and the banners go over the picture as before. No WebGL2, or any error: the flat view, as it always was. */
const M3={ok:null,rec:false,gl:null,men:[],ball:null,hud:[],hint:{},st:new Map(),last:0,err:null,stat:{},buf:[],evs:[],once:new Set(),own:null,show:{}};
const M3_SPORT={
  soccer:{len:105,wid:68,px:0.035,py:0.035,fov:27,el:19,zoom:[8,13.5],ground:"#1d5a2a",men:1.22,h:1.82,stand:[8,4],ball:0.15},
  football:{len:109.7,wid:48.8,px:0.02,py:0.06,fov:28,el:20,zoom:[11,20],ground:"#1f4f2b",men:1.12,h:1.88,stand:[9,4],ball:0.17,helmet:1,pads:1},
  basketball:{len:28.65,wid:15.24,px:0.03,py:0.05,fov:30,el:14,zoom:[5.6,8.2],ground:"#15181f",men:1.0,h:2.0,stand:[2.6,1.4],ball:0.125,refl:0.2,tank:1,indoor:1},
  hockey:{len:61,wid:26,px:0.03,py:0.06,fov:28,el:26,zoom:[6.2,10.2],ground:"#12161d",men:1.1,h:1.88,stand:[2.2,1.6],ball:0.08,refl:0.22,helmet:1,pads:0.5,skate:1,indoor:1},
  baseball:{fan:1,Ww:167,Hw:103.5,fov:30,el:24,zoom:[14,30],ground:"#1f5a2b",men:1.12,h:1.86,stand:[3,3],ball:0.09,cap:1}};
function m3Kind(){ return (typeof HL_SPORT!=="undefined"&&HL_SPORT&&HL_SPORT.m3)||null }
/* the choice of view belongs to the device, not the career: an old phone and a laptop can share a save */
function m3Flat(){ if(M3.flat==null){ try{ M3.flat=localStorage.getItem("coach_view")==="flat" }catch(e){ M3.flat=false } } return M3.flat }
function m3SetFlat(v){ M3.flat=!!v; try{ localStorage.setItem("coach_view",v?"flat":"3d") }catch(e){} if(M3.rp)m3HoldEnd(true); M3.buf.length=0; M3.st.clear() }
function m3On(){ if(!m3Kind()||M3.ok===false)return false; if(m3Flat())return false;
  if(M3.ok===null){ try{ M3.ok=m3Init() }catch(e){ M3.ok=false; M3.err=String(e&&e.message||e) } } return M3.ok }

/* ---- small maths ---- */
const m3Sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], m3Add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], m3Mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  m3Dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], m3Cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  m3Norm=a=>{ const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l] };
function m3Persp(fov,asp,n,f){ const t=1/Math.tan(fov*Math.PI/360), o=new Float32Array(16); o[0]=t/asp; o[5]=t; o[10]=(f+n)/(n-f); o[11]=-1; o[14]=2*f*n/(n-f); return o }
function m3Ortho(r,n,f){ const o=new Float32Array(16); o[0]=1/r; o[5]=1/r; o[10]=2/(n-f); o[14]=(f+n)/(n-f); o[15]=1; return o }
function m3Look_(e,c,u){ const z=m3Norm(m3Sub(e,c)), x=m3Norm(m3Cross(u,z)), y=m3Cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-m3Dot(x,e),-m3Dot(y,e),-m3Dot(z,e),1]) }
function m3MM(a,b){ const o=new Float32Array(16); for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; return o }
const m3Col=h=>{ const c=hlRGB(h); return [Math.pow(c[0]/255,2.2),Math.pow(c[1]/255,2.2),Math.pow(c[2]/255,2.2)] };

/* ---- shaders ---- */
const M3_LIT=`
uniform vec3 uSun,uEye,uAmb,uFog,uSunC; uniform float uFogD; uniform highp sampler2DShadow uSh; uniform float uShOn;
float shade(vec4 q,float ndl){ if(uShOn<.5)return 1.; vec3 p=q.xyz/q.w*.5+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
  float b=.0012+.002*(1.-ndl), s=0.; vec2 t=vec2(1.)/vec2(textureSize(uSh,0));
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*t*1.3,p.z-b)); return s/9.; }
vec3 tone(vec3 c){ c=c*(1.+c*.12)/(1.+c*.55); return pow(max(c,0.),vec3(1./2.2)); }
vec3 fog(vec3 c,vec3 p){ float d=length(p-uEye); return mix(c,uFog,1.-exp(-pow(d*uFogD,2.))); }`;
const M3_VS={
seg:`#version 300 es
layout(location=0) in vec3 aN; layout(location=1) in float aT; layout(location=2) in vec4 iA; layout(location=3) in vec4 iB; layout(location=4) in vec4 iC; layout(location=5) in vec4 iS;
uniform mat4 uVP,uLP; uniform float uMir; uniform vec4 uNet; uniform vec3 uNetD; out vec3 vN,vP; out vec4 vC,vL;
void main(){ vec3 d=iB.xyz-iA.xyz; float L=length(d); vec3 Y=L>1e-5?d/L:vec3(0,1,0), X=iS.xyz-dot(iS.xyz,Y)*Y; float xl=length(X); X=xl>1e-4?X/xl:normalize(cross(Y,vec3(.3,.2,.9))); vec3 Z=cross(X,Y);
 float ga=iC.a, op=step(40.,ga); ga-=op*40.; float bu=floor(ga*.5)*.1; ga-=bu*20.; float r=mix(iA.w,iB.w,aT)*(1.+bu*sin(3.1416*pow(aT,.72))); vec3 p=mix(iA.xyz,iB.xyz,aT)+(X*aN.x*iS.w+Y*aN.y*(1.-op*.94*step(.99,aT))+Z*aN.z)*r; if(uNet.w>0.&&iA.w<.0125){ vec3 e=(p-uNet.xyz)/uNet.w; p+=uNetD*exp(-dot(e,e)); } vN=normalize(X*aN.x/iS.w+Y*aN.y+Z*aN.z); p.y*=uMir; vN.y*=uMir; vP=p; vC=vec4(iC.rgb,ga); vL=uLP*vec4(p,1.); gl_Position=uVP*vec4(p,1.); }`,
mesh:`#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in float aK;
uniform mat4 uVP,uLP; out vec3 vN,vP; out vec2 vU; out float vK; out vec4 vL;
void main(){ vP=aP; vN=aN; vU=aU; vK=aK; vL=uLP*vec4(aP,1.); gl_Position=uVP*vec4(aP,1.); }`,
sky:`#version 300 es
out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,.99999,1.); }`};
const M3_FS={
seg:`#version 300 es
precision highp float; in vec3 vN,vP; in vec4 vC,vL; out vec4 o; ${M3_LIT}
void main(){ vec3 N=normalize(vN),V=normalize(uEye-vP); float nl=dot(N,uSun),d=max(nl,0.),s=shade(vL,d);
 vec3 H=normalize(uSun+V); float sp=pow(max(dot(N,H),0.),mix(12.,90.,vC.a))*vC.a*1.6, rim=pow(1.-max(dot(N,V),0.),3.)*.35;
 vec3 amb=uAmb*(.55+.45*N.y)+vec3(.05,.07,.04)*max(-N.y,0.); vec3 c=vC.rgb*(amb+uSunC*d*s)+vec3(sp*s)+uAmb*rim*(.25+vC.rgb); o=vec4(tone(fog(c,vP)),1.); }`,
depth:`#version 300 es
precision highp float; out vec4 o; void main(){ o=vec4(1.); }`,
ground:`#version 300 es
precision highp float; in vec3 vN,vP; in vec2 vU; in float vK; in vec4 vL; out vec4 o; uniform sampler2D uT,uD; uniform vec3 uG; uniform float uRef,uTurf,uWet; ${M3_LIT}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ bool in_=vU.x>0.&&vU.x<1.&&vU.y>0.&&vU.y<1.; vec3 b=in_?pow(texture(uT,vU).rgb,vec3(2.2)):uG; vec4 d=in_?texture(uD,vU):vec4(0.);
 float dist=length(vP-uEye); if(uTurf>.5){ float g=n(vP.xz*vec2(9.,26.))*.6+n(vP.xz*3.)*.4; b*=mix(1.,.72+.56*g,clamp(1.-dist/70.,0.,1.)*.8)*(.93+.14*n(vP.xz*.35)); }
 if(uTurf>.5){ float gr=clamp((b.g-max(b.r,b.b))*9.,0.,1.); b=mix(b,mix(vec3(dot(b,vec3(.3,.59,.11))),b,.8)*vec3(1.2,.86,.8),gr); }
 b=mix(b,pow(d.rgb/max(d.a,.001),vec3(2.2)),d.a); vec3 V=normalize(uEye-vP); float s=shade(vL,1.), fr=pow(1.-max(V.y,0.),4.);
 vec3 H=normalize(uSun+V); float sp=uRef>0.?pow(max(H.y,0.),180.)*.9:uWet>.5?pow(max(H.y,0.),40.)*.35*n(vP.xz*2.):0.; if(uWet>.5)b*=.72;
 vec3 c=b*(uAmb*.95+uSunC*uSun.y*mix(.28,1.,s))+sp; o=vec4(tone(fog(c,vP)),1.-uRef*(.55+.9*fr)*(in_?1.:.2)); }`,
stand:`#version 300 es
precision highp float; in vec3 vN,vP; in vec2 vU; in float vK; in vec4 vL; out vec4 o; uniform vec3 uH,uA; uniform float uTime,uHype,uGain,uSide,uLamp; uniform sampler2D uT2; uniform sampler2D uT; ${M3_LIT}
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float bx(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float sg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
void main(){ vec3 c; if(vK<.5){ vec2 g=vU/vec2(.56,.82); vec2 id=floor(g); float px=max(fwidth(g.x),fwidth(g.y)), e=max(px*.7,.012);
  float r=h(id),r2=h(id+7.3),r3=h(id+3.1),r4=h(id+11.7); vec2 f=fract(g)-vec2(.5,0.); bool aw=r>=.42&&r<.52; float hy=uHype*mix(1.,aw?(uSide>.5?1.:.12):(uSide>.5?.07:1.),step(.45,uHype));
  float on=smoothstep(.12,.5,hy+r4*.3-.15), bob=on*(.5+.5*sin(uTime*(6.+4.*r)+r2*6.3)); f.y-=on*.1+bob*.12*smoothstep(.4,.9,hy); vec2 p=(f-vec2((r4-.5)*.17,0.))/(.93+.15*r3); p.x+=.03*sin(uTime*(.5+r)+r2*20.);
  vec3 cl=r<.42?uH:aw?uA:r<.62?vec3(.6):r<.74?vec3(.05,.06,.09):r<.84?vec3(.28,.05,.05):r<.92?vec3(.06,.11,.27):vec3(.5,.37,.16); cl*=.5+.65*r2;
  vec3 sk=mix(vec3(.55,.33,.2),vec3(.16,.08,.045),step(.35,r3)*r3), hr=r4<.3?vec3(.02,.014,.01):r4<.62?vec3(.07,.035,.018):r4<.78?vec3(.26,.16,.06):r4<.88?vec3(.3,.29,.28):uH;
  vec3 st=mix(vec3(.022,.027,.04),uH*.3,.4)*(1.+1.6*smoothstep(.05,0.,abs(fract(g.y)-.93)))*(.8+.5*step(abs(f.x),.42)); vec3 q=st;
  float ls=smoothstep(e,-e,bx(p-vec2(0.,.1),vec2(.17,.14),.06)); q=mix(q,vec3(.03,.035,.06)*(.6+r2),ls);
  float dB=bx(p-vec2(0.,.37),vec2(.215,.23),.12); vec3 bd=cl*(.5+.75*smoothstep(.1,.6,p.y))*(1.-.35*smoothstep(.035,.0,abs(abs(p.x)-.145))*step(p.y,.5)); if(r2>.45&&r2<.6)bd=mix(bd,uH*1.1,smoothstep(.05,.03,abs(p.y-.55)));
  q=mix(q,bd,smoothstep(e,-e,dB)); float dH=length((p-vec2(0.,.755))*vec2(1.25,1.))-.135; if(r4>.45&&r4<.72)q=mix(q,hr,smoothstep(e,-e,bx(p-vec2(0.,.7),vec2(.13,.17),.1))*step(dH,.2));
  q=mix(q,sk*.7,smoothstep(e,-e,bx(p-vec2(0.,.6),vec2(.045,.06),.02))); vec3 fc=sk*(.72+.5*smoothstep(.62,.86,p.y)); fc=mix(fc,hr,smoothstep(-e,e,p.y-.8-.05*r2-.25*abs(p.x)*step(.45,r4))); fc*=1.-.45*smoothstep(.03,.012,length(vec2(abs(p.x)-.045,p.y-.765))); q=mix(q,fc,smoothstep(e,-e,dH));
  float am=on*step(.3,r2), cp=step(.62,r3)*(.5+.5*sin(uTime*15.+r*9.)); vec2 m=vec2(abs(p.x),p.y), hn=r3>.62?vec2(.03+.11*cp,.62):vec2(.3-.08*r,1.0); float dA=min(sg(m,vec2(.19,.5),vec2(.29,.6)),sg(m,vec2(.29,.6),hn))-.042; q=mix(q,mix(cl*.9,sk,step(.62,m.y)),smoothstep(e,-e,dA)*am);
  if(r>.955&&r2>.4)q=st; vec3 near=q, far=mix(st,cl,.52)*.8+sk*.09; c=mix(near,far,smoothstep(.4,1.15,px));
  c+=vec3(2.8)*step(.9984,h(id+floor(uTime*9.)*.013))*step(.45,uHype)*smoothstep(max(.22,px),.0,length(f-vec2(0.,.7)));
  c*=(.86+.1*h(floor(id*.13))+.3*clamp(1.-vU.y/30.,0.,1.))*uGain; }
 else if(vK<1.5){ c=vec3(.045,.05,.065)*(.7+.5*max(dot(normalize(vN),uSun),0.))*mix(3.4,1.,uLamp); }
 else if(vK<2.5){ c=pow(texture(uT,vec2(vU.x,1.-vU.y)).rgb,vec3(2.2))*1.25; }
 else if(vK<3.5){ c=vec3(3.2,3.1,2.8)*mix(.3,1.,uLamp); }
 else if(vK<4.5){ c=vec3(.13,.135,.15)*(.55+.75*step(.5,fract(vU.y/.41)))*uGain; if(abs(vU.x-.5)>.42)c=vec3(.42,.36,.08); }
 else { c=pow(texture(uT2,vec2(vU.x,1.-vU.y)).rgb,vec3(2.2))*1.7; }
 o=vec4(tone(fog(c,vP)),1.); }`,
glass:`#version 300 es
precision highp float; in vec3 vN,vP; in vec2 vU; in float vK; in vec4 vL; out vec4 o; ${M3_LIT}
void main(){ vec3 V=normalize(uEye-vP); float f=pow(1.-abs(dot(normalize(vN),V)),3.); o=vec4(vec3(.75,.85,.95),.05+.22*f); }`,
sky:`#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform vec3 uS0,uS1,uF,uR,uU,uSd,uSunC; uniform float uTm,uCl,uNt;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec3 d=normalize(uF+uR*(vU.x*2.-1.)+uU*(vU.y*2.-1.)); float e=max(d.y,0.); vec3 c=mix(uS0,uS1,pow(smoothstep(0.,.75,e),.6)); float sd=max(dot(d,uSd),0.);
 c+=uSunC*(.12*pow(sd,8.)+.5*pow(sd,180.))*(1.-uNt); if(e>.01){ vec2 q=d.xz/(e+.12)*1.3+uTm*.004; float k=n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3+7.)*.15+n(q*9.)*.08; float m=smoothstep(1.-uCl,1.25-uCl*.6,k+.25)*smoothstep(.01,.12,e); vec3 cc=mix(uS0*.9,uSunC*.36+uS0*.35,smoothstep(.35,.8,k)); c=mix(c,uNt>.5?uS1*2.2:cc,m*.85);
  if(uNt>.5){ vec2 g=d.xz/(e+.3)*90.; float st=h(floor(g)); c+=vec3(.6)*step(.994,st)*smoothstep(.4,.05,length(fract(g)-.5))*(1.-m)*smoothstep(.1,.5,e); } }
 c=c*(1.+c*.12)/(1.+c*.55); o=vec4(pow(c,vec3(1./2.2)),1.); }`};

function m3Prog(vs,fs){ const g=M3.gl, p=g.createProgram(); [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]].forEach(([k,s])=>{ const h=g.createShader(k); g.shaderSource(h,s); g.compileShader(h);
    if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error("shader: "+g.getShaderInfoLog(h)); g.attachShader(p,h) });
  g.linkProgram(p); if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error("link: "+g.getProgramInfoLog(p));
  const u={}, n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS); for(let i=0;i<n;i++){ const a=g.getActiveUniform(p,i); u[a.name]=g.getUniformLocation(p,a.name) } return {p,u} }
function m3Init(){
  if(typeof document==="undefined"||!document.createElement)return false; const c=document.createElement("canvas"); if(!c||!c.getContext)return false;
  const g=c.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!M3.soft}); if(!g)return false;
  c.addEventListener("webglcontextlost",e=>{ e.preventDefault(); M3.ok=false }); c.addEventListener("webglcontextrestored",()=>{ M3.ok=null; M3.world=null });
  M3.gl=g; M3.cv=c; M3.P={seg:m3Prog(M3_VS.seg,M3_FS.seg),segD:m3Prog(M3_VS.seg,M3_FS.depth),ground:m3Prog(M3_VS.mesh,M3_FS.ground),stand:m3Prog(M3_VS.mesh,M3_FS.stand),glass:m3Prog(M3_VS.mesh,M3_FS.glass),sky:m3Prog(M3_VS.sky,M3_FS.sky)};
  // one round-ended limb, stretched between two points by the vertex shader
  const V=[], I=[], n=14, R=[[-90,0],[-60,0],[-30,0],[0,0],[0,0.16],[0,0.32],[0,0.5],[0,0.7],[0,0.86],[0,1],[30,1],[60,1],[90,1]];
  R.forEach(([d,t])=>{ for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2, e=d*Math.PI/180; V.push(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),t) } });
  for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){ const a=r*(n+1)+i, b=a+n+1; I.push(a,b,a+1,a+1,b,b+1) }
  M3.seg={n:I.length}; const buf=(k,d)=>{ const b=g.createBuffer(); g.bindBuffer(k,b); g.bufferData(k,d,g.STATIC_DRAW); return b };
  const vao=ib=>{ const v=g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER,M3.seg.vb); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,3,g.FLOAT,false,16,0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1,1,g.FLOAT,false,16,12);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,M3.seg.eb); g.bindBuffer(g.ARRAY_BUFFER,ib); for(let i=0;i<4;i++){ g.enableVertexAttribArray(2+i); g.vertexAttribPointer(2+i,4,g.FLOAT,false,64,i*16); g.vertexAttribDivisor(2+i,1) } g.bindVertexArray(null); return v };
  M3.seg.vb=buf(g.ARRAY_BUFFER,new Float32Array(V)); g.bindVertexArray(null); M3.seg.eb=buf(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I));
  M3.dyn={b:g.createBuffer(),a:new Float32Array(16*2600),n:0}; M3.dyn.v=vao(M3.dyn.b); M3.stc={b:g.createBuffer(),a:[],n:0}; M3.stc.v=vao(M3.stc.b);
  M3.nb=g.createBuffer(); M3.nv=g.createVertexArray(); g.bindVertexArray(M3.nv); g.bindBuffer(g.ARRAY_BUFFER,M3.nb); [[3,0],[2,12],[3,20],[3,32]].forEach(([k,o],i)=>{ g.enableVertexAttribArray(i); g.vertexAttribPointer(i,k,g.FLOAT,false,44,o) }); g.bindVertexArray(null);
  // the shadow map
  const N=2048, t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,N,N);
  [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]].forEach(([a,b])=>g.texParameteri(g.TEXTURE_2D,a,b));
  const f=g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,f); g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER,null); M3.sh={t,f,N};
  // the shirt numbers 0 to 99, white, tinted when drawn
  const a=document.createElement("canvas"); a.width=a.height=1000; const x=a.getContext("2d"); x.font="700 84px 'Barlow Condensed',Impact,sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillStyle="#fff"; for(let i=0;i<100;i++)x.fillText(String(i),i%10*100+50,Math.floor(i/10)*100+54);
  M3.nt=m3Tex(a,null); return true }
function m3Tex(src,t,rep){ const g=M3.gl; t=t||g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src); g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,rep?g.REPEAT:g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  const e=g.getExtension("EXT_texture_filter_anisotropic"); if(e)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8); return t }
function m3Mesh(){ return {v:[],i:[]} }
function m3Quad(m,p,nrm,uv,k){ const b=m.v.length/9; p.forEach((q,j)=>m.v.push(q[0],q[1],q[2],nrm[0],nrm[1],nrm[2],uv[j][0],uv[j][1],k)); m.i.push(b,b+1,b+2,b,b+2,b+3) }
function m3Up(m){ const g=M3.gl, v=g.createVertexArray(); g.bindVertexArray(v); const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,new Float32Array(m.v),g.STATIC_DRAW);
  [[3,0],[3,12],[2,24],[1,32]].forEach(([k,o],i)=>{ g.enableVertexAttribArray(i); g.vertexAttribPointer(i,k,g.FLOAT,false,36,o) }); const e=g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e); g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.i),g.STATIC_DRAW); g.bindVertexArray(null); return {v,n:m.i.length} }

/* ---- the ground: one sport's canvas laid out in metres ---- */
function m3World(W,H){
  const K=m3Kind(), C=M3_SPORT[K], g0=(typeof live!=="undefined"&&live&&!live.done&&live.g)||(typeof watch!=="undefined"&&watch&&watch.g)||(typeof live!=="undefined"&&live&&live.g)||null, key=K+"|"+W+"x"+H+"|"+(g0?g0.home+"|"+g0.away:""); if(M3.world&&M3.world.key===key)return M3.world;
  const mx=C.fan?C.Ww/W:C.len/(W*(1-2*C.px)), my=C.fan?C.Hw/H:C.wid/(H*(1-2*C.py)), w={key,K,C,mx,my,W,H,Ww:W*mx,Hw:H*my,oz:C.fan?H*0.9*my:H*my/2};
  w.at=(px,py)=>[(px-W/2)*mx,0,py*my-w.oz]; const g=M3.gl;
  // the painted surface, sharp
  const big=Math.min(4096,g.getParameter(g.MAX_TEXTURE_SIZE)), kx=big/W, c=document.createElement("canvas"); c.width=big; c.height=Math.round(H*kx); const x=c.getContext("2d"); x.setTransform(kx,0,0,kx,0,0); M3.paint=true; try{ HL_SPORT.pitch(x,W,H) }finally{ M3.paint=false } if(C.fan)m3Foul(x,W,H);
  w.tex=m3Tex(c,M3.world&&M3.world.tex); w.dc=document.createElement("canvas"); w.dk=Math.min(2,1600/W); w.dc.width=Math.round(W*w.dk); w.dc.height=Math.round(H*w.dk); w.dx=w.dc.getContext("2d"); w.dtex=M3.world&&M3.world.dtex||g.createTexture();
  const gm=m3Mesh(), E=160, uv=(X,Z)=>[X/w.Ww+0.5,(Z+w.oz)/w.Hw]; m3Quad(gm,[[-E,0,-E],[-E,0,E],[E,0,E],[E,0,-E]],[0,1,0],[uv(-E,-E),uv(-E,E),uv(E,E),uv(E,-E)],0); w.ground=m3Up(gm);
  // the stands: a profile swept round the field, open on the camera's side
  const loop=[], hx=C.fan?0:C.len/2+C.stand[0], hz=C.fan?0:C.wid/2+C.stand[1];
  if(C.fan){ const R=89+C.stand[0]; for(let i=0;i<=40;i++){ const a=-Math.PI/2-0.86+i/40*1.72; loop.push([Math.cos(a)*R,Math.sin(a)*R,Math.cos(a),Math.sin(a)]) } }
  else { const r=K==="hockey"?8.5:C.indoor?3:10, ar=(cx,cz,a0,a1)=>{ for(let i=0;i<=8;i++){ const a=a0+(a1-a0)*i/8; loop.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)]) } };
    loop.push([-hx,hz*0.7,-1,0]); ar(-hx+r,-hz+r,Math.PI,Math.PI*1.5); ar(hx-r,-hz+r,Math.PI*1.5,Math.PI*2); loop.push([hx,hz*0.7,1,0]) }
  const rim0=loop.slice(), nearL=C.fan?[]:loop.map(q=>[-q[0],-q[1],-q[2],-q[3]]); if(C.fan){ const a=-Math.PI/2-0.86, L0=rim0[0], Rn=rim0[rim0.length-1]; for(let i=0;i<=20;i++){ const t=i/20, b=0.5+t*(Math.PI-1.0); nearL.push([Math.cos(b)*17,Math.sin(b)*15+2,Math.cos(b),Math.sin(b)]) } nearL.unshift([Rn[0],Rn[1],0.75,0.66]); nearL.push([L0[0],L0[1],-0.75,0.66]) }
  const s=C.indoor?0.62:1, build=(loop,near)=>{ const sm=m3Mesh(), sweep=(d0,y0,d1,y1,k,vs)=>{ let u=0; if(k===0&&!vs&&vs!==0||k===0&&!sweep.in){ const L=Math.hypot(d1-d0,y1-y0), n=Math.max(1,Math.round(L/3.3)); sweep.in=1; for(let i=0;i<n;i++)sweep(hlLerp(d0,d1,i/n),hlLerp(y0,y1,i/n),hlLerp(d0,d1,(i+1)/n),hlLerp(y0,y1,(i+1)/n),0,(vs||0)+L*i/n); sweep.in=0; aisle(d0,y0,d1,y1); return } for(let i=0;i<loop.length-1;i++){ const a=loop[i], b=loop[i+1], p=(q,d,y)=>[q[0]+q[2]*d,y,q[1]+q[3]*d], dm=k===0?(d0+d1)/2:0, du=Math.hypot(b[0]+b[2]*dm-a[0]-a[2]*dm,b[1]+b[3]*dm-a[1]-a[3]*dm)+0.001, L=Math.hypot(d1-d0,y1-y0);
      const A=p(a,d0,y0),B=p(b,d0,y0),D=p(b,d1,y1),E2=p(a,d1,y1); m3Quad(sm,[A,B,D,E2],m3Norm(m3Cross(m3Sub(E2,A),m3Sub(B,A))),k===2?[[u/14,0],[(u+du)/14,0],[(u+du)/14,1],[u/14,1]]:[[u,vs||0],[u+du,vs||0],[u+du,(vs||0)+L],[u,(vs||0)+L]],k); u+=du } }, aisle=(d0,y0,d1,y1)=>{ const L=Math.hypot(d1-d0,y1-y0); let run=0, nx=7; for(let i=0;i<loop.length-1;i++){ const a=loop[i],b=loop[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(l<0.01)continue; for(;nx<run+l;nx+=C.indoor?11:16){ const t=(nx-run)/l, q=a.map((v,j)=>hlLerp(v,b[j],t)), tx=(b[0]-a[0])/l*0.6, tz=(b[1]-a[1])/l*0.6, P=(d,y,e)=>[q[0]+q[2]*d+tx*e,y+0.07,q[1]+q[3]*d+tz*e]; m3Quad(sm,[P(d0,y0,-1),P(d0,y0,1),P(d1,y1,1),P(d1,y1,-1)],[0,1,0],[[0,0],[1,0],[1,L],[0,L]],4) } run+=l } };
  if(K==="basketball"){ const L0=loop; loop=L0.filter((q,i)=>i<2); sweep(-0.5,0,-0.5,0.95,2); loop=L0.slice(-2); sweep(-0.5,0,-0.5,0.95,2); loop=L0; if(!near)[[-4.2,4.2]].forEach(([a,b])=>{ const z=-C.wid/2-0.55; m3Quad(sm,[[a,0,z],[b,0,z],[b,0.86,z],[a,0.86,z]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],2); m3Quad(sm,[[a,0.86,z],[b,0.86,z],[b,0.86,z-0.6],[a,0.86,z-0.6]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],1) }) } else if(K!=="hockey"&&(K!=="baseball"||near))sweep(-1.2,0,-1.2,0.95,2); if(K==="baseball"&&!near){ sweep(-3.6,0,-3.6,0.5,1); sweep(-3.6,0.5,-3.6,2.9,2); sweep(-3.6,2.9,-3.6,3.1,3) }
  sweep(0,0,0,1.6*s,1); sweep(0,1.6*s,20*s,12*s,0); sweep(20*s,12*s,20*s,13.3*s,1); sweep(19.9*s,13.3*s,19.9*s,14.5*s,2); sweep(20*s,14.5*s,20*s,15.5*s,1); sweep(20*s,15.5*s,36*s,28*s,0,40); sweep(36*s,28*s,36*s,34*s,1); if(!C.indoor){ sweep(36*s,34*s,24*s,36*s,1); sweep(24.2*s,35.2*s,24*s,36.2*s,3) } else sweep(35.8*s,30*s,35.8*s,30.6*s,3); return m3Up(sm) };
  w.stand=build(loop); w.near=build(nearL,1); w.nearZ=C.fan?14:C.wid/2+C.stand[1]; w.nearX=C.fan?60:C.len/2+C.stand[0];
  if(K==="hockey"){ const gl=m3Mesh(); const rx=C.len/2+0.15, rz=C.wid/2+0.15, rr=8.5, P=[]; [[-1,-1,2],[1,-1,3],[1,1,0],[-1,1,1]].forEach(([a,b,q])=>{ for(let i=0;i<=8;i++){ const t=q*Math.PI/2+i/8*Math.PI/2; P.push([a*(rx-rr)+Math.cos(t)*rr,b*(rz-rr)+Math.sin(t)*rr]) } }); P.push(P[0]); w.rink=P;
    for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1], N=m3Norm([a[0]+b[0],0,a[1]+b[1]]); m3Quad(gl,[[a[0],1.1,a[1]],[b[0],1.1,b[1]],[b[0],2.7,b[1]],[a[0],2.7,a[1]]],N,[[0,0],[1,0],[1,1],[0,1]],0) } w.glass=m3Up(gl) }
  // the boards round the pitch: the two clubs' names
  const kt=g0?hlKits(g0.home,g0.away):[{fill:"#2B4C7E"},{fill:"#8A2B2B"}]; w.kits=kt; w.teams=g0?[g0.home,g0.away]:null; const ac=document.createElement("canvas"); ac.width=1024; ac.height=64; const ax=ac.getContext("2d"), nm=g0?[g0.home,"COACH",g0.away,"BOTT'S BOTS"]:["COACH","BOTT'S BOTS","COACH","BOTT'S BOTS"];
  nm.forEach((t,i)=>{ ax.fillStyle=i===0?kt[0].fill:i===2?kt[1].fill:"#0E1424"; ax.fillRect(i*256,0,256,64); ax.fillStyle=i%2?"#F4C95D":hlLum(ax.fillStyle)>0.45?"#14161C":"#fff"; ax.font="800 40px 'Barlow Condensed',Impact,sans-serif"; ax.textAlign="center"; ax.textBaseline="middle"; ax.fillText(String(t).toUpperCase(),i*256+128,35,236) }); w.ads=m3Tex(ac,M3.world&&M3.world.ads,true);
  { const sc=document.createElement("canvas"); sc.width=1024; sc.height=448; const q=sc.getContext("2d"), ds=k=>{ const c=kt[k].fill; return c }; [0,1].forEach(k=>{ const gr=q.createLinearGradient(k*512,0,k*512,448); gr.addColorStop(0,ds(k)); gr.addColorStop(1,hlShade(ds(k),-0.45)); q.fillStyle=gr; q.fillRect(k*512,0,512,448) }); q.fillStyle="rgba(0,0,0,.5)"; q.fillRect(0,318,1024,130); q.textAlign="center"; q.textBaseline="middle"; if(g0)[g0.home,g0.away].forEach((t,k)=>{ const nm2=String(t).toUpperCase(), ab=typeof abbr==="function"?abbr(t):nm2.slice(0,3); q.fillStyle=hlLum(ds(k))>0.45?"#14161C":"#fff"; q.font="800 210px 'Barlow Condensed',Impact,sans-serif"; q.fillText(String(ab||"").toUpperCase(),k*512+256,165,440); q.fillStyle="#fff"; q.font="700 62px 'Barlow Condensed',Impact,sans-serif"; q.fillText(nm2,k*512+256,384,470) }); q.fillStyle="rgba(255,255,255,.35)"; q.fillRect(510,0,4,448); w.scr=m3Tex(sc,M3.world&&M3.world.scr,true);
    const sm=m3Mesh(), pane=(c,f,W2,H2)=>{ const r=[-f[1],f[0]], P=(e,y,b)=>[c[0]+r[0]*e*W2+f[0]*b,c[1]+y*H2,c[2]+r[1]*e*W2+f[1]*b]; m3Quad(sm,[P(-1,-1,0.05),P(1,-1,0.05),P(1,1,0.05),P(-1,1,0.05)],[f[0],0,f[1]],[[1,0],[0,0],[0,1],[1,1]],5); m3Quad(sm,[P(-1.05,-1.1,0),P(1.05,-1.1,0),P(1.05,1.1,0),P(-1.05,1.1,0)],[f[0],0,f[1]],[[0,0],[1,0],[1,1],[0,1]],1) };
    if(C.indoor){ const y=K==="hockey"?13:11; [[0,1],[0,-1],[1,0],[-1,0]].forEach(f=>pane([f[0]*3.4,y,f[1]*3.4],f,3.3,1.7)) } else if(C.fan)pane([0,45,-121],[0,1],15,6.6); else { [-1,1].forEach(s=>pane([s*(hx+31),42.5,0],[-s,0],13,5.7)) } w.big=m3Up(sm) }
  // the goals, hoops, posts
  M3.stc.a=[]; M3.cur=M3.stc; m3Props(K,C,w); g.bindBuffer(g.ARRAY_BUFFER,M3.stc.b); g.bufferData(g.ARRAY_BUFFER,new Float32Array(M3.stc.a),g.STATIC_DRAW); M3.stc.n=M3.stc.a.length/16;
  M3.st.clear(); M3.camS=null; M3.buf.length=0; M3.evs=[]; M3.own=null; return M3.world=w }
/* baseball's foul ground: the sport's drawing leaves it dark, a park has grass there and dirt round the plate */
function m3Foul(x,W,H){ const hx=W*0.5, hy=H*0.9, R=H*0.86, a0=-Math.PI/2-0.82, a1=-Math.PI/2+0.82; x.save(); x.beginPath(); x.rect(0,0,W,H); x.moveTo(hx,hy); x.arc(hx,hy,R*1.03,a0,a1); x.closePath(); x.clip("evenodd"); hlGrass(x,0,0,W,H,{bands:16,base:"#2C7A37",alt:"#33873F",seed:31});
  x.beginPath(); x.moveTo(hx,hy); x.arc(hx,hy,H*0.4,a0-0.09,a1+0.09); x.closePath(); x.fillStyle="#B98656"; x.fill(); x.restore(); x.beginPath(); x.arc(hx,hy,H*0.062,0,Math.PI*2); x.fillStyle="#B98656"; x.fill(); hlSpeckle(x,hx-H*0.06,hy-H*0.06,H*0.12,H*0.12,200,43,0.1);
  hlLines(x,Math.max(0.6,W/900),()=>{ const u=H/103.5; [a0,a1].forEach(a=>{ x.beginPath(); x.moveTo(hx,hy); x.lineTo(hx+Math.cos(a)*R,hy+Math.sin(a)*R); x.stroke() }); [-1,1].forEach(s=>x.strokeRect(hx+(s>0?0.35:-1.55)*W/167,hy-0.9*u,1.2*W/167,1.8*u)) }); x.save(); x.translate(hx,hy); x.fillStyle="#F4F1E8"; const b=0.3*H/103.5; x.beginPath(); x.moveTo(-b,-b); x.lineTo(b,-b); x.lineTo(b,0); x.lineTo(0,b); x.lineTo(-b,0); x.closePath(); x.fill(); x.restore() }
function m3Seg(a,ra,b,rb,c,gl,sd,wd){ const T=M3.cur, q=[a[0],a[1],a[2],ra,b[0],b[1],b[2],rb,c[0],c[1],c[2],gl||0,sd?sd[0]:0.3,sd?sd[1]:0.1,sd?sd[2]:0.9,wd||1]; if(T===M3.stc){ for(let i=0;i<16;i++)T.a.push(q[i]); return } if((T.n+1)*16>T.a.length)return; T.a.set(q,T.n*16); T.n++ }
function m3Props(K,C,w){
  const wh=[0.85,0.85,0.85], net=[0.5,0.52,0.55], bar=(a,b,r,c,g)=>m3Seg(a,r,b,r,c||wh,g==null?0.4:g);
  const goal=(gx,sd,hw,h,d,r,c,dn)=>{ bar([gx,0,-hw],[gx,h,-hw],r,c); bar([gx,0,hw],[gx,h,hw],r,c); bar([gx,h,-hw],[gx,h,hw],r,c); const bx=gx+sd*d, tx=gx+sd*d*0.45;
    [-hw,hw].forEach(z=>{ bar([gx,h,z],[tx,h,z],r*0.5,net); bar([tx,h,z],[bx,0,z],r*0.5,net) }); bar([bx,0,-hw],[bx,0,hw],r*0.5,net);
    const nz=Math.round(hw*2/dn), ny=Math.round(h/dn); for(let i=0;i<=nz;i++){ const z=-hw+2*hw*i/nz; bar([gx,h,z],[tx,h,z],0.0095,net,0); bar([tx,h,z],[bx,0,z],0.0095,net,0) } for(let j=1;j<ny;j++){ const u=j/ny, X=hlLerp(tx,bx,u), y=h*(1-u); for(let i=0;i<6;i++)bar([X,y,-hw+hw*i/3],[X,y,-hw+hw*(i+1)/3],0.0095,net,0); [-hw,hw].forEach(z=>bar([gx,y,z],[X,y,z],0.0095,net,0)) } };
  if(K==="soccer")[-1,1].forEach(s=>{ goal(s*C.len/2,s,C.wid*0.054,2.6,2.4,0.07,null,0.26); [-1,1].forEach(z=>{ bar([s*C.len/2,0,z*C.wid/2],[s*C.len/2,1.5,z*C.wid/2],0.03,[0.8,0.8,0.2]); m3Seg([s*C.len/2+0.05,1.4,z*C.wid/2],0.16,[s*C.len/2+0.45,1.32,z*C.wid/2],0.04,[0.8,0.45,0.02],0,[0,1,0],0.8) }) });
  if(K==="hockey"){ [-1,1].forEach(s=>goal(s*(0.91-0.5)*C.len,s,C.wid*0.036,1.25,1.0,0.045,[0.7,0.02,0.03],0.2)); const P=w.rink; for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1]; m3Seg([a[0],0.55,a[1]],0.55,[b[0],0.55,b[1]],0.55,[0.82,0.84,0.88],0.3,[0,0,0],1) } for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1]; bar([a[0],1.12,a[1]],[b[0],1.12,b[1]],0.07,[0.03,0.08,0.3]); bar([a[0],0.12,a[1]],[b[0],0.12,b[1]],0.13,[0.75,0.5,0.03]) } }
  if(K==="football")[-1,1].forEach(s=>{ const x=s*C.len/2, y=[0.8,0.55,0.03]; bar([x+s*1.6,0,0],[x+s*1.6,2.2,0],0.13,y); bar([x+s*1.6,2.2,0],[x,3.05,0],0.12,y); bar([x,3.05,-2.82],[x,3.05,2.82],0.09,y); [-1,1].forEach(z=>bar([x,3.05,z*2.82],[x,11,z*2.82],0.07,y)); [-1,1].forEach(z=>[0,9.14].forEach(d=>m3Seg([x-s*d,0.05,z*C.wid/2],0.09,[x-s*d,0.4,z*C.wid/2],0.07,[0.9,0.2,0.02],0))) });
  if(K==="basketball")[-1,1].forEach(s=>{ const rx=s*(0.945-0.5)*C.len, bx=rx+s*0.42, or=[0.85,0.16,0.03]; for(let i=0;i<14;i++){ const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2, r=0.25; bar([rx+Math.cos(a)*r,3.05,Math.sin(a)*r],[rx+Math.cos(b)*r,3.05,Math.sin(b)*r],0.02,or); bar([rx+Math.cos(a)*r,3.05,Math.sin(a)*r],[rx+Math.cos(b)*r*0.6,2.6,Math.sin(b)*r*0.6],0.0095,wh); bar([rx+Math.cos(b)*r,3.05,Math.sin(b)*r],[rx+Math.cos(a)*r*0.6,2.6,Math.sin(a)*r*0.6],0.0095,wh) }
      const B=0.91; [[2.9],[3.95]].forEach(([y])=>bar([bx,y,-B],[bx,y,B],0.03)); [-B,B].forEach(z=>bar([bx,2.9,z],[bx,3.95,z],0.03)); bar([bx,3.05,-0.3],[bx,3.05,0.3],0.018,or); bar([bx,3.5,-0.3],[bx,3.5,0.3],0.018,or); [-0.3,0.3].forEach(z=>bar([bx,3.05,z],[bx,3.5,z],0.018,or));
      bar([bx+s*0.05,3.2,0],[bx+s*1.5,3.0,0],0.07,[0.06,0.07,0.1]); bar([bx+s*1.5,3.0,0],[bx+s*2.2,0.4,0],0.12,[0.06,0.07,0.1]); m3Seg([bx+s*2.2,0.4,-0.35],0.4,[bx+s*2.2,0.4,0.35],0.4,[0.05,0.06,0.1],0.2) });
  { const Z=-C.wid/2, seat=[0.05,0.06,0.09]; if(K==="soccer")[-1,1].forEach(s=>{ const a=s*7.4, b=s*15.4; m3Seg([a,0.42,Z-2.72],0.05,[b,0.42,Z-2.72],0.05,seat,0.2,[0,0,1],4); m3Seg([a,1.05,Z-3.15],0.62,[b,1.05,Z-3.15],0.62,[0.09,0.11,0.16],0.5,[0,1,0],0.06); m3Seg([a,1.98,Z-2.65],0.6,[b,1.98,Z-2.65],0.6,[0.12,0.15,0.22],0.6,[0,0,1],0.05) }); if(K==="basketball")[-1,1].forEach(s=>m3Seg([s*5.1,0.42,Z-0.88],0.05,[s*11.4,0.42,Z-0.88],0.05,seat,0.3,[0,0,1],4)); if(K==="hockey")[-1,1].forEach(s=>m3Seg([s*1.6,0.72,Z-1.1],0.05,[s*9.6,0.72,Z-1.1],0.05,seat,0.3,[0,0,1],4)); if(K==="football")[-1,1].forEach(s=>{ m3Seg([-19,0.45,s*(C.wid/2+4.0)],0.05,[19,0.45,s*(C.wid/2+4.0)],0.05,[0.5,0.5,0.52],0.4,[0,0,1],4); m3Seg([-3,0.45,s*(C.wid/2+3.5)],0.45,[-2.99,0.95,s*(C.wid/2+3.5)],0.4,[0.75,0.25,0.02],0.3) }) }
  if(K==="baseball"){ [-1,1].forEach(s=>{ const a=-Math.PI/2+s*0.82, x=Math.cos(a)*89, z=Math.sin(a)*89; bar([x,0,z],[x,14,z],0.16,[0.85,0.6,0.03]) }); }
}

/* ---- the men ----
   The sports give spots, not actions. The scene is drawn M3_LAG behind the drawing it's fed, so what the ball does next is
   already known: whose it is, when it leaves him and how fast. From that comes the action (a kick, a shot, a throw, a
   catch), wound up before it and followed through after. A sport can say more with m3Pose (how the man just drawn holds
   himself) and m3Ev (something that happens to him once). */
const M3_LAG=0.3, m3ck=(v,a,b)=>v<a?a:v>b?b:v;
const M3_SKIN=[];
function m3Skin(h){ if(!M3_SKIN[0])["#EFC4A0","#D9A57C","#B47C52","#8C5A38","#603C26","#452B1C"].forEach((c,i)=>{ M3_SKIN[i]=m3Col(c) }); return M3_SKIN[h%6] }
const M3_KIT=new Map();
function m3Kit(k){ let c=M3_KIT.get(k.fill); if(c)return c; const L=hlLum(k.fill); c={shirt:m3Col(k.fill),trim:m3Col(k.trim),num:m3Col(k.num),short:m3Col(L>0.45?hlShade(k.fill,-0.75):"#F1EFE8"),dark:m3Col(L>0.45?"#20242E":hlShade(k.fill,-0.65)),pant:m3Col(L>0.6?hlShade(k.fill,-0.12):"#DEDCD4"),lid:m3Col(k.fill)}; M3_KIT.set(k.fill,c); return c }
function m3Pose(k,u){ if(M3.rec&&M3.men.length){ const q=M3.men[M3.men.length-1]; q.pose=k; q.pu=u||0 } }
function m3Ev(kind,key){ if(M3.rec&&M3.men.length){ const q=M3.men[M3.men.length-1]; (q.ev=q.ev||[]).push([kind,key]) } }
function m3Own(){ if(M3.rec&&M3.men.length)M3.men[M3.men.length-1].own=1 }   // the ball is in the hands of the man just drawn (with m3Hint({kn:1}): the sport says whose it is every frame)
function m3Hint(o){ if(M3.rec)Object.assign(M3.hint,o) }
function m3Keys(t,K){ if(t<=K[0][0])return K[0].slice(1); for(let i=1;i<K.length;i++)if(t<=K[i][0]){ const a=K[i-1],b=K[i],u=hlEase((t-a[0])/(b[0]-a[0])); return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u) } return K[K.length-1].slice(1) }
const m3Bump=(t,a,b,c,d)=>t<=a||t>=d?0:t<b?hlEase((t-a)/(b-a)):t<=c?1:hlEase((d-t)/(d-c));
/* two bones from a to b, bent toward the pole: [the joint, the end it can reach] */
function m3IK(a,b,l1,l2,pole){ let d=m3Sub(b,a), L=Math.hypot(d[0],d[1],d[2])||1e-4, n=m3Mul(d,1/L); const D=m3ck(L,Math.abs(l1-l2)+0.02,l1+l2-0.004), e=m3Add(a,m3Mul(n,D)), x=(l1*l1-l2*l2+D*D)/(2*D), h=Math.sqrt(Math.max(0,l1*l1-x*x)), pp=m3Sub(pole,m3Mul(n,m3Dot(pole,n))), pn=m3Norm(pp); return [m3Add(m3Add(a,m3Mul(n,x)),m3Mul(pn,h)),e] }

/* ---- the stream: each frame the sport draws, and what the ball did in it ---- */
const M3_OWN={soccer:1.5,hockey:1.9,basketball:1.25,football:1.2,baseball:1.9}, M3_REL={soccer:5,hockey:6,basketball:3.5,football:5,baseball:7};
/* football's line at real splits: the flat view spaces the five 2.4 m apart so that its dots can be told from each other. Men and ball alike */
const m3Split=z=>{ const a=Math.abs(z), u=m3ck((a-3)/11,0,1); return z*(0.56+0.44*u*u*(3-2*u)) };
function m3Take(w,key,now){
  const T=now/1000, n={}, F={T,key,men:[],by:{},ball:null,hud:M3.hud,cheer:M3.hud.cheer?M3.hud.cheer:null,hint:M3.hint}, C=w.C, K=w.K, sq=K==="football"&&M3.hint&&M3.hint.los!=null;
  const fills={}; M3.men.forEach(q=>{ fills[q.kit.fill]=(fills[q.kit.fill]||0)+1 });
  M3.men.forEach((q,i)=>{ const f=q.kit.fill, base=f+"|"+(q.o&&q.o.num!=null?q.o.num:"i"), k=n[base]=(n[base]||0)+1, p=w.at(q.px,q.py); if(sq)p[2]=m3Split(p[2]); if(k>1&&q.o&&q.o.num!=null)M3.dup=(M3.dup||0)+1;
    const m={id:base+(k>1?"#"+k:""),x:p[0],z:p[2],kit:q.kit,o:q.o||{},pose:q.pose,pu:q.pu,own:q.own,solo:fills[f]===1}; F.men.push(m); F.by[m.id]=m; if(q.ev)q.ev.forEach(([kind,kk])=>{ if(!M3.once.has(kk)){ M3.once.add(kk); M3.evs.push({id:m.id,kind,t:T}) } }) });
  // two men are never in the same place: the spots come from shapes that cross, so men too near are eased apart (the man at the ball holds his ground)
  if(K!=="football"&&K!=="baseball"){ const R=K==="basketball"?0.84:K==="hockey"?1.05:0.8, A=F.men, bp=M3.ball?w.at(M3.ball.px,M3.ball.py):null; let bi=-1, bd=1.6; if(bp)A.forEach((m,i)=>{ const d=Math.hypot(m.x-bp[0],m.z-bp[2]); if(d<bd){ bd=d; bi=i } });
    for(let it=0;it<2;it++)for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){ const p=A[i],q=A[j]; let dx=q.x-p.x, dz=q.z-p.z; const d=Math.hypot(dx,dz); if(d>=R)continue; const h=(strHash(p.id+q.id)>>>0)%628/100, k=Math.max(0,1-d/0.3); dx=(d>1e-4?dx/d:0)*(1-k)+Math.cos(h)*k; dz=(d>1e-4?dz/d:0)*(1-k)+Math.sin(h)*k; const n=Math.hypot(dx,dz)||1, g=(R-d)*0.5, wi=i===bi?0:j===bi?2:1, wj=2-wi; p.x-=dx/n*g*wi; p.z-=dz/n*g*wi; q.x+=dx/n*g*wj; q.z+=dz/n*g*wj } }
  if(M3.ball){ const p=w.at(M3.ball.px,M3.ball.py); if(sq)p[2]=m3Split(p[2]); F.ball={x:p[0],z:p[2],y:M3.ball.lift*w.mx,o:M3.ball.o}; const hr=K==="baseball"&&F.hint.hr; if(hr){ const u=m3ck(hr[0],0,1), l=Math.hypot(p[0],p[2])||1, Rl=m3ck((hr[1]||395)*0.27,97,113), h=2.2+(Rl-92)*0.52; if(l>1&&u>0){ F.ball.x=p[0]/l*Rl*u; F.ball.z=p[2]/l*Rl*u; F.ball.y=1+(h-1)*u+4*u*(1-u)*(20+(Rl-97)*0.7) } } }
  const S0=M3.buf, L=S0[S0.length-1]; if(L&&(T-L.T>0.3||T<L.T)){ S0.length=0; M3.own=null } if(L&&L.T===T)S0.pop(); S0.push(F); while(S0.length>90||(S0.length>2&&T-S0[0].T>1))S0.shift();
  // whose ball it is, and the moment it stops being his
  const P=S0[S0.length-2]; let own=null; if(F.ball&&!F.hint.kn){ let bd=1e9, bm=null; F.men.forEach(m=>{ const d=Math.hypot(m.x-F.ball.x,m.z-F.ball.z); if(d<bd){ bd=d; bm=m } }); const top=K==="basketball"?1.2:2.3;
    if(bm&&bd<M3_OWN[K]&&F.ball.y<top)own=bm.id;
    if(P&&P.ball){ const dt=Math.max(0.004,T-P.T), vx=(F.ball.x-P.ball.x)/dt, vz=(F.ball.z-P.ball.z)/dt, v=Math.hypot(vx,vz); M3.bv=M3.bv==null?v:M3.bv*0.5+v*0.5; const O=M3.own;
      if(O&&F.by[O.id]&&dt<0.2){ const m=F.by[O.id], pm=P.by[O.id]||m, mv=Math.hypot(m.x-pm.x,m.z-pm.z)/dt, d=Math.hypot(m.x-F.ball.x,m.z-F.ball.z), rs=Math.hypot(vx-(m.x-pm.x)/dt,vz-(m.z-pm.z)/dt);
        if(rs>M3_REL[K]&&d>O.d+0.05&&v<120&&!O.rel){ O.rel=1; M3.evs.push({id:O.id,kind:"rel",t:O.t1||T,dir:Math.atan2(vz,vx),v,mv,y:F.ball.y}); M3.lastRel={id:O.id,t:T,x:P.ball.x,z:P.ball.z,fill:m.kit.fill} } else if(rs<=M3_REL[K]*0.6)O.rel=0;
        if(!O.rel){ O.d=d; O.t1=T } }
      const fast=M3.bv>M3_REL[K]*1.6; if(own&&(!O||O.id!==own)&&!(O&&O.rel&&fast&&M3.lastRel&&T-M3.lastRel.t<0.12)){ M3.own={id:own,d:9,t:T,t1:T}; if(!O||O.id!==own)M3.evs.push({id:own,kind:"get",t:T,y:F.ball.y,v:M3.bv}); M3.own.d=Math.hypot(F.by[own].x-F.ball.x,F.by[own].z-F.ball.z) } else if(!own&&O&&(O.rel||!F.by[O.id]))M3.own=null }
    else if(own)M3.own={id:own,d:0,t:T,t1:T} }
  if(F.hint.kn){ const h=F.men.find(m=>m.own), O=M3.kn, id=h?h.id:null; F.kn=1;
    if(O&&O.id&&O.id!==id&&P&&T-P.T<0.2&&P.key===F.key){ let m=F.by[O.id]; if(m&&m.o.label==="H")m=F.men.find(q=>q.o.label==="K")||m; if(m&&(!h||h.kit.fill===m.kit.fill)){ M3.evs.push({id:m.id,kind:"rel",t:P.T,v:18,mv:0,y:0,kn:1,x:F.ball?F.ball.x:0,z:F.ball?F.ball.z:0}); M3.lastRel={id:m.id,t:P.T,x:P.ball?P.ball.x:m.x,z:P.ball?P.ball.z:m.z,fill:m.kit.fill} } }
    if(id&&(!O||O.id!==id)&&(!O||O.t0<T))M3.evs.push({id,kind:"get",t:T,y:F.ball?F.ball.y+1.2:1,v:10}); M3.kn={id,t0:O&&O.id===id?O.t0:T}; F.own=id;
    M3.evs.forEach(e=>{ if(e.kind==="rel"&&e.kn&&e.dir==null&&F.ball&&T-e.t>0.05){ const dx=F.ball.x-e.x, dz=F.ball.z-e.z; if(Math.hypot(dx,dz)>0.2){ e.dir=Math.atan2(dz,dx); e.v=Math.max(8,Math.hypot(dx,dz)/(T-e.t)) } } if(e.kind==="rel"&&F.hint.shot&&T-e.t<0.16)e.shot=true }) }
  else { M3.kn=null; F.own=M3.own&&!M3.own.rel?M3.own.id:null } if(M3.evs.length>60||M3.evs[0]&&T-M3.evs[0].t>5)M3.evs=M3.evs.filter(e=>T-e.t<5&&e.t<=T+1); if(M3.once.size>4000)M3.once.clear(); return F }
/* the scene at a time inside the stream */
function m3At(T){ const S0=M3.buf; let i=S0.length-1; while(i>0&&S0[i].T>T)i--; const A=S0[i], B=S0[Math.min(S0.length-1,i+1)], u=B===A||B.T-A.T<1e-4?0:m3ck((T-A.T)/(B.T-A.T),0,1); return [A,B,u] }
function m3Pos(id,T){ const e=M3.xp&&M3.xp[id]; if(e)return [e[0]+e[2]*(T-M3.xT),e[1]+e[3]*(T-M3.xT)]; const [A,B,u]=m3At(T), a=A.by[id], b=B.by[id]; if(!a&&!b)return null; if(!a||!b||Math.hypot(a.x-b.x,a.z-b.z)>3){ const q=u<0.5?(a||b):(b||a); return [q.x,q.z] } return [hlLerp(a.x,b.x,u),hlLerp(a.z,b.z,u)] }
function m3Ball(T){ const [A,B,u]=m3At(T), a=A.ball, b=B.ball; if(!a||!b)return a||b?Object.assign({},a||b):null; if(Math.hypot(a.x-b.x,a.z-b.z)>9)return Object.assign({},u<0.5?a:b); return {x:hlLerp(a.x,b.x,u),z:hlLerp(a.z,b.z,u),y:hlLerp(a.y,b.y,u),o:a.o} }

/* his own attributes, 0 to 1 on the league's scale: how he moves, never what happens (the engine has decided that) */
function m3Attr(p){ let o=null; try{ o=p&&typeof attrOf==="function"?attrOf(p):null }catch(e){} const A=typeof ATTR_SHOW!=="undefined"&&ATTR_SHOW[LEAGUE.id]||{m:55,s:12}; return (k,d)=>o&&o[k]!=null?m3ck(0.5+(o[k]-A.m)/(A.s*3.2),0,1):d==null?0.5:d }
/* the nearest man of the other side */
function m3Near(q,p){ let bd=2.2, o=null; (M3.show&&M3.show.men||[]).forEach(f=>{ if(f.kit.fill===q.kit.fill)return; const z=f.w||[f.x,f.z], d=Math.hypot(z[0]-p[0],z[1]-p[1]); if(d<bd){ bd=d; o=[z[0],0,z[1]] } }); return o }
/* the way a tackle goes: from the tackler through the man he hits, with some of that man's own run in it */
function m3Hit(e,id,T,own){ if(e.ta!=null)return e.ta; const other=e.kind==="fall"?"tackle":"fall", me=m3Pos(id,T); let bd=2.6, bp=null; if(me)M3.evs.forEach(f=>{ if(f.kind!==other||f.id===id||Math.abs(f.t-e.t)>0.5)return; const q=m3Pos(f.id,T); if(!q)return; const d=Math.hypot(q[0]-me[0],q[1]-me[1]); if(d<bd){ bd=d; bp={q,id:f.id} } });
  if(!bp)return e.ta=own; const tk=e.kind==="fall"?bp.q:me, cr=e.kind==="fall"?me:bp.q, c=M3.st.get(e.kind==="fall"?id:bp.id), l=Math.max(0.05,Math.hypot(cr[0]-tk[0],cr[1]-tk[1])); return e.ta=Math.atan2((cr[1]-tk[1])/l+(c?c.vz*0.1:0),(cr[0]-tk[0])/l+(c?c.vx*0.1:0)) }
/* one man, posed and drawn. B: the ball in the scene (null when he can't see it) */
function m3Man(q,w,T,dt,B,own){
  const xt=q.ext, C=xt==="off"?m3Cx(w,q):w.C, K=xt==="off"?"baseball":w.K, id=q.id, p=m3Pos(id,T); if(!p)return; if(q.pose==="bat"){ p[0]=-1.05*C.men; p[1]=0.05 } else if(q.pose==="mitt"){ p[0]=0.1; p[1]=2.1 } const still=q.pose==="bat"||q.pose==="mitt", p0=still?p:m3Pos(id,T-0.07)||p, p1=still?p:m3Pos(id,T+0.07)||p; let s=M3.st.get(id);
  if(!s||Math.hypot(p[0]-s.x,p[1]-s.z)>6||M3.fr-s.fr>30){ s={vx:0,vz:0,ang:null,ph:(strHash(id)%100)/100,h:strHash(id)>>>0}; M3.st.set(id,s) } s.x=p[0]; s.z=p[1]; s.fr=M3.fr;
  let rvx=(p1[0]-p0[0])/0.14, rvz=(p1[1]-p0[1])/0.14; if(Math.hypot(rvx,rvz)>16){ rvx=0; rvz=0 } const kv=Math.min(1,dt*14); s.vx+=(rvx-s.vx)*kv; s.vz+=(rvz-s.vz)*kv;
  if(!s.lk){ const who=m3Who(w,q); s.lk=m3Look(who?who.n:"man "+id,who?who.age:q.age||null,who?who.pos:""); s.at=m3Attr(who&&who.p) } const lk=s.lk, bw=lk.wide, k=C.h/1.85*C.men*lk.tall*(q.solo&&K==="hockey"?1.05:1), sp=Math.hypot(s.vx,s.vz)/k, mine=own===id, o=q.o, sk=!!C.skate, pad=C.pads||0;
  // what he's doing
  const A={tw:0,cr:0,lean:null,jump:0,tilt:0,ta:0,L:null,R:null,wL:0,wR:0,foot:null,wF:0,wide:0,face:null,st:0,stU:0,bat:null}, arm=(side,t,wt)=>{ if(wt>A["w"+side]){ A[side]=t; A["w"+side]=wt } }, loc=v=>{ const f=v[0]-p[0], z=v[2]-p[1]; return [(f*Math.cos(s.ang)+z*Math.sin(s.ang))/k,(-f*Math.sin(s.ang)+z*Math.cos(s.ang))/k,v[1]/k] };
  const foe=!xt&&M3.lastRel&&own&&!mine&&q.kit.fill!==(own.split("|")[0]), keeper=q.solo&&(K==="soccer"||K==="hockey"), slow=1-m3ck((sp-1.5)/3,0,1);
  if(q.pose==="line"){ A.cr=0.8; A.lean=1.05; arm("R",[0.62,0.1,0.1],1); arm("L",[0.35,-0.2,0.55],1); A.wide=0.12; A.face=q.pu }
  else if(q.pose==="ready"){ A.cr=0.32*slow; A.lean=0.35; arm("R",[0.34,0.18,0.78],slow); arm("L",[0.34,-0.18,0.78],slow); A.wide=0.08; A.face=q.pu }
  else if(q.pose==="under"){ A.cr=0.2; A.lean=0.25; arm("R",[0.42,0.08,1.0],1); arm("L",[0.42,-0.08,1.0],1); A.face=q.pu }
  else if(q.pose==="block"){ if(sp<4){ A.cr=0.34; A.lean=0.42; A.wide=0.1; const j=0.05*Math.sin(T*9+s.h%7); arm("L",[0.5+j,-0.17,1.28],1); arm("R",[0.5-j,0.17,1.28],1); A.face=q.pu } }
  else if(q.pose==="kneel"){ A.cr=1.05; A.lean=0.35; A.foot=[-0.5,0.1,0]; A.footSide=1; A.wF=1; arm("L",[0.5,-0.05,0.3],1); arm("R",[0.45,0.12,0.5],1); A.face=q.pu }
  else if(q.pose==="mitt"){ A.cr=1.12; A.lean=0.25; A.wide=0.22; arm("L",[0.5,-0.1,0.72],1); arm("R",[0.12,0.3,0.55],1); A.face=-Math.PI/2 }
  else if(q.pose==="bat"){ if(q.pu>=1){ if(!s.bt||T<s.bt||T-s.bt>3)s.bt=T } else s.bt=0; const u=q.pu>1?q.pu:q.pu===1?1+Math.min(0.6,(T-s.bt)*3.2):q.pu, h0=((s.h>>>3)%7)/6, op=((s.h>>>7)%7-3)*0.07, K1=(a,b,c,d,e)=>m3Keys(u,[[0].concat(a),[0.5].concat(b),[0.78].concat(c),[1].concat(d),[1.28].concat(e[0]),[1.6].concat(e[1])]);
    A.face=op*1.4; A.bat=K1([2.1,0.75+0.5*h0],[2.45,0.8],[1.35,0.12],[-0.08,-0.1],[[-1.9,0.12],[-3.3,0.55]]); A.tw=K1([0.1],[0.42],[-0.25],[-0.95],[[-1.35],[-1.55]])[0]; A.hy=K1([-1.12],[-1.15],[-1.0],[-0.62],[[-0.8],[-1.15]])[0]; A.roll=K1([0.02],[0.1],[0.1],[0.12],[[0.1],[0.04]])[0]; A.cr=0.14+0.16*h0+0.08*m3Bump(u,0.5,0.8,1.2,1.6); A.lean=0.2; A.wide=0.12+0.08*h0;
    const lk1=((s.h>>>10)%5)*0.075+0.05, sd=m3Keys(u,[[0,0.2],[0.45,0.24],[0.7,0.42],[1.6,0.42]])[0]; A.foot=[0.02,-sd,lk1*m3Bump(u,0.1,0.36,0.46,0.68)]; A.footSide=-1; A.wF=1;
    const h=K1([0.14,0.25,1.34+0.1*h0],[0.06,0.33,1.38],[0.32,0.2,1.16],[0.5,-0.04,1.0],[[0.34,-0.34,1.2],[0.06,-0.3,1.46]]); arm("R",h,1); arm("L",[h[0]+0.03,h[1]-0.07,h[2]-0.03],1) }
  else if(q.pose==="pitch"){ const u=q.pu; A.face=Math.PI/2; const f=m3Keys(u,[[0,0,-0.1,0],[0.45,0.32,-0.08,0.85],[0.85,0.62,-0.12,0.02],[1.2,0.42,-0.12,0]]); A.foot=[f[0],f[1],f[2]*(0.6+((s.h>>>8)%8)*0.1)]; A.footSide=-1; A.wF=u>0?1:0; A.shift=m3Keys(u,[[0,0],[0.45,0.02],[0.85,0.55],[1.2,0.75]])[0]; const h=m3Keys(u,[[0,0.25,0.08,1.2],[0.45,0.2,0.05,1.45],[0.8,-0.42,0.3,1.55],[1,0.5,0.25,1.85],[1.2,0.55,-0.15,0.7]]); { const sl=[0,0,0.3,0.3,0.55,1][(s.h>>>5)%6]*m3Bump(u,0.45,0.8,1,1.2); h[1]+=0.42*sl; h[2]-=0.62*sl; A.roll=0.34*sl } arm("R",h,1); arm("L",m3Keys(u,[[0,0.25,-0.06,1.2],[0.45,0.2,-0.05,1.45],[0.8,0.6,-0.2,1.35],[1.2,0.1,-0.35,1.0]]),1); A.lean=m3Keys(u,[[0,0.02],[0.45,-0.12],[1,0.55],[1.2,0.75]])[0]; A.spin=m3Keys(u,[[0,0.15],[0.45,1.0],[0.78,0.3],[1,0],[1.2,-0.1]])[0]; A.tw=m3Keys(u,[[0,0],[0.45,0.2],[0.8,0.72],[1,-0.4],[1.2,-0.75]])[0]; A.hy=-A.spin*0.9; A.cr=m3Keys(u,[[0,0],[0.8,0.3],[1.2,0.35]])[0] }
  if(xt)m3ExtPose(q,A,arm,s,T,slow);
  if(keeper&&!q.pose){ if(K==="hockey"){ A.cr=0.5; A.lean=0.45; A.wide=0.2; arm("L",[0.38,-0.42,0.85],1); arm("R",[0.36,0.36,0.75],1) } else { A.cr=0.22*slow; A.lean=0.2; arm("L",[0.32,-0.34,1.0],slow); arm("R",[0.32,0.34,1.0],slow); A.wide=0.08 } }
  if(keeper&&K==="hockey"&&B&&M3.pbv>9){ const b=loc(B), near=m3ck((9-Math.hypot(b[0],b[1]))/4,0,1)*(b[0]>-0.5?1:0)*(0.55+0.45*s.at("rfx",0.5)); if(near>0){ if(b[2]<0.55){ A.cr=0.5+0.42*near; A.wide=0.2+0.34*near; A.lean=0.3; arm("L",[0.42,-0.36,0.5],near); arm("R",[0.42,0.34,0.45],near) } else { arm(b[1]<0?"L":"R",[0.42,m3ck(b[1],-0.75,0.75),m3ck(b[2]/1,0.5,1.8)],near); A.roll=m3ck(b[1],-1,1)*0.22*near } } }
  if(K==="hockey"&&foe&&!keeper&&B){ const b=loc(B), d=Math.hypot(b[0],b[1]), a=m3ck((1.9-d)/1.1,0,1)*(0.4+0.6*s.at("chk",0.5)); if(a>0.05&&sp>2){ A.lean=0.46+0.4*a; A.cr=Math.max(A.cr,0.2+0.3*a); arm("L",[0.36,-0.2,1.0],a) } }
  if(K==="basketball"&&foe){ A.cr=0.34; A.lean=0.18; A.wide=0.16*slow; arm("L",[0.22,-0.58,1.12],0.9*slow+0.1); arm("R",[0.3,0.5,1.35],0.9*slow+0.1) }
  if(K==="football"&&!q.pose&&!mine&&q.nd<1.7*k&&sp<4){ A.cr=0.3; A.lean=0.38; A.wide=0.08; arm("L",[0.52,-0.16,1.3],0.95); arm("R",[0.52,0.16,1.3],0.95) }
  const dive=o.dive?o.dive.k:0; if(dive>0){ A.tilt=dive*1.42; A.ta=o.dive.ang; A.jump+=Math.sin(dive*Math.PI*0.8)*0.45; arm("L",[0.12,-0.12,2.1],1); arm("R",[0.12,0.12,2.1],1) }
  M3.evs.forEach(e=>{ if(e.id!==id)return; const t=T-e.t; if((e.kind==="swat"||e.kind==="contest"||(e.kind==="rel"&&K!=="hockey"&&!q.pose))&&t>-0.25&&t<0.4){ const c=1-m3Bump(t,-0.22,-0.1,0.2,0.4); A.wL*=c; A.wR*=c }
    if(e.kind==="rel"&&t>-0.3&&t<0.6){ const pw=m3ck(e.v/24,0.25,1); if(t<0.05&&e.dir!=null)A.face=e.dir;
      if(K==="soccer"){ if(e.y>1.3){ A.jump+=Math.max(0,0.42-(t*t)*9); arm("L",[0.05,-0.6,1.3],m3Bump(t,-0.25,-0.1,0.1,0.35)); arm("R",[0.05,0.6,1.3],m3Bump(t,-0.25,-0.1,0.1,0.35)); A.lean=0.3*m3Bump(t,-0.1,0.02,0.1,0.3) }
        else { const f=m3Keys(t,[[-0.2,-0.1,0.12,0],[-0.09,-0.55*(0.5+pw/2),0.12,0.42*pw+0.1],[0,0.28,0.06,0.1],[0.13,0.4+0.42*pw,-0.05,0.15+0.7*pw],[0.42,0.05,0.12,0]]); A.foot=f; A.footSide=1; A.wF=m3Bump(t,-0.2,-0.12,0.25,0.42); const a=m3Bump(t,-0.2,-0.08,0.12,0.4)*(0.4+0.6*pw); arm("L",[0.2,-0.62,1.35],a); arm("R",[-0.35,0.45,1.15],a); A.lean=-0.12*pw*a; A.tw=m3Keys(t,[[-0.22,0],[-0.09,0.5*pw],[0.12,-0.4*pw],[0.45,0]])[0] } }
      else if(K==="football"&&(o.label==="K"||o.label==="P")){ const f=m3Keys(t,[[-0.25,-0.3,0.1,0.1],[-0.1,-0.6,0.1,0.5],[0,0.35,0.05,0.12],[0.15,0.75,0,1.25],[0.5,0.1,0.1,0]]); A.foot=f; A.footSide=1; A.wF=m3Bump(t,-0.25,-0.15,0.3,0.5); A.face=e.dir!=null?e.dir:A.face; arm("L",[0.2,-0.65,1.4],m3Bump(t,-0.2,-0.05,0.2,0.45)); A.lean=-0.2*m3Bump(t,-0.1,0.05,0.2,0.4) }
      else if(K==="football"||K==="baseball"){ if(q.pose!=="pitch"){ const a=m3Bump(t,-0.24,-0.14,0.18,0.45); arm("R",m3Keys(t,[[-0.24,0.1,0.25,1.3],[-0.1,-0.32,0.34,1.75],[0,0.42,0.22,1.88],[0.16,0.55,-0.12,1.0],[0.45,0.2,0.1,1.0]]),a); arm("L",m3Keys(t,[[-0.2,0.4,-0.2,1.4],[0.1,0.05,-0.35,1.05]]),a*0.9); A.lean=m3Keys(t,[[-0.2,-0.12],[0.12,0.3],[0.4,0.08]])[0]; A.tw=m3Keys(t,[[-0.28,0.1],[-0.12,0.68],[0.04,-0.25],[0.18,-0.5],[0.5,0]])[0] } }
      else if(K==="basketball"){ const shot=e.shot; if(shot){ const vr=s.at("vrt",0.5), D=e.dunk&&(e.dk==null?(e.dk=vr*0.45+s.at("fin",0.5)*0.35+(lk.tall-0.97)*3.2+((strHash(id+"|"+Math.round(e.t*9))>>>0)%10)/50>0.52):e.dk), Y=e.dunk&&!D, J=D?0.72+0.42*vr:Y?0.38+0.3*vr:0.26+0.36*vr, two=D&&s.at("str",0.5)+((s.h>>>6)%10)/22>0.8, a=m3Bump(t,-0.28,-0.2,0.3,0.55); A.cr=Math.max(0,0.42*m3Bump(t,-0.3,-0.2,-0.17,-0.05)); A.jump=Math.max(A.jump,t>-0.14&&t<0.36?J*Math.max(0,1-Math.pow((t-0.11)/0.25,2)):0);
          if(Y){ arm("R",m3Keys(t,[[-0.28,0.3,0.12,1.15],[-0.1,0.34,0.12,1.7],[0,0.46,0.08,2.14],[0.2,0.42,0.06,1.95]]),a); arm("L",[0.3,-0.4,1.3],a*0.8); A.foot=[0.28,0.1,0.52]; A.footSide=1; A.wF=m3Bump(t,-0.16,-0.04,0.16,0.34); A.lean=0.12 }
          else { arm("R",m3Keys(t,[[-0.28,0.26,0.14,1.2],[-0.1,D?-0.05:0.2,0.1,D?2.05:1.75],[0,D?0.55:0.28,0.06,2.12],[0.2,D?0.62:0.42,0.04,D?1.7:2.02]]),a); arm("L",two?m3Keys(t,[[-0.28,0.26,-0.1,1.2],[-0.1,-0.05,-0.1,2.05],[0,0.55,-0.08,2.1],[0.2,0.62,-0.06,1.7]]):m3Keys(t,[[-0.28,0.26,-0.1,1.2],[-0.1,0.2,-0.08,1.75],[0,0.2,-0.12,D?1.5:1.95],[0.2,0.1,-0.25,1.6]]),a); if(D){ A.foot=[-0.3,0.12,0.36]; A.footSide=1; A.wF=m3Bump(t,-0.12,0,0.16,0.34) } } }
        else { const a=m3Bump(t,-0.2,-0.1,0.1,0.35), f=m3Keys(t,[[-0.2,0.2],[0,0.62],[0.2,0.5]])[0]; arm("L",[f,-0.12,1.28],a); arm("R",[f,0.12,1.28],a) } }
      else if(K==="hockey"){ const h=m3Keys(t,[[-0.2,0,0],[-0.1,1.5*pw,0.55*pw],[0,0,0],[0.14,-1.1,0.5*pw],[0.4,0,0]]); A.st=h[0]; A.stU=h[1]; A.lean=0.6; A.tw=m3Keys(t,[[-0.24,0],[-0.1,0.6*pw],[0.02,-0.1],[0.14,-0.55*pw],[0.45,0]])[0]*((o.hand||1)<0?-1:1) } }
    else if(e.kind==="get"&&t>-0.2&&t<0.22&&B&&(K==="basketball"||K==="football"||K==="baseball"||(K==="soccer"&&keeper))&&!q.pose){ const a=m3Bump(t,-0.2,-0.08,0.06,0.22), b=loc(B); arm("L",[b[0],b[1]-0.1,b[2]],a); arm("R",[b[0],b[1]+0.1,b[2]],a); if(e.y>1.6)A.jump+=0.35*m3Bump(t,-0.2,-0.02,0.02,0.2) }
    else if(e.kind==="fall"&&t>0&&t<2.2){ A.tilt=m3Bump(t,0,0.38,1.35,2.2)*1.45; A.ta=m3Hit(e,id,T,s.ang+((s.h>>>5)%3-1)*0.5); A.cr=Math.max(A.cr,0.5*m3Bump(t,0,0.2,1.3,2.2)); arm("L",[0.5,-0.25,1.2],0.8*m3Bump(t,0,0.2,1.3,2)); }
    else if(e.kind==="beat"&&t>-0.25&&t<0.6){ const mv=e.mv||(e.mv=(()=>{ const q0=s.at, h=(strHash(id+"|"+Math.round(e.t*7))>>>0), W={juke:Math.max(q0("jkm",0.4),q0("elu",0.4)),spin:q0("spn",0.35)+0.02,stiff:q0("stf",0.35)+0.04,truck:Math.max(q0("brk",0.3),q0("str",0.3)-0.05)}; const fo=m3Near(q,p); if(!fo||loc(fo)[1]>0.12)W.stiff=-1; return Object.keys(W).map((k,i)=>[W[k]+((h>>>(i*4))%16)/55,k]).sort((a,b)=>b[0]-a[0])[0][1] })()), a=m3Bump(t,-0.22,-0.04,0.14,0.45), sd=(e.t*10|0)%2?1:-1; A.act=1;
      if(mv==="juke"){ A.roll=sd*0.5*Math.sin(Math.PI*m3ck((t+0.2)/0.6,0,1)*2); A.cr=Math.max(A.cr,0.34*a); A.wide=0.24*a; A.tw=-sd*0.35*a; A.lean=0.3 } else if(mv==="spin"){ A.spin=sd*Math.PI*2*hlEase(m3ck((t+0.12)/0.5,0,1)); A.cr=Math.max(A.cr,0.2*a); A.lean=0.2 }
      else if(mv==="stiff"){ const fo=m3Near(q,p), b=fo?loc(fo):[0.6,-0.3,0]; arm("L",[m3ck(b[0],0.1,0.62),m3ck(b[1],-0.66,-0.12),1.36],a); A.lean=0.3; A.tw=0.42*a; A.roll=0.2*a } else { A.lean=0.24+0.74*a; A.cr=Math.max(A.cr,0.34*a); arm("L",[0.3,-0.06,1.15],a) } }
    else if(e.kind==="swat"&&t>-0.25&&t<0.5){ const a=m3Bump(t,-0.22,-0.04,0.08,0.4); A.jump=Math.max(A.jump,0.42*(0.6+0.8*s.at("jmp",0.5))*Math.max(0,1-Math.pow((t-0.02)/0.27,2))); arm("R",[0.42,0.02,2.15],a); arm("L",[0.12,-0.4,1.4],a*0.7) }
    else if(e.kind==="contest"&&t>-0.1&&t<0.62){ const v=s.at("blk",0.5)*0.5+s.at("vrt",0.5)*0.5, a=m3Bump(t,-0.1,0.06,0.3,0.55); A.jump=Math.max(A.jump,(0.16+0.5*v)*Math.max(0,1-Math.pow((t-0.18)/0.26,2))); arm("R",[0.34,0.06,2.12],a); arm("L",[0.12,-0.46,1.45],a); A.cr=0; A.lean=0.08 }
    else if(e.kind==="tackle"&&s.at("hit",0.4)+((s.h>>>3)%10)/25>0.78&&t>-0.2&&t<1.1){ const a=m3Bump(t,-0.18,0.0,0.35,0.9); A.act=1; A.lean=0.35+0.5*a; A.cr=Math.max(A.cr,0.3*a); arm("L",[0.42,-0.24,1.12],a); arm("R",[0.42,0.24,1.12],a) }
    else if(e.kind==="tackle"&&t>-0.05&&t<2){ A.tilt=m3Bump(t,-0.05,0.34,1.2,2)*1.22; A.ta=m3Hit(e,id,T,s.ang); A.cr=Math.max(A.cr,0.35*m3Bump(t,-0.05,0.15,1.2,2)); arm("L",[0.6,-0.12,1.1],m3Bump(t,-0.05,0.08,1,1.6)); arm("R",[0.6,0.12,1.1],m3Bump(t,-0.05,0.08,1,1.6)) }
    else if(e.kind==="slide"&&t>0&&t<1.3){ A.tilt=-0.9*m3Bump(t,0,0.2,0.8,1.3); A.ta=s.ang } });
  if(K==="football"&&A.tilt&&!dive){ s.up=m3ck((s.up||0)+(sp>1?dt*5.5:0),0,1); const c=1-hlEase(s.up); A.tilt*=c; A.wL*=c; A.wR*=c } else if(!M3.evs.some(e=>e.id===id&&(e.kind==="fall"||e.kind==="tackle")))s.up=0;
  if(M3.party&&q.kit.fill===M3.party.fill){ const d=Math.hypot(p[0]-M3.party.x,p[1]-M3.party.z), a=m3ck(1.4-d/14,0,1)*M3.party.a, b=T*7+(s.h%6); A.jump+=0.2*a*Math.abs(Math.sin(b)); const sty=mine&&K==="football"?0:d<0.7?s.h%5:(s.h>>>4)%5, fp=Math.abs(Math.sin(b*0.8));
    if(sty===0){ arm("L",[0.05+0.1*Math.sin(b),-0.34,2.02],a); arm("R",[0.05-0.1*Math.sin(b),0.34,2.02],a) }
    else if(sty===1){ arm("R",[0.18,0.2,1.55+0.42*fp],a); arm("L",[0.24,-0.2,1.12],a); A.lean=0.12 }
    else if(sty===2){ arm("L",[0.12,-0.68,1.52+0.06*Math.sin(b)],a); arm("R",[0.12,0.68,1.52-0.06*Math.sin(b)],a); A.lean=-0.1 }
    else if(sty===3){ const c=0.05+0.1*Math.abs(Math.sin(b*1.3)); arm("L",[0.4,-c,1.72],a); arm("R",[0.4,c,1.72],a) }
    else { arm("R",[0.3,0.14,2.02],a); arm("L",[0.2,-0.26,1.02],a) } if(a>0.4&&sp<1.6&&M3.eye&&M3.camK==="party")A.face=Math.atan2(M3.eye[2]-p[1],M3.eye[0]-p[0]) }
  // which way he faces: the way he runs, or the ball when he's slow or backing off from it
  const toB=B?Math.atan2(B[2]-p[1],B[0]-p[0]):o.dir!=null?o.dir:0, run=Math.atan2(s.vz,s.vx), back=Math.abs(Math.atan2(Math.sin(run-toB),Math.cos(run-toB)));
  let want=mine||(sp>(K==="basketball"&&foe?5.5:2.2)&&!(back>1.75&&sp<4.5))?(sp>0.8?run:(s.ang==null?toB:s.ang)):toB; if(A.face!=null&&(sp<3||q.pose))want=A.face; if(K==="basketball"&&mine&&sp<1.2)want=Math.atan2(-p[1],(p[0]<0?-1:1)*C.len*0.445-p[0]);
  if(s.ang==null)s.ang=want; else { let d=Math.atan2(Math.sin(want-s.ang),Math.cos(want-s.ang)); s.ang+=d*Math.min(1,dt*(sp>3?9:6.5)) }
  const an0=s.ang+(A.spin||0), ca=Math.cos(an0), sa=Math.sin(an0); let F=[ca,0,sa], R=[-sa,0,ca], U=[0,1,0]; const base=[p[0]+(A.shift||0)*ca*k,A.jump*k,p[1]+(A.shift||0)*sa*k];
  if(A.roll){ const c=Math.cos(A.roll), n=Math.sin(A.roll); U=[R[0]*n,c,R[2]*n]; R=[R[0]*c,-n,R[2]*c] }
  if(A.tilt){ const e=A.tilt, D=[Math.cos(A.ta),0,Math.sin(A.ta)]; U=[D[0]*Math.sin(e),Math.cos(e),D[2]*Math.sin(e)]; R=m3Norm(m3Cross(F,U)); if(Math.hypot(R[0],R[1],R[2])<0.5)R=[-sa,0,ca]; F=m3Norm(m3Cross(U,R)); base[1]+=0.17*k*Math.abs(Math.sin(e)) }
  // the legs: a foot on the ground stays where it was put while the body goes over it
  const Q=m3ck(sp/7,0,1), mv=m3ck(sp/0.9,0,1), cyc=(1.05+0.36*Math.min(8,sp)), duty=hlLerp(0.62,0.32,Q); s.ph=(s.ph+Math.min(4.2,sp/cyc)*(sk?0.42:1)*dt)%1;
  const lf=sp>0.05?(s.vx*ca+s.vz*sa)/(sp*k):1, lr=sp>0.05?(-s.vx*sa+s.vz*ca)/(sp*k):0, S1=Math.min(1.15,cyc*duty)*mv;
  const lean=A.lean!=null&&(sp<3.5||q.pose||A.act)?A.lean:(sk?0.34+0.1*mv:0.05)+0.26*Q*(lf>0?1:-0.3), cr=Math.max(A.cr,sk?0.13+0.17*Q:0), hy=0.968-0.07*Q-0.36*cr, g0=0.075;
  const feet=[-1,1].map(d=>{ const ph=(s.ph+(d>0?0:0.5))%1; let f,u=0,r=0.1+A.wide; if(sk){ const a=ph*Math.PI*2, psh=Math.max(0,Math.sin(a))*mv; f=0.14-(0.3+0.34*Q)*psh+0.12*Math.cos(a)*mv; r+=0.05+(0.26+0.16*Q)*psh; u=Math.max(0,-Math.sin(a))*0.05*mv }
    else if(ph<duty)f=S1*(0.5-ph/duty); else { const v=(ph-duty)/(1-duty); f=S1*(-0.5+hlEase(v))-0.22*Q*Math.sin(Math.PI*Math.min(1,v*1.5)); u=(0.06+0.36*Q)*Math.sin(Math.PI*Math.min(1,v*1.12))*mv }
    let t=sk?[f,d*r,g0+0.05+u]:[f*lf,d*r+f*lr,g0+u]; if(A.wF&&d===(A.footSide||1))t=[hlLerp(t[0],A.foot[0],A.wF),hlLerp(t[1],d*Math.abs(A.foot[1])*(A.foot[1]<0&&d>0?-1:1),A.wF),hlLerp(t[2],g0+A.foot[2],A.wF)]; if(A.shift&&d!==A.footSide)t=[t[0]-A.shift,t[1],t[2]+Math.max(0,A.shift-0.6)*0.9]; if(dive)t=[-0.05-0.1*d,d*0.12,0.1]; if(A.sit)t=[0.4,d*0.17,g0]; return t });
  const Tw=(f,r,u)=>[base[0]+(F[0]*f+R[0]*r+U[0]*u)*k, base[1]+(F[1]*f+R[1]*r+U[1]*u)*k, base[2]+(F[2]*f+R[2]*r+U[2]*u)*k], TV=v=>Tw(v[0],v[1],v[2]), G0=(a,ra,b,rb,c,gl,wd)=>m3Seg(a,ra*k,b,rb*k,c,gl,R,wd), G=(a,ra,b,rb,c,gl,wd)=>m3Seg(a,ra*k*bw,b,rb*k*bw,c,gl,R,wd), mid3=(a,b,u)=>[hlLerp(a[0],b[0],u),hlLerp(a[1],b[1],u),hlLerp(a[2],b[2],u)];
  const shirt=q.c.shirt, trim=q.c.trim, sc=lk.skin, pants=K==="soccer"?q.c.short:K==="basketball"?shirt:K==="hockey"?q.c.dark:q.c.pant, sock=K==="basketball"?[0.75,0.75,0.77]:K==="baseball"?q.c.dark:shirt, shoe=K==="basketball"?[0.72,0.72,0.75]:K==="soccer"?[[0.8,0.25,0.02],[0.7,0.7,0.72],[0.05,0.3,0.7],[0.02,0.02,0.03]][(s.h>>>9)%4]:[0.02,0.02,0.025], big=keeper&&K==="hockey"?0.05:0;
  const hipF=-0.16*cr-(A.lean>0.8?0.12:0);
  feet.forEach((t,i)=>{ const d=i?1:-1, H=[hipF,d*0.086,hy-0.02], [Kn,An]=m3IK(H,t,0.45,0.44,[1,d*(0.12+A.wide+cr*0.35),0.15]), h=TV(H), kn=TV(Kn), an=TV(An), out=m3Mul(R,d), front=(a,b)=>m3Cross(R,m3Norm(m3Sub(b,a))), short=K==="soccer"||K==="basketball", lw=0.35+0.65*bw+(sk?0.22:0)+big*5, sl=d*2+s.h%7;
    m3LimbAdd(M3.hz,"thigh",h,kn,front(h,kn),out,k,lw+(sk?0.2:pad?0.05:0),sk?(big?q.c.trim:sock):sc,pants,-0.2,short?(K==="soccer"?0.66:0.88):sk?0.9:1.2,K==="basketball"?trim:pants,K==="soccer"?0.026:K==="basketball"?0.036:sk?0.03:0.004,short?0.008:sk?0.02:0.005,K==="basketball"?0.05:0,K==="basketball"||K==="football"?1:0,sl);
    const low=big?q.c.trim:K==="basketball"?sock:sock, s0=K==="basketball"?0.72:K==="soccer"?0.1:K==="football"?0.12:-0.2; m3LimbAdd(M3.hz,"shin",kn,an,front(kn,an),out,k,lw*(sk?1.16:1)+(big?0.35:0),K==="football"?pants:sk?low:sc,low,s0,1.2,low,0,K==="soccer"?0.006:0.004,0,0,sl); const shin=low;
    const ft=m3ck((An[2]-g0)*1.1,0,0.9), to=TV([An[0]+0.17*Math.cos(ft),An[1]+d*0.03,An[2]-0.035-0.13*Math.sin(ft)]); { const c=Math.cos(ft), n=Math.sin(ft), bf=m3Norm([F[0]*c-U[0]*n+R[0]*d*0.12,F[1]*c-U[1]*n+R[1]*d*0.12,F[2]*c-U[2]*n+R[2]*d*0.12]), br=m3Norm(m3Cross(bf,U)), r2=(br[0]*R[0]+br[1]*R[1]+br[2]*R[2])<0?m3Mul(br,-1):br, bu=m3Norm(m3Cross(bf,r2)), u2=(bu[0]*U[0]+bu[1]*U[1]+bu[2]*U[2])<0?m3Mul(bu,-1):bu; m3BodyAdd(M3.hz,"boot",an,bf,r2,u2,k,sk?1.16:pad?1.12:1.08,shin,0,shoe,0,K==="hockey"?[0.03,0.03,0.035]:shoe[0]>0.5?[0.12,0.12,0.13]:[0.75,0.75,0.77]) } if(sk){ const a=TV([An[0]-0.12,An[1],An[2]-0.1]), b=TV([An[0]+0.2,An[1],An[2]-0.1]); G(a,0.016,b,0.016,[0.6,0.65,0.7],0.9) } });
  const sl=Math.sin(lean), cl=Math.cos(lean), Tq=(f,r,u)=>[hipF+sl*u+cl*f,r,hy+cl*u-sl*f], tw=A.tw+(A.act||q.pose?0:0.24*Q*mv*Math.sin(s.ph*Math.PI*2)*(sk?0.6:1)), tc=Math.cos(tw), tn=Math.sin(tw);   // the trunk's own frame, from the hips
  if(K==="soccer"||K==="basketball"){ G(TV(Tq(-0.004,0,0.05)),0.11,TV([hipF-0.002,0,hy-0.06]),0.124,pants,40.04,1.42); G(TV([hipF-0.002,0,hy-0.06]),0.112,TV([hipF,0,hy-0.16]),0.08,pants,40.04,1.5) } const TF=m3Add(m3Mul(F,cl),m3Mul(U,-sl)), TU=m3Add(m3Mul(F,sl),m3Mul(U,cl)), kd=K==="football"?"p":K==="hockey"?"h":K==="baseball"?"b":C.tank?"t":"n"; m3BodyAdd(M3.hz,"trunk"+kd,TV(Tq(0,0,0)),m3Add(m3Mul(TF,tc),m3Mul(R,tn)),m3Add(m3Mul(R,tc),m3Mul(TF,-tn)),TU,k,0.42+0.58*bw,sc,C.tank?1:K==="baseball"||K==="football"?2:K==="hockey"?3:0,shirt,q.c.stripe?-6:o.num!=null&&+o.num<100&&+o.num>=0?+o.num:-1,q.c.num,0,pants,K==="soccer"||K==="hockey"?-1:K==="basketball"?0.03:0.075,lk.belly||0);
  const sw=(0.185+pad*0.05)*(0.4+0.6*bw), bare=!!C.tank, sh=u=>Tq(-u*sw*tn,u*sw*tc,0.46), hands=[]; let bh=null;
  if(mine&&B&&!A.R){ if(K==="basketball"){ const b=loc(B); arm(b[1]<0?"L":"R",[b[0],b[1],Math.max(0.75,b[2]+0.14)],0.95) } else if(K==="football"){ if(q.pose!=="line")arm("R",sp>2.5?[0.26,0.13,1.12]:[0.32,0.1,1.2],1); if(sp<=2.5)arm("L",[0.32,-0.08,1.2],0.9) } else if(K==="baseball")arm("R",[0.3,0.15,1.15],0.7) }
  [-1,1].forEach(d=>{ const sd=d<0?"L":"R", S0=sh(d), a=Math.sin((s.ph+(d>0?0.5:0))*Math.PI*2)*mv*(0.35+0.65*Q)*(sk?0.6:1), ua=a*0.9+0.05+(sk?0.45:0), fa=ua+0.3+1.25*Q+(sk?0.5:0); let H=[S0[0]+Math.sin(ua)*0.29+Math.sin(fa)*0.26,S0[1]+d*(0.028-0.09*Q*Math.max(0,Math.sin(ua))),S0[2]-Math.cos(ua)*0.29-Math.cos(fa)*0.26];
    if(sk&&!keeper)H=d>0?[0.42,0.16,0.86]:[0.24,-0.02,1.12]; const wt=A["w"+sd]; if(wt>0)H=mid3(H,A[sd],wt);
    const [E,h2]=m3IK(S0,H,0.31,0.27,[-0.8,d*(0.2+0.35*Q+(A["w"+(d<0?"L":"R")]>0?0.25:0)),-0.45]), s0=TV(S0), e=TV(E), h=TV(h2); hands.push(h); 
    { const u1=m3Norm(m3Sub(e,s0)), u2=m3Norm(m3Sub(h,e)), out=m3Mul(R,d), c=m3Dot(u1,u2), f1=m3Add(m3Sub(u2,m3Mul(u1,c)),m3Mul(F,0.12)), f2=m3Add(m3Sub(m3Mul(u2,c),u1),m3Mul(F,0.12)), hk0=K==="hockey", aw=0.45+0.55*bw+(hk0?0.3:pad*0.08)+big*5, all=hk0||keeper;
      m3LimbAdd(M3.hz,"uparm",s0,e,f1,out,k,aw,sc,shirt,bare?2:-0.2,bare?3:all?1.2:K==="football"?0.55:0.66,trim,hk0?0.01:K==="football"?0.004:K==="soccer"?0.014:0.018,0.007,all||bare?0:0.07,0,d*3+s.h%5);
      m3LimbAdd(M3.hz,"farm",e,h,f2,out,k,aw,sc,shirt,all?-0.2:2,all?1.2:3,trim,hk0?0.008:0.002,0.006,0,hk0?-1:0,d+s.h%5) }
    const hk=K==="hockey"; if(big&&d<0)G(h,0.13,h,0.13,q.c.dark,0.1,0.6); else if(big)G(h,0.14,h,0.14,q.c.trim,0.1,0.5); else { const hf=m3Norm(m3Sub(h,e)), a0=m3Cross(hf,U), hr=m3Mul(Math.hypot(a0[0],a0[1],a0[2])>0.15?m3Norm(a0):R,-d), hu2=m3Cross(hr,hf); const mt=K==="baseball"&&!xt&&d<0&&!A.bat&&!(M3.bat&&q.kit.fill===M3.bat); if(mt||hk)m3BodyAdd(M3.hz,mt?"mitt":"iceglove",h,hf,hr,hu2[1]<0&&Math.abs(hf[1])<0.8?m3Mul(hu2,-1):hu2,k,mt?1.12:1.0,mt?[[0.2,0.085,0.03],[0.1,0.045,0.02],[0.3,0.15,0.055],[0.03,0.028,0.03]][s.h%4]:q.c.dark,mt?-1:-2,trim,0,trim); else m3BodyAdd(M3.hz,"hand",h,hf,hr,hu2[1]<0&&Math.abs(hf[1])<0.8?m3Mul(hu2,-1):hu2,k,keeper?1.45:1.08,keeper?[0.75,0.75,0.3]:sc,keeper?0:1,sc,0,sc) } });
  // the head looks up from the lean, toward the play
  const N0=Tq(0.005,0,0.57), hf=N0[0]+0.034, hu=N0[2]-pad*0.028, hw0=A.hy!=null?A.hy:B&&!mine&&!A.tilt&&!dive?m3ck(Math.atan2(Math.sin(toB-an0),Math.cos(toB-an0)),-1.15,1.15)*0.9:tw*0.5, hq=s.hy=s.hy==null?hw0:s.hy+(hw0-s.hy)*Math.min(1,dt*9), hc=Math.cos(hq), hn=Math.sin(hq), HF=m3Add(m3Mul(F,hc),m3Mul(R,hn)), HR=m3Add(m3Mul(R,hc),m3Mul(F,-hn)), Hd=(f,r,u)=>Tw(hf+f*hc-r*hn,f*hn+r*hc,hu+u); G(TV(Tq(-0.012,0,0.48)),0.067,Hd(-0.028,0,0.045),0.06,sc,0.1); const top=Hd(0.005,0,0.205);
  { const ft=K==="football", hat=q.icehat?"icehelm":C.helmet?(ft?"grid":"icehelm"):C.cap?(A.bat||q.pose==="mitt"?"bathelm":"cap"):null, bt=(T*0.27+(s.h%97)/97)%1; m3HeadAdd(M3.hz,lk,Tw(hf,0,hu),HF,HR,U,k*0.95,{hat,hatC:q.c.lid,blink:bt>0.985?0.08:1,black:lk.black});
    if(ft){ [0.06,0.1].forEach(u=>[-1,1].forEach(d=>{ G0(Hd(0.045,d*0.115,u+0.03),0.0075,Hd(0.125,d*0.075,u+0.01),0.0075,trim,0.5); G0(Hd(0.125,d*0.075,u+0.01),0.0075,Hd(0.15,0,u),0.0075,trim,0.5) })); [-1,1].forEach(d=>G0(Hd(0.143,d*0.032,0.06),0.006,Hd(0.138,d*0.032,0.215),0.006,trim,0.5)) } else if(big){ const X=(r,u)=>Hd(0.122-r*r*5.5,r,u); [-0.06,-0.03,0,0.03,0.06].forEach(r=>G0(X(r,0.035),0.0036,X(r,0.165),0.0036,[0.62,0.64,0.68],0.6)); [0.035,0.075,0.12,0.165].forEach(u=>[-0.075,-0.0375,0,0.0375].forEach(r=>G0(X(r,u),0.0036,X(r+0.0375,u),0.0036,[0.62,0.64,0.68],0.6))) } }
  if(A.bat){ const [a,tl]=A.bat, h=mid3(hands[0],hands[1],0.5), dr=[Math.cos(s.ang+a),0,Math.sin(s.ang+a)], e=[h[0]+dr[0]*0.84*k*Math.cos(tl),h[1]+0.84*k*Math.sin(tl),h[2]+dr[2]*0.84*k*Math.cos(tl)], m=mid3(h,e,0.45); m3Seg(h,0.016*k,m,0.022*k,[0.5,0.3,0.12],0.4); m3Seg(m,0.024*k,e,0.036*k,[0.55,0.34,0.15],0.4) }
  const up3=K==="hockey"&&!xt&&!keeper&&M3.party&&q.kit.fill===M3.party.fill&&hands[1][1]>1.5*k; if(up3){ const hR=hands[1], dr=m3Norm(m3Add(m3Add(m3Mul(U,1),m3Mul(F,0.35)),m3Mul(R,0.22+0.1*Math.sin(T*6+s.h%6)))), E=m3Add(hR,m3Mul(dr,1.02*k)), n1=m3Norm(m3Add(m3Mul(F,0.9),m3Mul(U,0.25))); m3Seg(m3Add(hR,m3Mul(dr,-0.38*k)),0.02*k,E,0.019*k,[0.05,0.045,0.04],0.4); m3Seg(E,0.036*k,m3Add(E,m3Mul(n1,0.3*k)),0.03*k,[0.015,0.015,0.015],0.2) }
  if(K==="hockey"&&!up3&&!xt){ const t=o.stick?w.at(o.stick[0],o.stick[1]):B||[p[0]+1,0,p[1]], dx=(mine&&B?B[0]:t[0])-p[0], dz=(mine&&B?B[2]:t[2])-p[1], dd=Math.hypot(dx,dz)||1, hs=(o.hand||1)<0?-1:1, near=dd<2*k; let a=near?Math.atan2(dz,dx):s.ang+hs*0.4; a+=A.st*hs; const L=keeper?0.7*k:near&&!A.st?Math.min(dd,1.45*k):1.4*k, E=[p[0]+Math.cos(a)*L,0.05+A.stU*k,p[1]+Math.sin(a)*L], hR=hands[1], hL=hands[0], ext=m3Add(hR,m3Mul(m3Norm(m3Sub(hR,E)),0.42*k)); m3Seg(keeper?hR:ext,0.02*k,E,0.019*k,[0.05,0.045,0.04],0.4); if(keeper)m3Seg(mid3(hR,E,0.45),0.05*k,E,0.055*k,[0.7,0.7,0.72],0.2); const ba=a+hs*1.25; m3Seg(E,0.036*k,[E[0]+Math.cos(ba)*0.3,E[1],E[2]+Math.sin(ba)*0.3],0.03*k,[0.015,0.015,0.015],0.2) }
  q.head=[top[0],top[1]+0.28*k,top[2]]; q.w=p; q.hand=hands[1]; q.handL=hands[0]; q.k=k; q.ang=s.ang; q.jump=A.jump; q.chest=TV([0.27,0.14,1.13-0.3*cr]); q.sp=sp;
}
/* where the ball is in the scene: in a man's hands, at his feet, or in the air between */
function m3BallAt(w,T,dt,own,men){ const b=m3Ball(T); if(!b)return null; const K=w.K, C=w.C, g=M3.bst=M3.bst||{off:[0,0,0]}, r=C.ball; let p=[b.x,r+b.y,b.z]; const m=own&&men.find(q=>q.id===own&&q.chest);
  if(K==="basketball"){ const rx=(b.x<0?-1:1)*C.len*0.445, dr=Math.hypot(b.x-rx,b.z);
    if(own){ p[1]=r+(M3.show.kn?Math.min(0.95,b.y*2.1):b.y*2.1); g.shot=null; g.rim=null; const e=M3.evs.find(e=>e.id===own&&e.kind==="rel"&&e.shot&&T-e.t>-0.24&&T<e.t+0.02); if(e&&m)p=[hlLerp(m.hand[0],m.handL[0],0.35),hlLerp(m.hand[1],m.handL[1],0.35)+0.1,hlLerp(m.hand[2],m.handL[2],0.35)] }
    else { if(g.d0==null||g.wasOwn){ g.d0=Math.max(0.5,dr); g.air=T } const u=m3ck(1-dr/g.d0,0,1), lift=b.y; if(lift>0.05)g.shot=1; if(dr<0.45&&g.shot&&!g.rim)g.rim=T; if(g.rim){ const t=T-g.rim; p[1]=dr<0.6?Math.max(r,3.05-4.9*t*t):Math.max(r+1.1,3.2-3*t) } else p[1]=g.shot?hlLerp(2.35,3.12,u)+lift*0.55:1.35+lift } }
  else if(K==="football"||K==="baseball"){ if(own&&m&&m.pose!=="line"&&m.pose!=="bat")p=m.pose==="mitt"?m.handL.slice():m.pose==="pitch"||m.sp<2.5||K==="baseball"?m3Mul(m3Add(m.hand,K==="football"?m.handL:m.hand),0.5):m.chest.slice(); else if(!own){ if(M3.pitching)M3.lp=T; const lo=b.y<0.05&&(M3.bv||0)<14&&T-(g.t||0)>0.35; g.h=hlLerp(g.h==null?1.5:g.h,lo&&w.K==="football"?0.12:K==="baseball"&&b.y<0.05&&!M3.pitching&&!(T-(M3.lp||-9)<0.5&&T>=(M3.lp||0))?0.05:1.45,Math.min(1,dt*7)); p[1]=r*0.6+b.y+g.h } }
  const wasOwn=own||null; if(g.own!==wasOwn){ if(g.p)g.off=m3Sub(g.p,p); g.own=wasOwn; g.t=T; if(Math.hypot(g.off[0],g.off[1],g.off[2])>4)g.off=[0,0,0] } g.wasOwn=!!own; if(own)g.h=1.5; const f=Math.exp(-dt*16); g.off=m3Mul(g.off,f); p=m3Add(p,g.off); if(p[1]<r)p[1]=r; g.p=p; return p }

/* the net takes the ball: pushed out where it hit, then settling */
function m3Net(w,T,b){ const K=w.K, C=w.C, Z={p:[0,0,0,0],d:[0,0,0]}; let N=M3.net; if(N&&(T<N.t-0.3||T-N.t>2.2))N=M3.net=null; if(!b)return Z;
  if(K==="soccer"||K==="hockey"){ const gx=K==="soccer"?C.len/2:0.41*C.len, hw=C.wid*(K==="soccer"?0.054:0.036), h=K==="soccer"?2.6:1.25, D=K==="soccer"?2.4:1.0, over=Math.abs(b[0])-gx, s=b[0]<0?-1:1; if(!N&&over>D*0.3&&over<D*1.6&&Math.abs(b[2])<hw+0.2&&b[1]<h){ const v=M3.pb&&M3.pbv?M3.pbv:8; N=M3.net={t:T,x:s*(gx+Math.min(over,D*0.85)),y:Math.max(0.35,b[1]),z:b[2],s,a:m3ck(v/22,0.35,1)*(K==="soccer"?0.62:0.22),r:K==="soccer"?1.0:0.42} }
    if(N){ const t=Math.max(0,T-N.t), a=N.a*(m3ck(t/0.07,0,1)*Math.exp(-t*2.6)*(0.72+0.28*Math.cos(t*15))); Z.p=[N.x,N.y,N.z,N.r*(1+t*0.5)]; Z.d=[N.s*a,a*0.15,0] } }
  else if(K==="basketball"){ const g=M3.bst; if(g&&g.rim&&(!N||N.r0!==g.rim))N=M3.net={t:g.rim+0.04,r0:g.rim,x:(b[0]<0?-1:1)*C.len*0.445}; if(N){ const t=T-N.t, a=t<0?0:Math.exp(-t*3.4)*Math.sin(t*17); Z.p=[N.x,2.62,0,0.34]; Z.d=[0.05*a,0.2*a,0.04*a] } }
  return Z }

/* ---- a frame ---- */
/* the camera high behind the plate: it stands still, turns with the ball and closes in as the ball goes away */
function m3High(b,dt,narrow,cut,zoom){ const E=[0,12.5,25], d=Math.hypot(b[0]-E[0],b[2]-E[2]), el=Math.atan2(b[1]-E[1],d), gl=Math.atan2(-E[1],d), up=m3ck(b[1]/12,0,1), hw=(11.5+d*0.035+up*3)*zoom*(narrow?0.72:1), t=[b[0],E[1]+Math.tan(hlLerp(gl,el,b[1]<2?0.12:0.7))*d,b[2],hw/d];
  let S=M3.hc; if(cut||!S)S=M3.hc=t; else { const k=Math.min(1,dt*4.6); for(let i=0;i<3;i++)S[i]+=(t[i]-S[i])*k; S[3]+=(t[3]-S[3])*Math.min(1,dt*1.6) } return {eye:E,at:[S[0],S[1],S[2]],fov:m3ck(2*Math.atan(S[3]/1.6)*180/Math.PI,9,36),cut,k:"field"} }
function m3Cam(w,T,dt,men,bl){
  const C=w.C, K=w.K, ah=m3Ball(T+M3_LAG*0.9)||null, f=bl?[ah?hlLerp(bl[0],ah.x,0.6):bl[0],0,ah?hlLerp(bl[2],ah.z,0.6):bl[2]]:[0,0,0]; let sh=null; const hint=M3.show.hint||{}, asp=w.W/w.H, narrow=w.W<480;
  if(M3.rp&&M3.rp.on){ // the camera by the goal: fixed, and it follows the ball
    const R=M3.rp, b=bl||[0,1,0]; if(!R.eye){ const F=R.tape.find(q=>q.T>=R.goal)||R.tape[R.tape.length-1], gx=F.ball?F.ball.x:b[0], gz=F.ball?F.ball.z:0, d=gx<0?-1:1, X=C.len/2, zs=gz>0?-1:1;
        R.eye=K==="baseball"?[5.6,1.5,-3.4]:K==="soccer"?[d*(X+4.5),2.7,zs*5.5]:K==="hockey"?[d*(X-0.9),3.3,zs*2.6]:K==="basketball"?[d*(X+0.7),3.7,zs*3.4]:[d*(X+2.5),2.6,zs*7]; if(R.snd)R.eye=K==="soccer"?[d*(X+5.2),2.9,-zs*2.2]:K==="hockey"?[d*(0.41*C.len-1.2),10.5,0.6]:[d*(X+9),7.5,-zs*3]; R.at=null; R.cut1=1 }
    if(K==="baseball"&&hint.hr&&hint.hr[0]>0.13){ const L=R.land||(R.land=(()=>{ const Q=R.tape.filter(q=>q.ball&&q.hint&&q.hint.hr); return Q.length?Q[Q.length-1].ball:{x:0,z:-100,y:5} })()), l=Math.hypot(L.x,L.z)||1, ux=L.x/l, uz=L.z/l, cam=hint.hr[0]>0.8?2:1, cut=R.cam!==cam; R.cam=cam;
      if(cam===2){ const s=ux>0?-1:1, e=[ux*80-uz*15*s,2.6,uz*80+ux*15*s], t=[hlLerp(L.x,b[0],0.72),hlLerp(L.y+1,b[1],0.72),hlLerp(L.z,b[2],0.72)]; R.at=cut||!R.at?t:R.at.map((v,i)=>v+(t[i]-v)*Math.min(1,dt*6)); return {eye:e,at:R.at,fov:44,cut,k:"replay"} } return Object.assign(m3High(b,dt,narrow,cut,0.8),{k:"replay"}) }
    const up=K==="football"?m3ck(b[1]/7,0,1):0, tg=K==="baseball"&&T<R.goal+0.12?[-0.7,1.15,-0.2]:[b[0],K==="football"?Math.min(3,Math.max(0.9,b[1]*0.8)):Math.max(0.7,b[1]*0.9),b[2]], kk=Math.min(1,dt*7); if(!R.at)R.at=tg; else R.at=R.at.map((v,i)=>v+(tg[i]-v)*kk); const D=Math.hypot(R.at[0]-R.eye[0],R.at[1]-R.eye[1],R.at[2]-R.eye[2]), hv={soccer:3.2,hockey:2.6,football:2.7,basketball:2.2,baseball:2.4}[K]*(1+up*1.4); return {eye:R.eye,at:R.at,fov:m3ck(2*Math.atan(hv*(R.snd&&K==="hockey"?1.35:1)/Math.max(1,D))*180/Math.PI,13,62),cut:false,k:"replay"} }
  if(M3.party&&M3.party.a>0.05){ let P=M3.pcam; const pm=men.filter(q=>q.w&&q.kit.fill===M3.party.fill).sort((a,b)=>Math.hypot(a.w[0]-M3.party.x,a.w[1]-M3.party.z)-Math.hypot(b.w[0]-M3.party.x,b.w[1]-M3.party.z))[0], at0=pm?[pm.w[0],1.25+(pm.jump||0)*0.5,pm.w[1]]:[M3.party.x,1.25,M3.party.z], fv=26, hv={soccer:3.4,hockey:3.0,football:3.4,basketball:2.7,baseball:3.2}[K]*(narrow?0.72:1), D=hv/(Math.tan(fv*Math.PI/360)*asp), ey=K==="basketball"?2.35:K==="hockey"?1.9:1.55;
    const lx=C.fan?200:C.len/2+C.stand[0]-(K==="hockey"?2.9:0.7), lz=C.fan?200:C.wid/2+C.stand[1]-(K==="hockey"?2.3:0.7), put=(o,a,d)=>[m3ck(o[0]+Math.cos(a)*d,-lx,lx),ey,m3ck(o[2]+Math.sin(a)*d,-lz,lz)];
    const posts=K==="football"?[-1,1].map(q=>[q*(C.len/2+1.6),0]):K==="basketball"?[-1,1].map(q=>[q*(C.len*0.445+2.62),0]):[];
    const block=(e,o)=>{ let c=0; const nr=Math.hypot(e[0]-o[0],e[2]-o[2])/D; if(nr<0.72)c+=(0.72-nr)*12; posts.forEach(q=>{ const X=e[0]-o[0],Y=e[2]-o[2],N=Math.hypot(X,Y)||1,a=((q[0]-o[0])*X+(q[1]-o[2])*Y)/N,f=Math.abs((q[0]-o[0])*Y-(q[1]-o[2])*X)/N; if(a>0&&a<N+0.5&&f<1.3)c+=5; if(Math.hypot(q[0]-e[0],q[1]-e[2])<2)c+=4 }); const dx=e[0]-o[0], dz=e[2]-o[2], L=Math.hypot(dx,dz)||1; men.forEach(q=>{ if(!q.w||q===pm)return; const ux=q.w[0]-o[0], uz=q.w[1]-o[2], al=(ux*dx+uz*dz)/L, of=Math.abs(ux*dz-uz*dx)/L; if(al>0.35&&al<L+1&&of<1)c+=(1-of)*(al>L*0.45?3:1.6); if(Math.hypot(q.w[0]-e[0],q.w[1]-e[2])<2.2)c+=1.5 }); if(K==="soccer"||K==="hockey"){ const gx=(K==="soccer"?0.5:0.41)*C.len; if(Math.abs(Math.abs(e[0])-gx)<2.6&&Math.abs(e[2])<C.wid*0.07)c+=4 } return c };
    const pick=()=>{ const ang=pm&&pm.ang!=null?pm.ang:0; let best=null; for(let i=0;i<32;i++){ const a=i/32*Math.PI*2, e=put(at0,a,D), near=Math.hypot(e[0]-at0[0],e[2]-at0[2]), c=block(e,at0)+Math.max(0,1-near/D)*6+(1-Math.cos(a-ang))*0.45+(Math.sin(a)<0?0.3:0); if(!best||c<best[0])best=[c,a] } return best };
    let cut=M3.camK!=="party"; if(!P||P.k!==M3.partyK){ const b=pick(); P=M3.pcam={k:M3.partyK,a:b[1],t:T,t0:T,at:at0,s:1,bl:0}; cut=true } else { const e=put(P.at,P.a+(T-P.t)*0.11,D); P.bl=block(e,at0)>1.3?P.bl+dt:0; if(P.bl>0.22&&T-P.t>0.9){ const b=pick(); if(b[0]<1.1){ P=M3.pcam={k:M3.partyK,a:b[1],t:T,t0:P.t0,at:at0,s:1,bl:0}; cut=true } } }
    const k=Math.min(1,dt*11); P.at=P.at.map((v,i)=>v+(at0[i]-v)*k); const eye=put(P.at,P.a+(T-P.t)*0.11,D*(1.06-0.1*m3ck((T-P.t0)/2.5,0,1))); M3.camS=null; return {eye,at:P.at,fov:fv,cut,k:"party"} } M3.pcam=null;
  let az=0, el, hw, look=1;   // az 0: from the near side
  if(K==="baseball"){ if(hint.pitch){ sh="pitch"; M3.camS=null; const e=[4.2,4.3,-39.5], t=[0,1.0,-1]; return {eye:e,at:t,fov:narrow?15:13.2,cut:M3.camK!=="pitch",k:"pitch"} } M3.camS=null; if(hint.chg||!bl){ const a=0.32*Math.sin(T*0.05), cut=M3.camK!=="park"; return {eye:[Math.sin(a)*58,25,-38+Math.cos(a)*84],at:[0,4,-52],fov:narrow?34:40,cut,k:"park"} } return m3High([hlLerp(bl[0],f[0],0.6),bl[1],hlLerp(bl[2],f[2],0.6)],dt,narrow,M3.camK!=="field",1) }
  else { const n={soccer:6,football:13,basketball:7,hockey:6}[K], d=men.map(q=>Math.hypot((q.x-f[0]),(q.z-f[2])*1.3)).sort((a,b)=>a-b), R=d[Math.min(n,d.length-1)]||10, B=C.zoom; hw=m3ck(R*1.05,B[0],B[1])*(narrow?0.8:1); el=C.el;
    if(K==="football"&&hint.fg){ sh="fg"; az=hint.dir>0?-Math.PI/2:Math.PI/2; el=13; hw=11.5; const c0=M3.camK==="fg"&&M3.camS?M3.camS.x:(bl?bl[0]:0)-hint.dir*5; f[0]=c0; f[2]=bl?bl[2]*0.4:0; look=0.9+(bl?m3ck(bl[1]*0.35+Math.abs(bl[0]-c0)*0.03,0,4):0) }
    else if(K==="football"&&hint.los!=null){ sh="beh"; az=(hint.dir>0?-Math.PI/2:Math.PI/2)+0.13; const up=bl&&bl[1]>2.4?1:0, dn=bl&&M3.lx0!=null?m3ck((hint.dir*(bl[0]-M3.lx0)-2)/10,0,1):0; if(bl&&!(M3.camS&&M3.camK==="beh")||bl&&hint.pre)M3.lx0=bl[0]; el=14+7*Math.max(up,dn*0.4); hw=m3ck(hw*0.7,narrow?7.2:8.6,narrow?10:12.5)+up*2.2; look=1.0; const bx=bl?bl[0]:0, bk=hint.dir; f[0]=(ah?ah.x:bx)+bk*3; f[2]*=0.72 }
    else { sh="side"; f[0]*=0.97; f[2]=f[2]*0.55 } }
  let S=M3.camS; const cut=!S||M3.camK!==sh||S.dir!==(hint.dir||0); if(cut)S=M3.camS={x:f[0],z:f[2],hw,el,az,look,dir:hint.dir||0,y:0}; else { const k=Math.min(1,dt*(sh==="field"?3.6:2.6)), kz=Math.min(1,dt*1.1); S.x+=(f[0]-S.x)*k; S.z+=(f[2]-S.z)*k; S.hw+=(hw-S.hw)*kz; S.el+=(el-S.el)*kz; S.look+=(look-S.look)*k }
  if(sh==="side"){ const mx=C.len/2+C.stand[0]*0.4-S.hw*0.75; if(mx>0)S.x=m3ck(S.x,-mx,mx) }
  const fov=C.fov, D=S.hw/(Math.tan(fov*Math.PI/360)*asp), e=S.el*Math.PI/180, at=[S.x,S.look,S.z], eye=[S.x+Math.sin(S.az)*Math.cos(e)*D,S.look+Math.sin(e)*D,S.z+Math.cos(S.az)*Math.cos(e)*D]; if(sh==="side"&&!narrow)eye[0]*=0.93;
  return {eye,at,fov,cut,k:sh} }
/* ---- the moment after a score: the celebration runs on, then the same seconds again, slowly, from a camera by the goal.
   The game's clock stands still meanwhile (the clip's start or the stretch's is moved along with the real one), so nothing
   is missed and nothing is skipped; a click or a change of speed ends it. Normal and slow speed only. ---- */
const M3_RP={soccer:[2.0,0.35],hockey:[1.9,0.4],football:[2.5,0.3],basketball:[1.5,0.45],baseball:[0.9,3.3]};
function m3Cue(c,scored,end,back){ if(!c||!M3.ok||m3Flat()||M3.rp||c._m3done||!M3.tape)return; if(scored&&c._m3t==null)c._m3t=HLK.now/1000-(back||0); if(!end||c._m3t==null)return; c._m3done=1; if(M3.cheerK===c&&M3.cheerT<c._m3t)c._m3t=M3.cheerT;
  if(typeof speedMult==="function"&&speedMult()>1.01)return; if(typeof document!=="undefined"&&document.hidden)return; if(typeof live!=="undefined"&&live&&live.paused)return;
  const R=M3_RP[m3Kind()], t0=c._m3t-R[0], t1=c._m3t+R[1], key=M3.tape.length&&M3.tape[M3.tape.length-1].key, tape=M3.tape.filter(f=>f.key===key&&f.T>=t0-0.3&&f.T<=t1+0.4); if(tape.length<12)return;
  const a=Math.max(t0,tape[0].T), b=Math.min(t1,tape[tape.length-1].T); let ms=0; for(let T=a;T<b;T+=0.01)ms+=10/m3Rate(T,c._m3t); const cel=M3.kind0==="baseball"?0:1300, two=M3.kind0==="soccer"||M3.kind0==="hockey"||M3.kind0==="football"; if(two)for(let T=Math.max(a,c._m3t-1.1);T<b;T+=0.01)ms+=10/m3Rate(T,c._m3t);
  M3.rp={c:HL.cur||null,d:typeof live!=="undefined"&&live&&live.pb?live.pb.d:null,ms:cel+ms,cel,el:0,last:Date.now(),T:a,goal:c._m3t,b,two:two?Math.max(a,c._m3t-1.1):null,tape,evs:M3.evs.map(e=>Object.assign({},e)),nm:c.nm||"",ink:c.ink||null}; m3Timer(M3.rp.ms) }
function m3Rate(T,g){ return hlLerp(0.8,0.42,m3Bump(T,g-1.5,g-0.7,g+0.2,g+0.6)) }
function m3Timer(extra){ const c=HL.cur, L=typeof live!=="undefined"?live:null, W=typeof watch!=="undefined"?watch:null; let rest;
  if(c)rest=Math.max(0,c.dur-(Date.now()-HL.t0))+(HL.clips||[]).reduce((a,x)=>a+x.dur+250,0)+250; else if(L&&L.pb&&L.pb.frozen==null)rest=Math.max(0,L.pb.ms-(Date.now()-L.pb.at)); else return;
  if(L&&!L.done){ if(L.timer&&!L.paused&&!L.ask){ clearTimeout(L.timer); L.timer=setTimeout(liveTick,Math.max(c&&typeof liveGap==="function"?liveGap():0,rest+extra)) } }
  else if(W&&W.hlWait&&W.timer){ clearTimeout(W.timer); W.timer=setTimeout(()=>{ watch.hlWait=false; watch.i++; tickWatch() },rest+extra) } }
function m3HoldEnd(cut){ const R=M3.rp; M3.rp=null; M3.cel=0; if(!R)return; M3.st.clear(); M3.bst=null; M3.buf=[]; M3.evs=[]; M3.party=null; M3.camS=null; M3.camK=null; M3.tr=[]; M3.wipe=HLK.now; if(cut)m3Timer(0) }
/* the light a match is played in: its own hour (the same for everyone who watches it), under its own weather */
function m3Sky(w){ if(w.sky)return w.sky; const N={sun:[0.38,1,0.45],sunC:[1.5,1.42,1.28],amb:w.C.indoor?[0.44,0.45,0.5]:[0.34,0.4,0.5],fog:w.C.indoor?[0.012,0.014,0.022]:[0.012,0.018,0.035],fogD:w.C.indoor?0.0062:0.0048,s0:w.C.indoor?[0.012,0.014,0.022]:[0.03,0.045,0.09],s1:w.C.indoor?[0.002,0.002,0.004]:[0.004,0.009,0.03],gain:w.C.indoor?1.15:1,lamp:1,cl:0.35,nt:1,k:"night"}; if(w.C.indoor)return w.sky=N;
  const wx=typeof wxLiveNow==="function"?wxLiveNow():null, kd=wx&&wx.kind, h=(strHash("hour|"+(w.teams||["",""]).join("|")+"|"+(typeof SEA!=="undefined"&&SEA?SEA.year:0))>>>0)%100, P={soccer:[62,78],football:[LEAGUE.id==="cfb"?55:66,LEAGUE.id==="cfb"?74:84],baseball:[38,54]}[w.K]||[50,65]; if(kd==="dome"||(h>=P[1]&&kd!=="heat"))return w.sky=N;
  if(kd==="rain"||kd==="snow")return w.sky={sun:[0.2,1,0.3],sunC:[0.95,0.98,1.02],amb:[0.6,0.64,0.7],fog:[0.4,0.44,0.5],fogD:0.0034,s0:[0.5,0.54,0.6],s1:[0.3,0.34,0.4],gain:1.25,lamp:0.7,cl:0.95,nt:0,k:"grey"};
  if(h>=P[0])return w.sky={sun:[-0.75,0.5,0.42],sunC:[2.3,1.45,0.85],amb:[0.42,0.4,0.54],fog:[0.42,0.28,0.26],fogD:0.0024,s0:[1.0,0.5,0.26],s1:[0.13,0.17,0.42],gain:1.2,lamp:0.9,cl:0.5,nt:0,k:"dusk"};
  return w.sky={sun:[[0.5,1,0.35],[-0.55,0.95,0.4],[0.3,1,-0.5]][h%3],sunC:[2.35,2.2,1.9],amb:[0.44,0.54,0.72],fog:[0.5,0.64,0.85],fogD:0.0016,s0:[0.6,0.78,1.0],s1:[0.1,0.27,0.68],gain:1.75,lamp:0,cl:[0.3,0.5,0.62][(h>>2)%3],nt:0,k:"day"} }
/* called before each picture: the clock stands still for as long as the hold lasts */
function m3Hold(){ const R=M3.rp; if(!R)return; const L=typeof live!=="undefined"?live:null; if((R.c||null)!==(HL.cur||null)||(!R.c&&(!L||!L.pb||L.pb.d!==R.d||L.pb.frozen!=null))||(L&&!L.done&&L.paused)){ m3HoldEnd(false); return }
  const n=Date.now(), d=Math.max(0,Math.min(n-R.last,R.ms-R.el)); R.last=n; R.el+=d; if(R.c)HL.t0+=d; else L.pb.at+=d; M3.cel=Math.min(R.el,R.cel)/1000; if(R.el>=R.ms-0.5)m3HoldEnd(false) }
function m3Watch(now){ const d=now-(M3.wt||now); M3.wt=now; if(d<=0||d>2500||M3.skipW||(typeof document!=="undefined"&&document.hidden)){ M3.wn=0; M3.ws=0; M3.skipW=0; return } M3.wn=(M3.wn||0)+1; M3.ws=(M3.ws||0)+d;
  if(M3.wn>=45||(M3.ws>2000&&M3.wn>=5)){ const a=M3.ws/M3.wn; M3.wn=0; M3.ws=0; M3.ms=a; if(a>42){ M3.q=a>130?3:(M3.q||0)+1; if(M3.q>=3){ M3.ok=false; M3.err="slow: "+Math.round(a)+" ms a frame" } } } }
function m3Frame(x,W,H,dpr,draw,key){
  const w=m3World(W,H), dx=w.dx, RP=M3.rp&&M3.rp.el>M3.rp.cel?M3.rp:null; M3.kind0=w.K; if(RP&&!RP.on){ RP.on=1; M3.buf=RP.tape; M3.evs=RP.evs; M3.st.clear(); M3.bst=null; M3.party=null; M3.camK=null; M3.camS=null; M3.tr=[]; M3.wipe=HLK.now } if(!RP){ dx.setTransform(1,0,0,1,0,0); dx.clearRect(0,0,w.dc.width,w.dc.height); dx.setTransform(w.dk,0,0,w.dk,0,0); if(typeof wxPaintTint==="function")wxPaintTint(dx,W,H) }
  if(!RP){ M3.men=[]; M3.ball=null; M3.hud=[]; M3.hint={}; M3.rec=true; try{ draw(dx) }finally{ M3.rec=false } }
  const now=HLK.now; let dt=m3ck((now-(M3.last||now))/1000,0,0.05); M3.last=now; if(RP){ dt*=m3Rate(RP.T,RP.goal); RP.T=Math.min(RP.b,RP.T+dt); if(RP.two!=null&&RP.T>=RP.b){ RP.T=RP.two; RP.two=null; RP.snd=1; RP.eye=null; RP.at=null; M3.camK=null; M3.st.clear(); M3.bst=null; M3.tr=[] } } M3.fr=(M3.fr||0)+1; m3Watch(performance.now()); if(M3.ok===false)throw new Error(M3.err);
  if(!RP){ const K0=w.K, F=m3Take(w,key,now), Z=M3.tape=M3.tape||[]; Z.push(F); if((F.cheer||(K0==="baseball"&&M3.wasP&&!(F.hint&&F.hint.pitch)))&&M3.cheerK!==F.key){ M3.cheerK=F.key; M3.cheerT=F.T } M3.wasP=!!(F.hint&&F.hint.pitch); while(Z.length&&F.T-Z[0].T>7)Z.shift() } const g=M3.gl, C=w.C, K=w.K, T=RP?RP.T:Math.max(M3.buf[0].T,now/1000-M3_LAG), SF=m3At(T)[0]; M3.show=SF;
  // a basketball shot is known by where the ball goes after it leaves him
  if(K==="basketball")M3.evs.forEach(e=>{ if(e.kind==="rel"&&e.shot==null){ const F=M3.buf[M3.buf.length-1], b=F.ball; if(b&&F.T-e.t>0.17){ e.shot=!!e.kn?false:b.y>0.12 } } if(e.kind==="rel"&&e.shot&&e.dunk==null){ const L=M3.lastRel; if(L){ e.dunk=Math.hypot(Math.abs(L.x)-C.len*0.445,L.z)<1.9; const F=M3.buf[M3.buf.length-1], sm=F.by[e.id]; if(sm){ let bd=2.4, bm=null; F.men.forEach(q=>{ if(q.kit.fill===sm.kit.fill)return; const d=Math.hypot(q.x-L.x,q.z-L.z); if(d<bd){ bd=d; bm=q } }); if(bm)M3.evs.push({id:bm.id,kind:"contest",t:e.t}) } } } });
  if(SF.cheer&&!RP){ const m=SF.men.slice().sort((a,b)=>Math.hypot(a.x-SF.cheer[0],a.z-SF.cheer[1])-Math.hypot(b.x-SF.cheer[0],b.z-SF.cheer[1]))[0]; M3.party={x:SF.cheer[0],z:SF.cheer[1],fill:m&&m.kit.fill,a:Math.min(1,(M3.party?M3.party.a:0)+dt*3)} } else if(M3.party){ M3.party.a-=dt*2.5; if(M3.party.a<=0||SF.key!==M3.partyK)M3.party=null } if(M3.party)M3.partyK=SF.key;
  const men=SF.men.map(q=>Object.assign({},q,{c:m3Kit(q.kit)})), raw=m3Ball(T), own=SF.own&&SF.by[SF.own]?SF.own:null; M3.pitching=!!(SF.hint&&SF.hint.pitch);
  men.forEach(q=>{ q.nd=9; if(K==="football")men.forEach(r=>{ if(r.kit.fill!==q.kit.fill)q.nd=Math.min(q.nd,Math.hypot(r.x-q.x,r.z-q.z)) }) });
  m3HeadInit(); M3.hz={}; M3.dyn.n=0; M3.cur=M3.dyn; const seen=M3.bst&&M3.bst.p?[raw?raw.x:M3.bst.p[0],M3.bst.p[1],raw?raw.z:M3.bst.p[2]]:raw?[raw.x,C.ball+raw.y,raw.z]:null; M3.bat=(men.find(q=>q.pose==="bat")||{kit:{}}).kit.fill||(K==="baseball"?M3.bat:null); men.forEach(q=>{ if(M3.camK==="party"&&M3.party&&M3.eye&&Math.hypot(q.x-M3.eye[0],q.z-M3.eye[2])<2.7&&Math.hypot(q.x-M3.party.x,q.z-M3.party.z)>0.6)return; m3Man(q,w,T,dt,seen,own) }); if(typeof m3Show==="function")m3Show(w,T,dt,seen,men,SF);
  const bl=m3BallAt(w,T,dt,own,men);
  if(bl){ const far=M3.eye?Math.hypot(bl[0]-M3.eye[0],bl[1]-M3.eye[1],bl[2]-M3.eye[2])*(M3.tan||0.24):0, r=Math.min(C.ball*(K==="baseball"?4:1.7),Math.max(C.ball,far*(K==="baseball"?0.0125:0.0135))), o=(SF.ball||{}).o||{}, k=o.kind, c=k==="puck"?[0.01,0.01,0.012]:m3Col(o.fill||"#FFFFFF"), pb=M3.pb||bl, v=m3Sub(bl,pb), sp=Math.hypot(v[0],v[1],v[2])/Math.max(0.008,dt); M3.pbv=sp; if(k==="puck")m3Seg([bl[0],0.05,bl[2]],0.055,[bl[0],0.05,bl[2]],0.055,c,0.3,[1,0,0],2); else m3BallAdd(M3.hz,k==="oval"?2:K==="basketball"?1:K==="baseball"?3:0,bl,r,v,sp,c,own?men.find(q=>q.id===own):null,T);
    M3.tr=M3.tr||[]; if(M3.tr.length&&Math.hypot(bl[0]-M3.tr[M3.tr.length-1][0],bl[2]-M3.tr[M3.tr.length-1][2])>8)M3.tr=[]; if(dt>0)M3.tr.push(bl.concat(T)); while(M3.tr.length&&T-M3.tr[0][3]>(K==="baseball"?0.42:0.28))M3.tr.shift(); M3.pb=bl }
  const cm=m3Cam(w,T,dt,men,bl); if(cm.cut)M3.camAt=T; M3.camK=cm.k; const eye=cm.eye, asp=W/H; M3.eye=eye; { const v=m3Norm([cm.at[0]-eye[0],0,cm.at[2]-eye[2]]); M3.vdir=v; M3.tan=Math.tan(cm.fov*Math.PI/360); M3.vw=Math.tan(cm.fov*Math.PI/360)*asp } if(typeof m3Hear==="function")m3Hear(w,T,bl,SF,RP); M3.zoomK=0.268/Math.tan(cm.fov*Math.PI/360); const V=m3Look_(eye,cm.at,[0,1,0]), VP=m3MM(m3Persp(cm.fov,asp,0.4,520),V), sky=m3Sky(w), sun=m3Norm(sky.sun);
  const sr=C.indoor?17:K==="baseball"?46:30, lc=[cm.at[0],0,cm.at[2]], LP=m3MM(m3Ortho(sr,1,200),m3Look_(m3Add(lc,m3Mul(sun,90)),lc,[0,0,-1]));
  const Rk=M3.q?0.65:1, cw=Math.round(W*dpr*Rk), chh=Math.round(H*dpr*Rk); if(M3.cv.width!==cw||M3.cv.height!==chh){ M3.cv.width=cw; M3.cv.height=chh }
  g.bindBuffer(g.ARRAY_BUFFER,M3.dyn.b); g.bufferData(g.ARRAY_BUFFER,M3.dyn.a.subarray(0,M3.dyn.n*16),g.DYNAMIC_DRAW); g.activeTexture(g.TEXTURE0); m3Tex(w.dc,w.dtex);
  const nt=m3Net(w,T,bl), segs=(P,mir)=>{ g.useProgram(P.p); if(P.u.uMir)g.uniform1f(P.u.uMir,mir||1); if(P.u.uNet){ g.uniform4fv(P.u.uNet,nt.p); g.uniform3fv(P.u.uNetD,nt.d) } [M3.stc,M3.dyn].forEach(Z=>{ if(!Z.n)return; g.bindVertexArray(Z.v); g.drawElementsInstanced(g.TRIANGLES,M3.seg.n,g.UNSIGNED_SHORT,0,Z.n) }) }, mesh=m=>{ g.bindVertexArray(m.v); g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_INT,0) };
  g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE); const shOn=(M3.q||0)<2;
  if(shOn){ g.bindFramebuffer(g.FRAMEBUFFER,M3.sh.f); g.viewport(0,0,M3.sh.N,M3.sh.N); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(M3.P.segD.p); g.uniformMatrix4fv(M3.P.segD.u.uVP,false,LP); segs(M3.P.segD); m3HeadUp(M3.hz); g.useProgram(M3H.D.p); g.uniformMatrix4fv(M3H.D.u.uVP,false,LP); m3HeadDraw(M3.hz,M3H.D,1) } else m3HeadUp(M3.hz);
  g.bindFramebuffer(g.FRAMEBUFFER,null); g.viewport(0,0,cw,chh); g.clearColor(0,0,0,1); g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const amb=sky.amb, fog=sky.fog, wet=!C.indoor&&typeof wxLiveNow==="function"&&(()=>{ const s=wxSkin(wxLiveNow()); return s&&s.fall==="rain" })(), refl=(M3.q?0:C.refl||0);
  const set=P=>{ g.useProgram(P.p); const u=P.u; if(u.uVP)g.uniformMatrix4fv(u.uVP,false,VP); if(u.uLP)g.uniformMatrix4fv(u.uLP,false,LP); if(u.uSun)g.uniform3fv(u.uSun,sun); if(u.uEye)g.uniform3fv(u.uEye,eye); if(u.uAmb)g.uniform3fv(u.uAmb,amb); if(u.uFog)g.uniform3fv(u.uFog,fog); if(u.uFogD)g.uniform1f(u.uFogD,sky.fogD); if(u.uSunC)g.uniform3fv(u.uSunC,sky.sunC); if(u.uShOn)g.uniform1f(u.uShOn,shOn?1:0); if(u.uSh){ g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D,M3.sh.t); g.uniform1i(u.uSh,3); g.activeTexture(g.TEXTURE0) } return u };
  let u=set(M3.P.sky); { const f=m3Norm(m3Sub(cm.at,eye)), rt=m3Norm(m3Cross(f,[0,1,0])), up=m3Cross(rt,f), tn=Math.tan(cm.fov*Math.PI/360); g.uniform3fv(u.uS0,sky.s0); g.uniform3fv(u.uS1,sky.s1); g.uniform3fv(u.uF,f); g.uniform3fv(u.uR,m3Mul(rt,tn*asp)); g.uniform3fv(u.uU,m3Mul(up,tn)); g.uniform3fv(u.uSd,sun); g.uniform3fv(u.uSunC,sky.sunC); g.uniform1f(u.uTm,(now%600000)/1000); g.uniform1f(u.uCl,C.indoor?0:sky.cl); g.uniform1f(u.uNt,C.indoor?0.4:sky.nt) } g.depthMask(false); g.bindVertexArray(M3.nv); g.drawArrays(g.TRIANGLES,0,3); g.depthMask(true);
  const heads=mir=>{ const u=set(M3H.P); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D,M3.nt); g.uniform1i(u.uNum,2); g.activeTexture(g.TEXTURE0); g.uniform1f(u.uClose,cm.k==="replay"?1:0); g.uniform1f(u.uTank,0); g.uniform3fv(u.uTrim,[0.8,0.8,0.8]); m3HeadDraw(M3.hz,M3H.P,mir) };
  if(refl){ set(M3.P.seg); segs(M3.P.seg,-1); heads(-1); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA) }
  u=set(M3.P.ground); g.uniform3fv(u.uG,m3Col(C.ground)); g.uniform1f(u.uRef,refl); g.uniform1f(u.uWet,wet?1:0); g.uniform1f(u.uTurf,C.indoor?0:1); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,w.dtex); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,w.tex); g.uniform1i(u.uT,0); g.uniform1i(u.uD,1); mesh(w.ground); g.disable(g.BLEND);
  u=set(M3.P.stand); g.uniform3fv(u.uH,m3Kit(w.kits[0]).shirt); g.uniform3fv(u.uA,m3Kit(w.kits[1]).shirt); g.uniform1f(u.uTime,(now%600000)/1000); { const ow=!!(M3.party&&w.kits[1]&&M3.party.fill===w.kits[1].fill); if(M3.party)M3.side=ow?1:0; else if((M3.hype||0)<0.5)M3.side=0; M3.hype=hlLerp(M3.hype||0,M3.party?1:Math.max(0.05,((typeof M3X!=="undefined"&&M3X.ex)||0)*0.85-0.08),Math.min(1,dt*(M3.party?5:1.6))); g.uniform1f(u.uSide,M3.side||0) } g.uniform1f(u.uHype,M3.hype); g.uniform1f(u.uGain,sky.gain); g.uniform1f(u.uLamp,sky.lamp); g.bindTexture(g.TEXTURE_2D,w.ads); g.uniform1i(u.uT,0); if(w.big){ g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D,w.scr); g.uniform1i(u.uT2,4); g.activeTexture(g.TEXTURE0); mesh(w.big) } mesh(w.stand); if(eye[2]<w.nearZ&&Math.abs(eye[0])<w.nearX)mesh(w.near);
  set(M3.P.seg); segs(M3.P.seg,1); heads(1);
  g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  if(w.glass){ set(M3.P.glass); g.depthMask(false); mesh(w.glass); g.depthMask(true) }
  g.bindVertexArray(null); x.drawImage(M3.cv,0,0,W,H);
  M3.stat={men:men.length,segs:M3.dyn.n,ball:!!bl,cam:cm.k,own,evs:M3.evs.length,dup:M3.dup||0,q:M3.q||0,ms:M3.ms};
  const pr=q=>{ const X=VP[0]*q[0]+VP[4]*q[1]+VP[8]*q[2]+VP[12], Y=VP[1]*q[0]+VP[5]*q[1]+VP[9]*q[2]+VP[13], Z=VP[3]*q[0]+VP[7]*q[1]+VP[11]*q[2]+VP[15]; return Z>0?[(X/Z*0.5+0.5)*W,(0.5-Y/Z*0.5)*H,Z]:null };
  // the ball's last moments
  if(M3.tr&&M3.tr.length>2&&!own){ const P=M3.tr.slice(0,-1).map(pr).filter(Boolean); x.save(); x.lineCap="butt"; for(let i=1;i<P.length;i++){ const a=i/P.length; x.strokeStyle=`rgba(255,255,255,${(K==="baseball"?0.6:0.3)*a})`; x.lineWidth=Math.min(W/90,Math.max(K==="baseball"?H/230*a:1,H/P[i][2]*C.ball*1.5*a)); x.beginPath(); x.moveTo(P[i-1][0],P[i-1][1]); x.lineTo(P[i][0],P[i][1]); x.stroke() } x.restore() }
  hlFinish(x,W,H); if(typeof wxPaintFall==="function"&&!C.indoor)wxPaintFall(x,W,H,(HL.wxT=(HL.wxT||0)+dt));
  // the names over the men nearest the play, then the bug, the ticker and the banner as they were
  const fs=Math.max(9,Math.round(W/72)), nr=men.filter(q=>q.head).map(q=>[bl?Math.hypot(q.x-bl[0],q.z-bl[2]):0,q]).sort((a,b)=>a[0]-b[0]), many=W<480?1:K==="baseball"?12:K==="football"?22:6; x.save(); x.textAlign="center"; x.textBaseline="bottom"; const used=[];
  nr.forEach(([d,q],i)=>{ const o=q.o, t=o.label||o.sub, big=!!o.label||o.hot||q.id===own; if((!t&&!o.hot&&o.legs==null&&!o.card)||(i>=many&&!big))return; const s=pr(q.head); if(!s||s[0]<8||s[0]>W-8||s[1]<20)return; if(used.some(r=>Math.abs(r[0]-s[0])<fs*3.4&&Math.abs(r[1]-s[1])<fs*1.1)&&!big)return; used.push(s); x.font=`${big?700:600} ${big?Math.round(fs*1.3):fs}px 'Barlow Condensed',Impact,sans-serif`; let y=s[1];
    if(o.legs!=null){ const bw=fs*2.4; x.fillStyle="rgba(0,0,0,.55)"; x.fillRect(s[0]-bw/2-1,y-4,bw+2,5); x.fillStyle=o.legs<60?"#FF6B5B":"#F4C95D"; x.fillRect(s[0]-bw/2,y-3,bw*Math.max(0.05,o.legs/100),3); y-=6 } if(o.card){ x.fillStyle=o.card; x.fillRect(s[0]+fs*1.2,y-fs*2.4,fs*0.9,fs*1.3) }
    if(big&&q.id===own||o.hot){ x.fillStyle="#F2D24B"; x.beginPath(); x.moveTo(s[0]-4,y-5); x.lineTo(s[0]+4,y-5); x.lineTo(s[0],y); x.closePath(); x.fill(); y-=6 } if(t){ x.lineWidth=3; x.strokeStyle="rgba(0,0,0,.65)"; x.strokeText(t,s[0],y); x.fillStyle=big?"#fff":"rgba(255,255,255,.82)"; x.fillText(t,s[0],y) } }); x.restore();
  if(RP){ const f1=Math.max(13,Math.round(W/46)); x.save(); x.font=`italic 700 ${f1}px 'Barlow Condensed',Impact,sans-serif`; const tw=x.measureText("REPLAY").width, nw=RP.nm?x.measureText(RP.nm).width+f1:0; x.textBaseline="middle"; x.fillStyle="#F2D24B"; x.fillRect(10,10,tw+f1,f1*1.7); x.fillStyle="rgba(8,10,16,.85)"; if(nw)x.fillRect(10+tw+f1,10,nw,f1*1.7); x.fillStyle="#14161C"; x.fillText("REPLAY",10+f1/2,10+f1*0.88); if(nw){ x.fillStyle="#fff"; x.fillText(RP.nm,10+tw+f1*1.5,10+f1*0.88) } x.restore() } else SF.hud.forEach(f=>f(x));
  // the wipe into a replay and out of it
  if(M3.wipe&&now-M3.wipe<420){ const u=(now-M3.wipe)/420, k0=m3Kit(w.kits[0]), s0=w.kits[0].fill, sk0=H*0.35; x.save(); [[s0,0],["#F2D24B",0.1],["#0B0E15",0.16]].forEach(([c,o])=>{ const a=(u*1.5-o)*(W+sk0*2)-sk0, b=a-W*(c===s0?1.1:0.3)*(1-u*0.4); x.fillStyle=c; x.globalAlpha=1; x.beginPath(); x.moveTo(b,H); x.lineTo(a,H); x.lineTo(a+sk0,0); x.lineTo(b+sk0,0); x.closePath(); x.fill() }); x.restore() } }
