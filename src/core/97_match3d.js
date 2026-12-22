/* ===== THE MATCH IN 3D =====
   Nothing here decides anything and nothing here knows a result. Every sport's drawing file already works out where its
   men and its ball are and hands them to hlPlayer, hlDot and hlBall. With the 3D view on, those three hand their spots
   to this file instead of painting discs; the scene is built from them and drawn with WebGL2 (no library: each game
   stays one file). What a sport paints straight onto the canvas (the line of scrimmage, a pass's path) lands on a clear
   sheet laid over the turf, so it reads as paint on the grass. The sport's own pitch() is the ground. The score bug,
   the ticker and the banners go over the picture as before. No WebGL2, or any error: the flat view, as it always was. */
const M3={ok:null,rec:false,gl:null,men:[],ball:null,hud:[],st:new Map(),cam:null,last:0,err:null,stat:{}};
const M3_SPORT={
  soccer:{len:105,wid:68,px:0.035,py:0.035,fov:27,cam:[0,25,58],fx:0.8,fz:0.35,tz:2,ground:"#1d5a2a",men:1.22,h:1.82,night:1,stand:[8,4],ball:0.17},
  football:{len:109.7,wid:48.8,px:0.02,py:0.06,fov:26,cam:[0,20,46],fx:1,fz:0.5,tz:1,ground:"#1f4f2b",men:1.18,h:1.88,night:1,stand:[9,4],ball:0.17,helmet:1,pads:1},
  basketball:{len:28.65,wid:15.24,px:0.03,py:0.05,fov:30,cam:[0,8.2,19],fx:0.62,fz:0.25,tz:0,ground:"#15181f",men:1.0,h:2.0,stand:[2.6,1.4],ball:0.13,refl:0.2,tank:1,indoor:1},
  hockey:{len:61,wid:26,px:0.03,py:0.06,fov:28,cam:[0,14.5,31],fx:0.8,fz:0.35,tz:0,ground:"#12161d",men:1.12,h:1.88,stand:[2.2,1.6],ball:0.1,refl:0.22,helmet:1,pads:0.5,skate:1,indoor:1},
  baseball:{fan:122/0.86,fov:30,cam:[0,15,30],fx:0.25,fz:0.3,tz:-22,ground:"#16241c",men:1.5,h:1.86,night:1,stand:[4,3],ball:0.16,cap:1}};
function m3Kind(){ return (typeof HL_SPORT!=="undefined"&&HL_SPORT&&HL_SPORT.m3)||null }
function m3On(){ if(!m3Kind()||M3.ok===false)return false; if(typeof S!=="undefined"&&S&&S.view3d==="off")return false;
  if(M3.ok===null){ try{ M3.ok=m3Init() }catch(e){ M3.ok=false; M3.err=String(e&&e.message||e) } } return M3.ok }

/* ---- small maths ---- */
const m3Sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], m3Add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], m3Mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  m3Dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], m3Cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  m3Norm=a=>{ const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l] };
function m3Persp(fov,asp,n,f){ const t=1/Math.tan(fov*Math.PI/360), o=new Float32Array(16); o[0]=t/asp; o[5]=t; o[10]=(f+n)/(n-f); o[11]=-1; o[14]=2*f*n/(n-f); return o }
function m3Ortho(r,n,f){ const o=new Float32Array(16); o[0]=1/r; o[5]=1/r; o[10]=2/(n-f); o[14]=(f+n)/(n-f); o[15]=1; return o }
function m3Look(e,c,u){ const z=m3Norm(m3Sub(e,c)), x=m3Norm(m3Cross(u,z)), y=m3Cross(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-m3Dot(x,e),-m3Dot(y,e),-m3Dot(z,e),1]) }
function m3MM(a,b){ const o=new Float32Array(16); for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]; return o }
const m3Col=h=>{ const c=hlRGB(h); return [Math.pow(c[0]/255,2.2),Math.pow(c[1]/255,2.2),Math.pow(c[2]/255,2.2)] };

/* ---- shaders ---- */
const M3_LIT=`
uniform vec3 uSun,uEye,uAmb,uFog; uniform float uFogD; uniform highp sampler2DShadow uSh; uniform float uShOn;
float shade(vec4 q,float ndl){ if(uShOn<.5)return 1.; vec3 p=q.xyz/q.w*.5+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
  float b=.0012+.002*(1.-ndl), s=0.; vec2 t=vec2(1.)/vec2(textureSize(uSh,0));
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(p.xy+vec2(i,j)*t*1.3,p.z-b)); return s/9.; }
vec3 tone(vec3 c){ c=c*(1.+c*.12)/(1.+c*.55); return pow(max(c,0.),vec3(1./2.2)); }
vec3 fog(vec3 c,vec3 p){ float d=length(p-uEye); return mix(c,uFog,1.-exp(-pow(d*uFogD,2.))); }`;
const M3_VS={
seg:`#version 300 es
layout(location=0) in vec3 aN; layout(location=1) in float aT; layout(location=2) in vec4 iA; layout(location=3) in vec4 iB; layout(location=4) in vec4 iC; layout(location=5) in vec4 iS;
uniform mat4 uVP,uLP; uniform float uMir; out vec3 vN,vP; out vec4 vC,vL;
void main(){ vec3 d=iB.xyz-iA.xyz; float L=length(d); vec3 Y=L>1e-5?d/L:vec3(0,1,0), X=iS.xyz-dot(iS.xyz,Y)*Y; float xl=length(X); X=xl>1e-4?X/xl:normalize(cross(Y,vec3(.3,.2,.9))); vec3 Z=cross(X,Y);
 float r=mix(iA.w,iB.w,aT); vec3 p=mix(iA.xyz,iB.xyz,aT)+(X*aN.x*iS.w+Y*aN.y+Z*aN.z)*r; vN=normalize(X*aN.x/iS.w+Y*aN.y+Z*aN.z); p.y*=uMir; vN.y*=uMir; vP=p; vC=iC; vL=uLP*vec4(p,1.); gl_Position=uVP*vec4(p,1.); }`,
mesh:`#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in float aK;
uniform mat4 uVP,uLP; out vec3 vN,vP; out vec2 vU; out float vK; out vec4 vL;
void main(){ vP=aP; vN=aN; vU=aU; vK=aK; vL=uLP*vec4(aP,1.); gl_Position=uVP*vec4(aP,1.); }`,
num:`#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; layout(location=2) in vec3 aC; layout(location=3) in vec3 aN; uniform mat4 uVP; out vec2 vU; out vec3 vC,vN;
void main(){ vU=aU; vC=aC; vN=aN; gl_Position=uVP*vec4(aP,1.); }`,
sky:`#version 300 es
out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,.99999,1.); }`};
const M3_FS={
seg:`#version 300 es
precision highp float; in vec3 vN,vP; in vec4 vC,vL; out vec4 o; ${M3_LIT}
void main(){ vec3 N=normalize(vN),V=normalize(uEye-vP); float nl=dot(N,uSun),d=max(nl,0.),s=shade(vL,d);
 vec3 H=normalize(uSun+V); float sp=pow(max(dot(N,H),0.),mix(12.,90.,vC.a))*vC.a*1.6, rim=pow(1.-max(dot(N,V),0.),3.)*.35;
 vec3 amb=uAmb*(.55+.45*N.y)+vec3(.05,.07,.04)*max(-N.y,0.); vec3 c=vC.rgb*(amb+vec3(1.5,1.42,1.28)*d*s)+vec3(sp*s)+uAmb*rim*(.25+vC.rgb); o=vec4(tone(fog(c,vP)),1.); }`,
depth:`#version 300 es
precision highp float; out vec4 o; void main(){ o=vec4(1.); }`,
ground:`#version 300 es
precision highp float; in vec3 vN,vP; in vec2 vU; in float vK; in vec4 vL; out vec4 o; uniform sampler2D uT,uD; uniform vec3 uG; uniform float uRef,uTurf; ${M3_LIT}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ bool in_=vU.x>0.&&vU.x<1.&&vU.y>0.&&vU.y<1.; vec3 b=in_?pow(texture(uT,vU).rgb,vec3(2.2)):uG; vec4 d=in_?texture(uD,vU):vec4(0.);
 float dist=length(vP-uEye); if(uTurf>.5){ float g=n(vP.xz*vec2(9.,26.))*.6+n(vP.xz*3.)*.4; b*=mix(1.,.72+.56*g,clamp(1.-dist/70.,0.,1.)*.8)*(.93+.14*n(vP.xz*.35)); }
 b=mix(b,pow(d.rgb/max(d.a,.001),vec3(2.2)),d.a); vec3 V=normalize(uEye-vP); float s=shade(vL,1.), fr=pow(1.-max(V.y,0.),4.);
 vec3 H=normalize(uSun+V); float sp=uRef>0.?pow(max(H.y,0.),180.)*.9:0.;
 vec3 c=b*(uAmb*.95+vec3(1.5,1.42,1.28)*uSun.y*mix(.28,1.,s))+sp; o=vec4(tone(fog(c,vP)),1.-uRef*(.55+.9*fr)*(in_?1.:.2)); }`,
stand:`#version 300 es
precision highp float; in vec3 vN,vP; in vec2 vU; in float vK; in vec4 vL; out vec4 o; uniform vec3 uH,uA; uniform float uTime,uHype; uniform sampler2D uT; ${M3_LIT}
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){ vec3 c; if(vK<.5){ vec2 g=vU/vec2(.62,.95); vec2 id=floor(g); float r=h(id),r2=h(id+7.3); vec2 f=fract(g)-vec2(.5,0.);
  float up=uHype*(.5+.5*sin(uTime*(7.+4.*r)+r2*6.3))*.3; f.y-=up; float px=max(fwidth(g.x),fwidth(g.y));
  vec3 cl=r<.42?uH:r<.52?uA:r<.66?vec3(.62):r<.76?vec3(.05,.06,.09):r<.86?vec3(.32,.04,.04):r<.93?vec3(.05,.1,.28):vec3(.6,.42,.12); cl*=.55+.6*r2;
  vec3 sk=mix(vec3(.55,.33,.2),vec3(.16,.08,.045),h(id+3.1)); vec3 st=vec3(.018,.022,.032)*(1.+step(.9,fract(g.y))*1.5);
  float body=smoothstep(.36,.30,abs(f.x))*step(0.,f.y)*smoothstep(.52,.46,f.y), hd=smoothstep(.17,.13,length((f-vec2(0.,.62))*vec2(1.,.85)));
  float arm=uHype>.2&&r2>.35?smoothstep(.07,.04,abs(abs(f.x)-.3))*step(.35,f.y)*step(f.y,.85):0.;
  if(r>.93&&r2>.5){ body=0.; hd=0.; arm=0.; } vec3 near=mix(mix(st,cl,body),sk,max(hd,arm)); vec3 far=mix(st,cl,.5)*.8+sk*.08; c=mix(near,far,smoothstep(.35,1.1,px));
  c*=.42+.3*h(id*.37)+.35*clamp(1.-vU.y/30.,0.,1.); }
 else if(vK<1.5){ c=vec3(.045,.05,.065)*(.7+.5*max(dot(normalize(vN),uSun),0.)); }
 else if(vK<2.5){ c=pow(texture(uT,vec2(vU.x,1.-vU.y)).rgb,vec3(2.2))*1.25; }
 else { c=vec3(3.2,3.1,2.8); }
 o=vec4(tone(fog(c,vP)),1.); }`,
glass:`#version 300 es
precision highp float; in vec3 vN,vP; in vec2 vU; in float vK; in vec4 vL; out vec4 o; ${M3_LIT}
void main(){ vec3 V=normalize(uEye-vP); float f=pow(1.-abs(dot(normalize(vN),V)),3.); o=vec4(vec3(.75,.85,.95),.05+.22*f); }`,
num:`#version 300 es
precision highp float; in vec2 vU; in vec3 vC,vN; out vec4 o; uniform sampler2D uT; uniform vec3 uSun,uAmb;
void main(){ float a=texture(uT,vU).a; if(a<.35)discard; float d=max(dot(normalize(vN),uSun),0.); o=vec4(pow(vC*(uAmb+1.1*d)*.8,vec3(1./2.2)),smoothstep(.35,.6,a)); }`,
sky:`#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform vec3 uS0,uS1; void main(){ o=vec4(pow(mix(uS0,uS1,smoothstep(.45,1.,vU.y)),vec3(1./2.2)),1.); }`};

function m3Prog(vs,fs){ const g=M3.gl, p=g.createProgram(); [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]].forEach(([k,s])=>{ const h=g.createShader(k); g.shaderSource(h,s); g.compileShader(h);
    if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error("shader: "+g.getShaderInfoLog(h)); g.attachShader(p,h) });
  g.linkProgram(p); if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error("link: "+g.getProgramInfoLog(p));
  const u={}, n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS); for(let i=0;i<n;i++){ const a=g.getActiveUniform(p,i); u[a.name]=g.getUniformLocation(p,a.name) } return {p,u} }
function m3Init(){
  if(typeof document==="undefined"||!document.createElement)return false; const c=document.createElement("canvas"); if(!c||!c.getContext)return false;
  const g=c.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance"}); if(!g)return false;
  c.addEventListener("webglcontextlost",e=>{ e.preventDefault(); M3.ok=false }); c.addEventListener("webglcontextrestored",()=>{ M3.ok=null; M3.world=null });
  M3.gl=g; M3.cv=c; M3.P={seg:m3Prog(M3_VS.seg,M3_FS.seg),segD:m3Prog(M3_VS.seg,M3_FS.depth),ground:m3Prog(M3_VS.mesh,M3_FS.ground),stand:m3Prog(M3_VS.mesh,M3_FS.stand),glass:m3Prog(M3_VS.mesh,M3_FS.glass),num:m3Prog(M3_VS.num,M3_FS.num),sky:m3Prog(M3_VS.sky,M3_FS.sky)};
  // one round-ended limb, stretched between two points by the vertex shader
  const V=[], I=[], n=14, R=[[-90,0],[-60,0],[-30,0],[0,0],[0,1],[30,1],[60,1],[90,1]];
  R.forEach(([d,t])=>{ for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2, e=d*Math.PI/180; V.push(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e),t) } });
  for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){ const a=r*(n+1)+i, b=a+n+1; I.push(a,b,a+1,a+1,b,b+1) }
  M3.seg={n:I.length}; const buf=(k,d)=>{ const b=g.createBuffer(); g.bindBuffer(k,b); g.bufferData(k,d,g.STATIC_DRAW); return b };
  const vao=ib=>{ const v=g.createVertexArray(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER,M3.seg.vb); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,3,g.FLOAT,false,16,0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1,1,g.FLOAT,false,16,12);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,M3.seg.eb); g.bindBuffer(g.ARRAY_BUFFER,ib); for(let i=0;i<4;i++){ g.enableVertexAttribArray(2+i); g.vertexAttribPointer(2+i,4,g.FLOAT,false,64,i*16); g.vertexAttribDivisor(2+i,1) } g.bindVertexArray(null); return v };
  M3.seg.vb=buf(g.ARRAY_BUFFER,new Float32Array(V)); g.bindVertexArray(null); M3.seg.eb=buf(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I));
  M3.dyn={b:g.createBuffer(),a:new Float32Array(16*1600),n:0}; M3.dyn.v=vao(M3.dyn.b); M3.stc={b:g.createBuffer(),a:[],n:0}; M3.stc.v=vao(M3.stc.b);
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
  const K=m3Kind(), C=M3_SPORT[K], g0=(typeof live!=="undefined"&&live&&live.g)||null, key=K+"|"+W+"x"+H+"|"+(g0?g0.home+"|"+g0.away:""); if(M3.world&&M3.world.key===key)return M3.world;
  const mx=C.fan?C.fan/H:C.len/(W*(1-2*C.px)), my=C.fan?C.fan/H:C.wid/(H*(1-2*C.py)), w={key,K,C,mx,my,W,H,Ww:W*mx,Hw:H*my,oz:C.fan?H*0.9*my:H*my/2};
  w.at=(px,py)=>[(px-W/2)*mx,0,py*my-w.oz]; const g=M3.gl;
  // the painted surface, sharp
  const big=Math.min(4096,g.getParameter(g.MAX_TEXTURE_SIZE)), kx=big/W, c=document.createElement("canvas"); c.width=big; c.height=Math.round(H*kx); const x=c.getContext("2d"); x.setTransform(kx,0,0,kx,0,0); HL_SPORT.pitch(x,W,H);
  w.tex=m3Tex(c,M3.world&&M3.world.tex); w.dc=document.createElement("canvas"); w.dk=Math.min(2,1600/W); w.dc.width=Math.round(W*w.dk); w.dc.height=Math.round(H*w.dk); w.dx=w.dc.getContext("2d"); w.dtex=M3.world&&M3.world.dtex||g.createTexture();
  const gm=m3Mesh(), E=160, uv=(X,Z)=>[X/w.Ww+0.5,(Z+w.oz)/w.Hw]; m3Quad(gm,[[-E,0,-E],[-E,0,E],[E,0,E],[E,0,-E]],[0,1,0],[uv(-E,-E),uv(-E,E),uv(E,E),uv(E,-E)],0); w.ground=m3Up(gm);
  // the stands: a profile swept round the field, open on the camera's side
  const loop=[], hx=C.fan?0:C.len/2+C.stand[0], hz=C.fan?0:C.wid/2+C.stand[1];
  if(C.fan){ const R=122+C.stand[0]; for(let i=0;i<=40;i++){ const a=-Math.PI/2-0.86+i/40*1.72; loop.push([Math.cos(a)*R,Math.sin(a)*R,Math.cos(a),Math.sin(a)]) } }
  else { const r=K==="hockey"?8.5:C.indoor?3:10, ar=(cx,cz,a0,a1)=>{ for(let i=0;i<=8;i++){ const a=a0+(a1-a0)*i/8; loop.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)]) } };
    loop.push([-hx,hz*0.7,-1,0]); ar(-hx+r,-hz+r,Math.PI,Math.PI*1.5); ar(hx-r,-hz+r,Math.PI*1.5,Math.PI*2); loop.push([hx,hz*0.7,1,0]) }
  const s=C.indoor?0.62:1, prof=[[0,0,1.1*s+0.2,1],[0.01,1.1*s+0.2,1.1*s+0.2,1]], sm=m3Mesh(), sweep=(d0,y0,d1,y1,k,vs)=>{ let u=0; for(let i=0;i<loop.length-1;i++){ const a=loop[i], b=loop[i+1], p=(q,d,y)=>[q[0]+q[2]*d,y,q[1]+q[3]*d], du=Math.hypot(b[0]-a[0],b[1]-a[1])+0.001, L=Math.hypot(d1-d0,y1-y0);
      const A=p(a,d0,y0),B=p(b,d0,y0),D=p(b,d1,y1),E2=p(a,d1,y1); m3Quad(sm,[A,B,D,E2],m3Norm(m3Cross(m3Sub(E2,A),m3Sub(B,A))),k===2?[[u/14,0],[(u+du)/14,0],[(u+du)/14,1],[u/14,1]]:[[u,vs||0],[u+du,vs||0],[u+du,(vs||0)+L],[u,(vs||0)+L]],k); u+=du } };
  if(K!=="hockey"&&K!=="baseball")sweep(-1.2,0,-1.2,0.95,2); if(K==="baseball")sweep(-3.6,0,-3.6,3.2,1);
  sweep(0,0,0,1.6*s,1); sweep(0,1.6*s,20*s,12*s,0); sweep(20*s,12*s,20*s,15.5*s,1); sweep(20*s,15.5*s,36*s,28*s,0,40); sweep(36*s,28*s,36*s,34*s,1); if(!C.indoor){ sweep(36*s,34*s,24*s,36*s,1); sweep(24.2*s,35.2*s,24*s,36.2*s,3) } else sweep(35.8*s,30*s,35.8*s,30.6*s,3);
  w.stand=m3Up(sm);
  if(K==="hockey"){ const gl=m3Mesh(), hold=sm; const rx=C.len/2+0.15, rz=C.wid/2+0.15, rr=8.5, P=[]; [[-1,-1,2],[1,-1,3],[1,1,0],[-1,1,1]].forEach(([a,b,q])=>{ for(let i=0;i<=8;i++){ const t=q*Math.PI/2+i/8*Math.PI/2; P.push([a*(rx-rr)+Math.cos(t)*rr,b*(rz-rr)+Math.sin(t)*rr]) } }); P.push(P[0]); w.rink=P;
    for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1], N=m3Norm([a[0]+b[0],0,a[1]+b[1]]); m3Quad(gl,[[a[0],1.1,a[1]],[b[0],1.1,b[1]],[b[0],2.7,b[1]],[a[0],2.7,a[1]]],N,[[0,0],[1,0],[1,1],[0,1]],0) } w.glass=m3Up(gl) }
  // the boards round the pitch: the two clubs' names
  const kt=g0?hlKits(g0.home,g0.away):[{fill:"#2B4C7E"},{fill:"#8A2B2B"}]; w.kits=kt; const ac=document.createElement("canvas"); ac.width=1024; ac.height=64; const ax=ac.getContext("2d"), nm=g0?[g0.home,"COACH",g0.away,"BOTT'S BOTS"]:["COACH","BOTT'S BOTS","COACH","BOTT'S BOTS"];
  nm.forEach((t,i)=>{ ax.fillStyle=i===0?kt[0].fill:i===2?kt[1].fill:"#0E1424"; ax.fillRect(i*256,0,256,64); ax.fillStyle=i%2?"#F4C95D":hlLum(ax.fillStyle)>0.45?"#14161C":"#fff"; ax.font="800 40px 'Barlow Condensed',Impact,sans-serif"; ax.textAlign="center"; ax.textBaseline="middle"; ax.fillText(String(t).toUpperCase(),i*256+128,35,236) }); w.ads=m3Tex(ac,M3.world&&M3.world.ads,true);
  // the goals, hoops, posts
  M3.stc.a=[]; M3.cur=M3.stc; m3Props(K,C,w); g.bindBuffer(g.ARRAY_BUFFER,M3.stc.b); g.bufferData(g.ARRAY_BUFFER,new Float32Array(M3.stc.a),g.STATIC_DRAW); M3.stc.n=M3.stc.a.length/16;
  M3.st.clear(); M3.cam=null; return M3.world=w }
function m3Seg(a,ra,b,rb,c,gl,sd,wd){ const T=M3.cur, q=[a[0],a[1],a[2],ra,b[0],b[1],b[2],rb,c[0],c[1],c[2],gl||0,sd?sd[0]:0.3,sd?sd[1]:0.1,sd?sd[2]:0.9,wd||1]; if(T===M3.stc){ for(let i=0;i<16;i++)T.a.push(q[i]); return } if((T.n+1)*16>T.a.length)return; T.a.set(q,T.n*16); T.n++ }
function m3Props(K,C,w){
  const wh=[0.85,0.85,0.85], net=[0.5,0.52,0.55], bar=(a,b,r,c,g)=>m3Seg(a,r,b,r,c||wh,g==null?0.4:g);
  const goal=(gx,sd,hw,h,d,r,c,dn)=>{ bar([gx,0,-hw],[gx,h,-hw],r,c); bar([gx,0,hw],[gx,h,hw],r,c); bar([gx,h,-hw],[gx,h,hw],r,c); const bx=gx+sd*d, tx=gx+sd*d*0.45;
    [-hw,hw].forEach(z=>{ bar([gx,h,z],[tx,h,z],r*0.5,net); bar([tx,h,z],[bx,0,z],r*0.5,net) }); bar([bx,0,-hw],[bx,0,hw],r*0.5,net);
    const nz=Math.round(hw*2/dn), ny=Math.round(h/dn); for(let i=0;i<=nz;i++){ const z=-hw+2*hw*i/nz; bar([gx,h,z],[tx,h,z],0.012,net,0); bar([tx,h,z],[bx,0,z],0.012,net,0) } for(let j=1;j<ny;j++){ const u=j/ny, X=hlLerp(tx,bx,u), y=h*(1-u); bar([X,y,-hw],[X,y,hw],0.012,net,0); [-hw,hw].forEach(z=>bar([gx,y,z],[X,y,z],0.012,net,0)) } };
  if(K==="soccer")[-1,1].forEach(s=>{ goal(s*C.len/2,s,C.wid*0.054,2.6,2.4,0.075,null,0.42); [-1,1].forEach(z=>{ bar([s*C.len/2,0,z*C.wid/2],[s*C.len/2,1.5,z*C.wid/2],0.03,[0.8,0.8,0.2]); m3Seg([s*C.len/2+0.05,1.4,z*C.wid/2],0.16,[s*C.len/2+0.45,1.32,z*C.wid/2],0.04,[0.8,0.45,0.02],0,[0,1,0],0.8) }) });
  if(K==="hockey"){ [-1,1].forEach(s=>goal(s*(0.91-0.5)*C.len,s,C.wid*0.036,1.25,1.0,0.045,[0.7,0.02,0.03],0.2)); const P=w.rink; for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1]; m3Seg([a[0],0.55,a[1]],0.55,[b[0],0.55,b[1]],0.55,[0.82,0.84,0.88],0.3,[0,0,0],1) } for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1]; bar([a[0],1.12,a[1]],[b[0],1.12,b[1]],0.07,[0.03,0.08,0.3]); bar([a[0],0.12,a[1]],[b[0],0.12,b[1]],0.13,[0.75,0.5,0.03]) } }
  if(K==="football")[-1,1].forEach(s=>{ const x=s*C.len/2, y=[0.8,0.55,0.03]; bar([x+s*1.6,0,0],[x+s*1.6,2.2,0],0.13,y); bar([x+s*1.6,2.2,0],[x,3.05,0],0.12,y); bar([x,3.05,-2.82],[x,3.05,2.82],0.09,y); [-1,1].forEach(z=>bar([x,3.05,z*2.82],[x,11,z*2.82],0.07,y)); [-1,1].forEach(z=>[0,9.14].forEach(d=>m3Seg([x-s*d,0.05,z*C.wid/2],0.09,[x-s*d,0.4,z*C.wid/2],0.07,[0.9,0.2,0.02],0))) });
  if(K==="basketball")[-1,1].forEach(s=>{ const rx=s*(0.945-0.5)*C.len, bx=rx+s*0.42, or=[0.85,0.16,0.03]; for(let i=0;i<14;i++){ const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2, r=0.25; bar([rx+Math.cos(a)*r,3.05,Math.sin(a)*r],[rx+Math.cos(b)*r,3.05,Math.sin(b)*r],0.02,or); bar([rx+Math.cos(a)*r,3.05,Math.sin(a)*r],[rx+Math.cos(b)*r*0.6,2.6,Math.sin(b)*r*0.6],0.008,wh); bar([rx+Math.cos(b)*r,3.05,Math.sin(b)*r],[rx+Math.cos(a)*r*0.6,2.6,Math.sin(a)*r*0.6],0.008,wh) }
      const B=0.91; [[2.9],[3.95]].forEach(([y])=>bar([bx,y,-B],[bx,y,B],0.03)); [-B,B].forEach(z=>bar([bx,2.9,z],[bx,3.95,z],0.03)); bar([bx,3.05,-0.3],[bx,3.05,0.3],0.018,or); bar([bx,3.5,-0.3],[bx,3.5,0.3],0.018,or); [-0.3,0.3].forEach(z=>bar([bx,3.05,z],[bx,3.5,z],0.018,or));
      bar([bx+s*0.05,3.2,0],[bx+s*1.5,3.0,0],0.07,[0.06,0.07,0.1]); bar([bx+s*1.5,3.0,0],[bx+s*2.2,0.4,0],0.12,[0.06,0.07,0.1]); m3Seg([bx+s*2.2,0.4,-0.35],0.4,[bx+s*2.2,0.4,0.35],0.4,[0.05,0.06,0.1],0.2) });
  if(K==="baseball"){ [-1,1].forEach(s=>{ const a=-Math.PI/2+s*0.82, x=Math.cos(a)*122, z=Math.sin(a)*122; bar([x,0,z],[x,14,z],0.16,[0.85,0.6,0.03]) }); }
}

/* ---- the men ---- */
const M3_SKIN=["#F0C8A6","#D9A57C","#B07A50","#8A5A38","#5E3B25","#43291A"].map(h=>null);
function m3Skin(h){ if(!M3_SKIN[0])["#EFC4A0","#D9A57C","#B47C52","#8C5A38","#603C26","#452B1C"].forEach((c,i)=>{ M3_SKIN[i]=m3Col(c) }); return M3_SKIN[h%6] }
function m3Man(q,w,dt,ball){
  const C=w.C, p=w.at(q.px,q.py), o=q.o||{}, id=q.kit.fill+"|"+(o.num!=null?o.num:"i"+q.i); let s=M3.st.get(id); const far=s?Math.hypot(p[0]-s.x,p[2]-s.z):0;
  if(!s||far>7||M3.fr-s.fr>30){ s={x:p[0],z:p[2],vx:0,vz:0,ang:null,ph:strHash(id)%7,h:strHash(id)>>>0,fr:M3.fr}; M3.st.set(id,s) }
  if(dt>0){ const k=Math.min(1,dt*9); s.vx+=((p[0]-s.x)/dt-s.vx)*k; s.vz+=((p[2]-s.z)/dt-s.vz)*k } s.x=p[0]; s.z=p[2]; s.fr=M3.fr;
  const sp=Math.hypot(s.vx,s.vz), face=o.dir!=null?o.dir:ball?Math.atan2(ball[2]-p[2],ball[0]-p[0]):0, want=sp>1.6?Math.atan2(s.vz,s.vx):face;
  if(s.ang==null)s.ang=want; else { let d=(want-s.ang)%(Math.PI*2); if(d>Math.PI)d-=Math.PI*2; if(d<-Math.PI)d+=Math.PI*2; s.ang+=d*Math.min(1,dt*8) }
  const v=Math.min(9,sp), cyc=1.25+0.33*v; s.ph+=Math.PI*2*Math.min(4,sp/cyc)*dt; const Q=Math.min(1,v/7), mv=Math.min(1,v/1.2);
  const k=C.h/1.85*C.men*(0.96+(s.h%9)*0.01), ca=Math.cos(s.ang), sa=Math.sin(s.ang); let F=[ca,0,sa], R=[-sa,0,ca], U=[0,1,0], base=[p[0],0,p[2]];
  if(o.dive){ const a=o.dive.ang, e=o.dive.k*1.35, D=[Math.cos(a),0,Math.sin(a)]; U=[D[0]*Math.sin(e),Math.cos(e),D[2]*Math.sin(e)]; R=m3Norm(m3Cross(F,U)); F=m3Norm(m3Cross(U,R)); base[1]=0.35*o.dive.k*k }
  const A=mv*(0.42+0.62*Q), sk=!!C.skate, lean=(sk?0.42:0.07)+0.26*Q, J={}, legs=[-1,1].map(d=>{ const ph=s.ph*(sk?0.5:1)+(d>0?0:Math.PI), th=Math.sin(ph)*A*(sk?0.7:1)+0.12*Q+(sk?0.25:0), kn=0.1+mv*(0.35+1.35*Q)*Math.max(0,Math.cos(ph+0.35))*(sk?0.55:1)+(sk?0.45:0), a=th, b=th-kn, sp2=sk?Math.max(0,-Math.sin(ph))*mv*0.35:0;
    const hip=[0,d*0.1,0], knee=[Math.sin(a)*0.44,d*(0.11+sp2*0.4),-Math.cos(a)*0.44], ank=[knee[0]+Math.sin(b)*0.43,d*(0.11+sp2),knee[2]-Math.cos(b)*0.43]; return {d,hip,knee,ank,b} });
  const low=Math.min(legs[0].ank[2],legs[1].ank[2]), hop=mv*Q*0.05*Math.abs(Math.cos(s.ph)), hy=-low+0.075+(sk?0:hop);
  const T=(f,r,u)=>[base[0]+(F[0]*f+R[0]*r+U[0]*u)*k, base[1]+(F[1]*f+R[1]*r+U[1]*u)*k, base[2]+(F[2]*f+R[2]*r+U[2]*u)*k], G=(a,ra,b,rb,c,gl,wd)=>m3Seg(a,ra*k,b,rb*k,c,gl,R,wd);
  const shirt=q.c.shirt, trim=q.c.trim, sc=m3Skin(s.h>>>3), K=w.K, pad=C.pads||0, pants=K==="soccer"?q.c.short:K==="basketball"?shirt:K==="hockey"?q.c.dark:K==="football"?q.c.pant:q.c.pant, sock=K==="basketball"?sc:K==="baseball"?q.c.dark:shirt, shoe=K==="basketball"||K==="soccer"?[0.7,0.7,0.72]:[0.02,0.02,0.025];
  const pel=T(0,0,hy), ch=T(Math.sin(lean)*0.44,0,hy+Math.cos(lean)*0.44), ny=hy+Math.cos(lean)*0.56, nf=Math.sin(lean)*0.56;
  legs.forEach(L=>{ const H=T(0,L.d*0.1,hy-0.02), Kn=T(L.knee[0],L.knee[1],hy+L.knee[2]), An=T(L.ank[0],L.ank[1],hy+L.ank[2]), mid=K==="soccer"||K==="basketball"?0.72:1, M=[hlLerp(H[0],Kn[0],mid),hlLerp(H[1],Kn[1],mid),hlLerp(H[2],Kn[2],mid)];
    G(H,0.105+pad*0.02,M,mid<1?0.1:0.078,pants,0.05); if(mid<1)G(M,0.07,Kn,0.06,sc,0.15); const lo=0.055+(sk?0.035:pad*0.012); G(Kn,lo+0.008,[hlLerp(Kn[0],An[0],0.35),hlLerp(Kn[1],An[1],0.35),hlLerp(Kn[2],An[2],0.35)],lo+0.012,sock,0.08); G([hlLerp(Kn[0],An[0],0.35),hlLerp(Kn[1],An[1],0.35),hlLerp(Kn[2],An[2],0.35)],lo+0.012,An,0.042+(sk?0.02:0),sock,0.08);
    const to=T(L.ank[0]+0.17*Math.cos(Math.max(-0.9,Math.min(0.2,L.b*0.5))),L.ank[1],hy+L.ank[2]-0.035-0.1*Math.max(0,-Math.sin(L.b*0.5))); G(An,0.05,to,0.04,shoe,0.3); if(sk)G([An[0],0.02,An[2]],0.018,[to[0],0.02,to[2]],0.018,[0.6,0.65,0.7],0.9) });
  G(pel,0.125,T(Math.sin(lean)*0.12,0,hy+0.12),0.125,pants,0.05,1.25); G(T(Math.sin(lean)*0.1,0,hy+0.1),0.115,T(Math.sin(lean)*0.38,0,hy+Math.cos(lean)*0.38),0.125+pad*0.035,shirt,0.06,1.42+pad*0.25);
  const sw=0.185+pad*0.05, bare=!!C.tank; [-1,1].forEach(d=>{ const ph=s.ph*(sk?0.5:1)+(d>0?Math.PI:0), ua=Math.sin(ph)*A*0.75+(sk?0.7:0.05), fa=ua+0.35+1.15*Q+(sk?0.5:0), S0=T(Math.sin(lean)*0.47,d*sw,hy+Math.cos(lean)*0.47), E=T(Math.sin(lean)*0.47+Math.sin(ua)*0.28,d*(sw+0.06),hy+Math.cos(lean)*0.47-Math.cos(ua)*0.28), Hd=T(Math.sin(lean)*0.47+Math.sin(ua)*0.28+Math.sin(fa)*0.26,d*(sw+0.01),hy+Math.cos(lean)*0.47-Math.cos(ua)*0.28-Math.cos(fa)*0.26);
    if(pad)G(S0,0.085+pad*0.045,S0,0.085+pad*0.045,shirt,0.1,1.1); const m=[hlLerp(S0[0],E[0],0.6),hlLerp(S0[1],E[1],0.6),hlLerp(S0[2],E[2],0.6)]; if(bare){ G(S0,0.066,E,0.05,sc,0.15) } else if(K==="hockey"){ G(S0,0.075,E,0.068,shirt,0.06) } else { G(S0,0.07,m,0.066,shirt,0.06); G(m,0.052,E,0.046,sc,0.15) }
    G(E,K==="hockey"?0.07:0.046,Hd,K==="hockey"?0.06:0.036,K==="hockey"?shirt:sc,0.15); G(Hd,K==="hockey"?0.075:0.043,Hd,K==="hockey"?0.075:0.043,K==="hockey"?q.c.dark:sc,0.15); if(d>0)J.hand=Hd });
  const hd=T(nf+0.04,0,ny+0.17), nk=T(nf,0,ny+0.02); G(T(Math.sin(lean)*0.46,0,hy+Math.cos(lean)*0.46),0.06,nk,0.055,sc,0.1); const top=T(nf+0.045,0,ny+0.205);
  if(C.helmet){ const hr=K==="football"?0.142:0.128; G(hd,hr*0.92,top,hr,q.c.lid,0.75); if(K==="football"){ G(T(nf+0.15,0,ny+0.13),0.06,T(nf+0.15,0,ny+0.16),0.06,sc,0.1); [0.085,0.13].forEach(u=>[-1,1].forEach(d=>G(T(nf+0.08,d*0.12,ny+u+0.02),0.012,T(nf+0.2,d*0.03,ny+u),0.012,trim,0.5))); G(T(nf+0.2,-0.03,ny+0.13),0.012,T(nf+0.2,0.03,ny+0.13),0.012,trim,0.5); G(T(nf-0.08,0,ny+0.3),0.03,T(nf+0.12,0,ny+0.32),0.03,trim,0.5) } else G(T(nf+0.09,0,ny+0.13),0.075,T(nf+0.08,0,ny+0.18),0.08,sc,0.15) }
  else { G(T(nf+0.05,0,ny+0.12),0.082,T(nf+0.035,0,ny+0.2),0.1,sc,0.18); if(C.cap){ G(T(nf+0.02,0,ny+0.225),0.108,T(nf+0.02,0,ny+0.25),0.1,q.c.lid,0.1); G(T(nf+0.1,0,ny+0.22),0.06,T(nf+0.17,0,ny+0.215),0.05,q.c.lid,0.1,1.4) } else { const hc=[[0.01,0.008,0.006],[0.03,0.015,0.008],[0.12,0.06,0.025],[0.35,0.2,0.07]][(s.h>>>7)%4]; if((s.h>>>11)%7)G(T(nf+0.005,0,ny+0.205),0.104,T(nf+0.01,0,ny+0.225),0.1,hc,0.2) } }
  if(K==="hockey"&&o.stick){ const t=w.at(o.stick[0],o.stick[1]), dx=t[0]-p[0], dz=t[2]-p[2], dd=Math.hypot(dx,dz)||1, L=Math.min(dd,1.45*k), hs=(o.hand||1)<0?-1:1, a=dd<1.7*k?Math.atan2(dz,dx):s.ang+hs*0.5, E=[p[0]+Math.cos(a)*L,0.05,p[2]+Math.sin(a)*L]; m3Seg(J.hand,0.022*k,E,0.02*k,[0.05,0.045,0.04],0.4); m3Seg(E,0.035*k,[E[0]+Math.cos(a+hs*1.2)*0.3,0.05,E[2]+Math.sin(a+hs*1.2)*0.3],0.03*k,[0.015,0.015,0.015],0.2) }
  q.head=[top[0],top[1]+0.3*k,top[2]]; q.w=p;
  if(o.num!=null&&+o.num<100&&!o.dive){ const n=+o.num, u0=(n%10)/10, v0=Math.floor(n/10)/10, m=0.012, z=0.14*k*(1+pad*0.2); [-1,1].forEach(d=>{ const dep=(0.128+pad*0.04), cf=Math.sin(lean)*0.33, cu=hy+Math.cos(lean)*0.33, c0=T(cf+d*dep*Math.cos(lean),0,cu-d*dep*Math.sin(lean)), rx=m3Mul(R,-d*z), up=m3Mul(m3Norm([F[0]*Math.sin(lean),Math.cos(lean),F[2]*Math.sin(lean)]),z), N=m3Mul(F,d), P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[c0[0]+rx[0]*a+up[0]*b,c0[1]+rx[1]*a+up[1]*b,c0[2]+rx[2]*a+up[2]*b]), UV=[[u0+m,v0+0.1-m],[u0+0.1-m,v0+0.1-m],[u0+0.1-m,v0+m],[u0+m,v0+m]]; [0,1,2,0,2,3].forEach(i=>M3.nq.push(P[i][0],P[i][1],P[i][2],UV[i][0],UV[i][1],q.c.num[0],q.c.num[1],q.c.num[2],N[0],N[1],N[2])) }) }
}
const M3_KIT=new Map();
function m3Kit(k){ let c=M3_KIT.get(k.fill); if(c)return c; const L=hlLum(k.fill); c={shirt:m3Col(k.fill),trim:m3Col(k.trim),num:m3Col(k.num),short:m3Col(L>0.45?hlShade(k.fill,-0.75):"#F1EFE8"),dark:m3Col(L>0.45?"#20242E":hlShade(k.fill,-0.65)),pant:m3Col(L>0.6?hlShade(k.fill,-0.12):"#DEDCD4"),lid:m3Col(k.fill)}; M3_KIT.set(k.fill,c); return c }

/* ---- a frame ---- */
function m3Frame(x,W,H,dpr,draw){
  const w=m3World(W,H), dx=w.dx; dx.setTransform(1,0,0,1,0,0); dx.clearRect(0,0,w.dc.width,w.dc.height); dx.setTransform(w.dk,0,0,w.dk,0,0);
  M3.men=[]; M3.ball=null; M3.hud=[]; M3.rec=true; try{ draw(dx) }finally{ M3.rec=false }
  const now=HLK.now, dt=Math.max(0,Math.min(0.05,(now-(M3.last||now))/1000)); M3.last=now; M3.fr=(M3.fr||0)+1;
  const g=M3.gl, C=w.C, B=M3.ball, bl=B?w.at(B.px,B.py):null; if(bl)bl[1]=C.ball+B.lift*w.mx;
  M3.nq=[]; M3.dyn.n=0; M3.cur=M3.dyn; M3.men.forEach((q,i)=>{ q.i=i; q.c=m3Kit(q.kit); m3Man(q,w,dt,bl) });
  if(bl){ const r=C.ball, k=B.o.kind, c=k==="puck"?[0.01,0.01,0.012]:m3Col(B.o.fill||"#FFFFFF"); if(k==="puck")m3Seg([bl[0],0.05,bl[2]],0.06,[bl[0],0.05,bl[2]],0.06,c,0.3,[1,0,0],2); else if(k==="oval"){ const a=M3.pb?Math.atan2(bl[2]-M3.pb[2],bl[0]-M3.pb[0]):0; m3Seg([bl[0]-Math.cos(a)*r*0.7,bl[1],bl[2]-Math.sin(a)*r*0.7],r*0.62,[bl[0]+Math.cos(a)*r*0.7,bl[1],bl[2]+Math.sin(a)*r*0.7],r*0.62,c,0.3) } else m3Seg(bl,r,bl,r,c,0.4); if(!M3.pb||Math.hypot(bl[0]-M3.pb[0],bl[2]-M3.pb[2])>0.02)M3.pb=bl }
  // the camera: a broadcast gantry that follows the ball with some weight
  const tg=bl?[bl[0]*C.fx,0,bl[2]*C.fz+C.tz]:[0,0,C.tz], kk=M3.cam?Math.min(1,dt*2.2):1; M3.cam=M3.cam?[hlLerp(M3.cam[0],tg[0],kk),0,hlLerp(M3.cam[2],tg[2],kk)]:tg;
  const c=M3.cam, eye=[c[0]*(C.fan?0.4:0.86)+C.cam[0],C.cam[1],C.fan?C.cam[2]:c[2]*0.3+C.cam[2]], asp=W/H, V=m3Look(eye,[c[0],1,c[2]],[0,1,0]), VP=m3MM(m3Persp(C.fov*(asp<1.7?1.08:1),asp,0.5,500),V), sun=m3Norm([0.38,1,0.45]);
  const sr=C.indoor?17:C.fan?75:34, lc=[c[0],0,C.fan?-45:c[2]], LP=m3MM(m3Ortho(sr,1,200),m3Look(m3Add(lc,m3Mul(sun,90)),lc,[0,0,-1]));
  const cw=Math.round(W*dpr), chh=Math.round(H*dpr); if(M3.cv.width!==cw||M3.cv.height!==chh){ M3.cv.width=cw; M3.cv.height=chh }
  g.bindBuffer(g.ARRAY_BUFFER,M3.dyn.b); g.bufferData(g.ARRAY_BUFFER,M3.dyn.a.subarray(0,M3.dyn.n*16),g.DYNAMIC_DRAW); m3Tex(w.dc,w.dtex);
  const segs=(P,mir)=>{ g.useProgram(P.p); if(P.u.uMir)g.uniform1f(P.u.uMir,mir||1); [M3.stc,M3.dyn].forEach(T=>{ if(!T.n)return; g.bindVertexArray(T.v); g.drawElementsInstanced(g.TRIANGLES,M3.seg.n,g.UNSIGNED_SHORT,0,T.n) }) };
  g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE);
  g.bindFramebuffer(g.FRAMEBUFFER,M3.sh.f); g.viewport(0,0,M3.sh.N,M3.sh.N); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(M3.P.segD.p); g.uniformMatrix4fv(M3.P.segD.u.uVP,false,LP); segs(M3.P.segD);
  g.bindFramebuffer(g.FRAMEBUFFER,null); g.viewport(0,0,cw,chh); g.clearColor(0,0,0,1); g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const amb=C.indoor?[0.42,0.43,0.48]:[0.34,0.4,0.5], fog=C.indoor?[0.006,0.007,0.011]:[0.012,0.018,0.035];
  const set=P=>{ g.useProgram(P.p); const u=P.u; if(u.uVP)g.uniformMatrix4fv(u.uVP,false,VP); if(u.uLP)g.uniformMatrix4fv(u.uLP,false,LP); if(u.uSun)g.uniform3fv(u.uSun,sun); if(u.uEye)g.uniform3fv(u.uEye,eye); if(u.uAmb)g.uniform3fv(u.uAmb,amb); if(u.uFog)g.uniform3fv(u.uFog,fog); if(u.uFogD)g.uniform1f(u.uFogD,C.indoor?0.012:0.0048); if(u.uShOn)g.uniform1f(u.uShOn,1); if(u.uSh){ g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D,M3.sh.t); g.uniform1i(u.uSh,3); g.activeTexture(g.TEXTURE0) } return u };
  let u=set(M3.P.sky); g.uniform3fv(u.uS0,fog); g.uniform3fv(u.uS1,C.indoor?[0.002,0.002,0.004]:[0.006,0.014,0.05]); g.depthMask(false); g.bindVertexArray(M3.nv); g.drawArrays(g.TRIANGLES,0,3); g.depthMask(true);
  u=set(M3.P.stand); g.uniform3fv(u.uH,m3Kit(w.kits[0]).shirt); g.uniform3fv(u.uA,m3Kit(w.kits[1]).shirt); g.uniform1f(u.uTime,(now%600000)/1000); M3.hype=hlLerp(M3.hype||0,M3.cheer?1:0.08,Math.min(1,dt*3)); g.uniform1f(u.uHype,M3.hype); g.bindTexture(g.TEXTURE_2D,w.ads); g.uniform1i(u.uT,0); g.bindVertexArray(w.stand.v); g.drawElements(g.TRIANGLES,w.stand.n,g.UNSIGNED_INT,0);
  if(C.refl){ set(M3.P.seg); segs(M3.P.seg,-1); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA) }
  u=set(M3.P.ground); g.uniform3fv(u.uG,m3Col(C.ground)); g.uniform1f(u.uRef,C.refl||0); g.uniform1f(u.uTurf,C.indoor?0:1); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,w.dtex); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,w.tex); g.uniform1i(u.uT,0); g.uniform1i(u.uD,1); g.bindVertexArray(w.ground.v); g.drawElements(g.TRIANGLES,w.ground.n,g.UNSIGNED_INT,0); g.disable(g.BLEND);
  set(M3.P.seg); segs(M3.P.seg,1);
  g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  if(M3.nq.length){ u=set(M3.P.num); g.bindTexture(g.TEXTURE_2D,M3.nt); g.uniform1i(u.uT,0); g.bindBuffer(g.ARRAY_BUFFER,M3.nb); g.bufferData(g.ARRAY_BUFFER,new Float32Array(M3.nq),g.DYNAMIC_DRAW); g.bindVertexArray(M3.nv); g.drawArrays(g.TRIANGLES,0,M3.nq.length/11) }
  if(w.glass){ set(M3.P.glass); g.depthMask(false); g.bindVertexArray(w.glass.v); g.drawElements(g.TRIANGLES,w.glass.n,g.UNSIGNED_INT,0); g.depthMask(true) }
  g.bindVertexArray(null); x.drawImage(M3.cv,0,0,W,H);
  M3.stat={men:M3.men.length,segs:M3.dyn.n,ball:!!bl,cam:c.slice()};
  // the names over the men, then the bug, the ticker and the banner as they were
  const pr=q=>{ const X=VP[0]*q[0]+VP[4]*q[1]+VP[8]*q[2]+VP[12], Y=VP[1]*q[0]+VP[5]*q[1]+VP[9]*q[2]+VP[13], Z=VP[3]*q[0]+VP[7]*q[1]+VP[11]*q[2]+VP[15]; return Z>0?[(X/Z*0.5+0.5)*W,(0.5-Y/Z*0.5)*H]:null }; M3.proj=(px,py,h)=>{ const a=w.at(px,py); a[1]=h||0; return pr(a) };
  const fs=Math.max(9,Math.round(W/78)); x.save(); x.textAlign="center"; x.textBaseline="bottom"; M3.men.forEach(q=>{ const o=q.o||{}, t=o.label||o.sub; if(!t&&!o.hot)return; const s=pr(q.head); if(!s||s[0]<-20||s[0]>W+20)return; const big=!!o.label||o.hot; x.font=`${big?700:600} ${big?Math.round(fs*1.35):fs}px 'Barlow Condensed',Impact,sans-serif`;
    if(big){ x.fillStyle="#F2D24B"; x.beginPath(); x.moveTo(s[0]-4,s[1]-5); x.lineTo(s[0]+4,s[1]-5); x.lineTo(s[0],s[1]); x.closePath(); x.fill() } if(t){ const ty=s[1]-(big?6:0); x.lineWidth=3; x.strokeStyle="rgba(0,0,0,.65)"; x.strokeText(t,s[0],ty); x.fillStyle=big?"#fff":"rgba(255,255,255,.82)"; x.fillText(t,s[0],ty) } }); x.restore();
  M3.hud.forEach(f=>f(x)); M3.cheer=M3.hud.cheer||false }
