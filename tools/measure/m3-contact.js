/* Bodies in one another (26 December 2026; all three testers of round 177: "bodies pass through each other in traffic").
     node tools/measure/m3-contact.js <capture dir> [list]        reads what m3-capture.js wrote (NOPIC=1 is enough); list: the worst moments, to look at
   A man's trunk is the line from the middle of his hips to the middle of his shoulders. Two trunks nearer than 0.24 m (men are about 0.24 m deep) are in one another; an upper arm, forearm, thigh or shin whose line comes
   within 0.09 m of another man's trunk line goes through him. Both at the men's own drawn size (k). Staged pictures (huddles, benches) are counted apart: only men on the field of play are judged.
   Touching is good, so it is counted too: pairs of opponents whose trunks are 0.24 to 0.5 m apart. */
const fs=require('fs'), path=require('path'), dir=process.argv[2], LIST=process.argv[3]==='list', F=fs.readFileSync(path.join(dir,'frames.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l));
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], ck=x=>Math.max(0,Math.min(1,x));
const sd=(p,q,r,s)=>{ const u=sub(q,p), v=sub(s,r), w=sub(p,r), a=dot(u,u)||1e-9, b=dot(u,v), c=dot(v,v)||1e-9, d=dot(u,w), e=dot(v,w), D=a*c-b*b; let k=D<1e-9?0:ck((b*e-c*d)/D), t=(b*k+e)/c; if(t<0){ t=0; k=ck(-d/a) } else if(t>1){ t=1; k=ck((b-d)/a) } return Math.hypot(...[0,1,2].map(i=>w[i]+u[i]*k-v[i]*t)) };
const mid=L=>[0,1,2].map(i=>(L[0][i]+L[1][i])/2), STILL=/^(sit|stand|kid|desk|pole|ump|sig|guard)$/;
let n=0, any=0, limbF=0, touchF=0; const why={}, ev=[], run={}, lev={}; let trunks=0, limbs=0;
F.forEach((f,i)=>{ if(!f.men||f.rp)return; const M=Object.keys(f.men).map(id=>[id,f.men[id]]).filter(([,m])=>!m.ex&&!STILL.test(m.po||'')&&m.thigh&&m.uparm&&m.thigh.length>1&&m.uparm.length>1).map(([id,m])=>({id,m,a:mid(m.thigh),b:mid(m.uparm)})); if(M.length<4)return; n++; let hit=0, lh=0, to=0;
  for(let x=0;x<M.length;x++)for(let y=x+1;y<M.length;y++){ const A=M[x], B=M[y], k=(A.m.k+B.m.k)/2; if(Math.hypot(A.m.x-B.m.x,A.m.z-B.m.z)>2.4)continue; const d=sd(A.a,A.b,B.a,B.b)/k, key=A.id+'+'+B.id, opp=A.m.f!==B.m.f, po=[A.m.po||'free',B.m.po||'free'].sort().join('+')+(opp?'':' own');
    if(d<0.24){ hit++; const c='trunk '+po; why[c]=(why[c]||0)+1; if(!(i-run[key]<8)){ trunks++; ev.push([d,i,f.T,'trunk',key,po]) } run[key]=i } else if(d<0.5&&opp)to++;
    [[A,B],[B,A]].forEach(([P,Q])=>['uparm','farm','thigh','shin'].forEach(part=>(P.m[part]||[]).forEach(l=>{ const e=sd(l.slice(0,3),l.slice(3),Q.a,Q.b)/k; if(e<0.09){ lh++; const c=part+' of '+(P.m.po||'free')+' in '+(Q.m.po||'free')+(opp?'':' own'); why[c]=(why[c]||0)+1; const q=key+part; if(!(i-lev[q]<8)){ limbs++; ev.push([e,i,f.T,part,P.id+' in '+Q.id,po]) } lev[q]=i } }))) }
  if(hit)any++; if(lh)limbF++; if(to)touchF++ });
const min=n/1800; console.log(`${path.basename(dir)}: ${n} pictures | trunks in one another ${(100*any/n).toFixed(1)}%, ${(trunks/min).toFixed(0)} a minute | a limb through a trunk ${(100*limbF/n).toFixed(1)}%, ${(limbs/min).toFixed(0)} a minute | opponents body to body ${(100*touchF/n).toFixed(1)}%`);
if(LIST){ console.log(Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>'   '+v+'  '+k).join('\n')); ev.sort((a,b)=>a[0]-b[0]).slice(0,14).forEach(e=>console.log(`   picture ${e[1]}: ${e[3]} ${e[4]} ${e[0].toFixed(2)} (${e[5]})`)) }
