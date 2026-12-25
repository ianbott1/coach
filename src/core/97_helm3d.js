/* ===== FOOTBALL'S HELMET =====
   Ian, 25 December 2026: are the football players' faces as real as we can make them? They were not: the helmet was a shell with a
   square hole and ten loose rods for a mask. The shell's opening is in M3H_CUT (gridOp); here are the cage and the chin strap, each
   one mesh drawn once for every man who wears it. Three cages: 0 a runner's or a catcher's, 1 a lineman's, 2 a passer's. */
function m3Tubes(){ const V=[], I=[]; return {V,I,tube:(P,r,cl,fl)=>{ const n=P.length, m=7, b=V.length/6; for(let i=0;i<n;i++){ const a=P[cl?(i+n-1)%n:Math.max(0,i-1)], c=P[cl?(i+1)%n:Math.min(n-1,i+1)], T=m3Norm(m3Sub(c,a)), X=m3Norm(m3Cross(T,Math.abs(T[2])>0.9?[1,0,0]:[0,0,1])), Y=m3Cross(T,X); for(let j=0;j<m;j++){ const w=j/m*Math.PI*2, d=m3Add(m3Mul(X,Math.cos(w)*(fl||1)),m3Mul(Y,Math.sin(w))), p=m3Add(P[i],m3Mul(d,typeof r==="function"?r(i/(n-1)):r)); V.push(p[0],p[1],p[2],...m3Norm([d[0],d[1],d[2]])) } } for(let i=0;i<(cl?n:n-1);i++)for(let j=0;j<m;j++){ const e=b+i*m+j, f=b+i*m+(j+1)%m, g=b+((i+1)%n)*m+j, h=b+((i+1)%n)*m+(j+1)%m; I.push(e,f,g,f,h,g) } }} }
function m3MaskMesh(kd){ const M=m3Tubes(), R=0.0044, N=16, pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  /* a bar round the front of the face at height z, from one side of the shell to the other */
  const X=z=>0.156-0.9*Math.max(0,0.07-z)-0.12*Math.max(0,z-0.12), at=(a,z,dz)=>{ const f=a*Math.PI/2, c=Math.cos(f); return [0.05+(X(z)-0.05)*pw(c,0.72),0.106*pw(Math.sin(f),0.82),z+(dz||0)*(1-c)] }, bar=(z,dz)=>{ const P=[]; for(let i=0;i<=N;i++)P.push(at(i/N*2-1,z,dz)); M.tube(P,R) };
  bar(0.116,0.012); bar(0.083,0.014); if(kd!==2)bar(0.05,0.022);
  /* round the edge of the opening: up from the upper bar's ends, over the brow */
  { const P=[]; for(let i=0;i<=20;i++){ const a=(i/20*2-1)*Math.PI/2, y=0.09*pw(Math.sin(a),0.7), z=0.13+0.081*pw(Math.cos(a),0.55); P.push([0.142-3.6*y*y-0.16*Math.max(0,z-0.19)-0.012*Math.max(0,1-Math.abs(z-0.13)*30),y,z]) } M.tube(P,R) }
  /* and the uprights */
  const up=(y,z0,z1)=>{ const P=[]; for(let i=0;i<=6;i++){ const z=z0+(z1-z0)*i/6; P.push([X(z)-2.4*y*y-(z>0.116?0.45*Math.max(0,z-0.15):0),y,z]) } M.tube(P,R) };
  if(kd===1){ up(0,0.05,0.21); [-1,1].forEach(d=>up(d*0.034,0.05,0.116)) } else if(kd===0)[-1,1].forEach(d=>up(d*0.026,0.05,0.116)); else [-1,1].forEach(d=>up(d*0.03,0.083,0.116));
  return {v:M.V,i:M.I} }
/* the cup on his chin and the straps up to the shell */
function m3StrapMesh(){ const M=m3Tubes(), P=[]; for(let i=0;i<=8;i++){ const u=i/4-1; P.push([0.099-0.017*u*u,0.03*u,0.049+0.006*u*u]) } M.tube(P,u=>0.0035+0.0125*Math.sqrt(Math.max(0,1-Math.pow(u*2-1,2))),0,0.62);
  [-1,1].forEach(d=>{ M.tube([[0.084,d*0.027,0.057],[0.066,d*0.062,0.075],[0.045,d*0.094,0.096]],0.0042); M.tube([[0.084,d*0.027,0.046],[0.056,d*0.064,0.052],[0.024,d*0.094,0.06]],0.0042) }); return {v:M.V,i:M.I} }
/* which cage a man wears goes by the job his number says he does */
const m3MaskOf=(num,h)=>{ const n=+num; return n>=50&&n<=79||n>=90?1:n<20?(h%3?2:0):h%5?0:1 };
