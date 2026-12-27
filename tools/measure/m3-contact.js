/* Bodies in one another (26 December 2026; all three testers of round 177: "bodies pass through each other in traffic").
     node tools/measure/m3-contact.js <capture dir>        reads what m3-capture.js wrote (NOPIC=1 is enough)
   A man's trunk is the line from the middle of his hips to the middle of his shoulders. Two trunks nearer than 0.24 m (men are about 0.24 m deep)
   are in one another; an upper arm, forearm, thigh or shin whose line comes within 0.09 m of another man's trunk line goes through him. */
const fs=require('fs'), path=require('path'), dir=process.argv[2], F=fs.readFileSync(path.join(dir,'frames.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l));
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], ck=x=>Math.max(0,Math.min(1,x));
const sd=(p,q,r,s)=>{ const u=sub(q,p), v=sub(s,r), w=sub(p,r), a=dot(u,u)||1e-9, b=dot(u,v), c=dot(v,v)||1e-9, d=dot(u,w), e=dot(v,w), D=a*c-b*b; let k=D<1e-9?0:ck((b*e-c*d)/D), t=(b*k+e)/c; if(t<0){ t=0; k=ck(-d/a) } else if(t>1){ t=1; k=ck((b-d)/a) } return Math.hypot(...[0,1,2].map(i=>w[i]+u[i]*k-v[i]*t)) };
const mid=(L)=>[0,1,2].map(i=>(L[0][i]+L[1][i])/2);
let n=0, any=0, pairs=0, limb=0, limbF=0; const pose={}, ev=[]; let run={};
F.forEach((f,i)=>{ if(!f.men||f.rp)return; const M=Object.keys(f.men).map(id=>[id,f.men[id]]).filter(([,m])=>!m.ex&&m.thigh&&m.uparm&&m.thigh.length>1&&m.uparm.length>1).map(([id,m])=>({id,m,a:mid(m.thigh),b:mid(m.uparm),L:[...(m.uparm||[]),...(m.farm||[]),...(m.thigh||[]),...(m.shin||[])]})); if(M.length<4)return; n++; let hit=0, lh=0;
  for(let x=0;x<M.length;x++)for(let y=x+1;y<M.length;y++){ const A=M[x], B=M[y]; if(Math.hypot(A.m.x-B.m.x,A.m.z-B.m.z)>2.4)continue; const d=sd(A.a,A.b,B.a,B.b); const key=A.id+'+'+B.id;
    if(d<0.24){ hit++; const k=[A.m.po||'-',B.m.po||'-'].sort().join('+'); pose[k]=(pose[k]||0)+1; if(!run[key]||i-run[key]>8)ev.push(f.T); run[key]=i }
    if([[A,B],[B,A]].some(([P,Q])=>P.L.some(l=>sd(l.slice(0,3),l.slice(3),Q.a,Q.b)<0.09)))lh++ }
  if(hit)any++; pairs+=hit; if(lh)limbF++; limb+=lh });
const min=n/30/60; console.log(`${path.basename(dir)}: ${n} pictures | two trunks in one place in ${(100*any/n).toFixed(1)}% of them, ${(ev.length/min).toFixed(0)} times a minute | a limb through a trunk in ${(100*limbF/n).toFixed(1)}% | `+Object.entries(pose).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+' '+v).join(', '));
