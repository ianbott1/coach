/* Does the ball do what a ball does? Reads the pictures m3-capture.js kept (NOPIC=1 is enough) and lists every moment a ball or puck that nobody is near turns, stops or speeds up by itself (31 December 2026, Ian: "defying the laws of physics").
     node tools/measure/ball-physics.js <dir> [soccer|hockey|football|basketball|baseball]   LIST=1 prints each one; NEAR=1.5 how near a man has to be for it to be his doing */
const fs=require('fs'), path=require('path'), rl=require('readline'); const [,,dir,K='soccer']=process.argv, NEAR=+(process.env.NEAR||(K==='hockey'?2.3:1.5));
(async()=>{ const F=[]; for await(const l of rl.createInterface({input:fs.createReadStream(path.join(dir,'frames.jsonl'))})){ const r=JSON.parse(l), H=r.hint||{}, M=Object.entries(r.men||{}).map(([id,m])=>[id,m.x,m.z,m.po]); F.push({i:r.i,T:r.T,k:r.key,ck:r.ck,rp:r.rp,ask:r.ask,own:r.own,b:r.ball,raw:r.raw,h:H,M}) }
  const W={hockey:[30.5,13],basketball:[14.3,7.6]}[K], near=f=>{ let d=99,w=null; f.M.forEach(m=>{ const e=Math.hypot(m[1]-f.b[0],m[2]-f.b[2]); if(e<d){ d=e; w=m } }); return [d,w] };
  const out=[], sec=F.length/30; let free=0, last=-99; const N=3;
  for(let i=N+1;i<F.length-N-1;i++){ const S=F.slice(i-N-1,i+N+2); if(S.some(f=>!f.b||f.rp||f.ask||f.ck!==S[0].ck)||S.some((f,j)=>j&&(f.T-S[j-1].T>0.06||f.T<=S[j-1].T)))continue; const f=F[i], A=F[i-N], B=F[i+N];
    const d=Math.min(...[-1,0,1].map(k=>near(F[i+k])[0])); if(d<NEAR)continue; free++;
    const v1=[(f.b[0]-A.b[0])/(f.T-A.T),(f.b[2]-A.b[2])/(f.T-A.T)], v2=[(B.b[0]-f.b[0])/(B.T-f.T),(B.b[2]-f.b[2])/(B.T-f.T)], s1=Math.hypot(...v1), s2=Math.hypot(...v2); if(Math.max(s1,s2)<2.5)continue; if(s1<0.8&&s2>3&&0)continue;
    let a=Math.min(s1,s2)<1?0:Math.abs(Math.atan2(v1[0]*v2[1]-v1[1]*v2[0],v1[0]*v2[0]+v1[1]*v2[1]))*180/Math.PI; const jerk=Math.hypot(v2[0]-v1[0],v2[1]-v1[1]);
    let k=null; if(a>18&&jerk>2)k='turn'; else if(s2<s1*0.55&&s1>4&&f.b[1]>=0)k='stop'; else if(s2>s1*1.6&&s2>4)k='go'; if(!k)continue;
    if(W){ const e=K==='hockey'?Math.max(0.9-(W[0]-Math.abs(f.b[0])),0.9-(W[1]-Math.abs(f.b[2])),(Math.abs(f.b[0])>22&&Math.abs(f.b[2])>5)?0.1:0):(Math.hypot(Math.abs(f.b[0])-12.75,f.b[2])<1.6?1:0); if(e>0)k='wall-'+k }
    if(K==='soccer'&&Math.abs(f.b[0])>51)k='net-'+k; if(K==='hockey'&&Math.abs(Math.abs(f.b[0])-26)<1.8&&Math.abs(f.b[2])<1.6)k='net-'+k;
    if(i-last>8||out.length&&out[out.length-1].k!==k&&i-last>4){ out.push({k,i,T:f.T,a:Math.round(a),s1:+s1.toFixed(1),s2:+s2.toFixed(1),y:f.b[1],d:+d.toFixed(1),key:f.k,b:f.b,raw:f.raw}); } last=i }
  /* and a flight that bends: which way it set off against which way it was going when it got there, wall and all */
  let a0=-1; const seg=(a,b)=>{ if(b-a<10)return; const h=(p,q)=>[F[q].b[0]-F[p].b[0],F[q].b[2]-F[p].b[2]], u=h(a,a+4), v=h(b-4,b); if(Math.hypot(...u)<0.8||Math.hypot(...v)<0.8)return; const g=Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))*180/Math.PI; if(g>(K==='soccer'?16:9)&&!out.some(o=>o.i>=a-4&&o.i<=b+4))out.push({k:'bend',i:a,to:b,a:Math.round(g),T:F[a].T,b:F[a].b,e:F[b].b}) };
  for(let i=0;i<F.length;i++){ const f=F[i], ok=f.b&&!f.rp&&!f.ask&&near(f)[0]>=NEAR&&(a0<0||f.ck===F[i-1].ck&&f.T-F[i-1].T<0.06&&f.T>F[i-1].T); if(ok&&a0<0)a0=i; else if(!ok&&a0>=0){ seg(a0,i-1); a0=-1 } }
  const C={}; out.forEach(o=>C[o.k]=(C[o.k]||0)+1); console.log(path.basename(dir),K,Math.round(sec)+' s, free',Math.round(free/30)+' s',JSON.stringify(C)); if(process.env.LIST)out.forEach(o=>console.log(JSON.stringify(o))) })();
