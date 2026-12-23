/* Football tackles as the 3D view shows them: for every man brought down, how low his chest goes, how near the tackler is at the hit, whether the
   tackler goes down with him, whose chest is lower, and how long each stays there.
     DIST=<dir> node tools/measure/tackles3d.js <page> <team> [minutes of picture 1.5] [seed 11] */
const fs=require('fs'), path=require('path');
const src=fs.readFileSync(path.join(__dirname,'touches.js'),'utf8'), a=src.indexOf('  const J={'), head=src.slice(src.indexOf('const {chromium}'),a);
const body=`
  await p.evaluate(()=>{ window.__C={}; const mm=m3Man; m3Man=function(q){ const r=mm.apply(this,arguments); if(q&&q.chest)__C[q.id]=[+q.w[0].toFixed(2),+q.w[1].toFixed(2),+q.chest[1].toFixed(2),q.kit?String(q.kit).slice(0,40):'']; return r } });
  const F=[], EV={}; const n=Math.round(+mins*60);
  for(let i=0;i<n;i++){ const r=await p.evaluate(()=>{ const o=[]; for(let i=0;i<30&&live&&!live.done;i++){ if(live.ask)answerLive(live.ask.dp.opts[0][0]); window.__C={}; __step(1000/30); o.push([__C,M3.evs.filter(e=>e.kind==='fall'||e.kind==='tackle').map(e=>[e.kind,e.id,+e.t.toFixed(2)]),M3.rp&&M3.rp.on?1:0,String(M3.show&&M3.show.key||''),M3.camK||'']) } return {o,done:!live||!!live.done} }); F.push(...r.o); if(r.done)break }
  const seen=new Set(), out=[]; F.forEach((f,i)=>f[1].forEach(e=>{ if(e[0]!=='fall'||f[2]||seen.has(e[1]+e[2]))return; seen.add(e[1]+e[2]); const fill=e[1].split('|')[0], at=k=>F[Math.min(F.length-1,i+k)][0], me=at(8)[e[1]]||at(0)[e[1]]; if(!me)return;
    const low=(id,a,b)=>{ let m=9; for(let k=a;k<b;k++){ const q=at(k)[id]; if(q)m=Math.min(m,q[2]) } return m }, down=id=>{ let c=0; for(let k=0;k<75;k++){ const q=at(k)[id]; if(q&&q[2]<0.7)c++ } return +(c/30).toFixed(1) };
    const near=Object.keys(at(8)).filter(id=>id!==e[1]&&id.split('|')[0]!==fill&&!/ref|ump|coach|bench|off/.test(id)).map(id=>[Math.hypot(at(8)[id][0]-me[0],at(8)[id][1]-me[1]),id]).sort((a,b)=>a[0]-b[0]).slice(0,4); if(!near.length)return;
    const T=near.map(([d,id])=>[+d.toFixed(2),low(id,0,45),down(id)]); out.push({i,cam:f[4],him:low(e[1],0,45),his:down(e[1]),near:T}) }));
  const g=out.filter(o=>o.near[0][0]<1.6&&o.near.some(t=>t[0]<1.6&&t[1]<0.75)), md=a=>a.sort((x,y)=>x-y)[a.length>>1];
  console.log(pg,out.length+' men brought down; he goes to the ground (chest under 0.7 m) in',out.filter(o=>o.him<0.7).length,'; nearest tackler median',md(out.map(o=>o.near[0][0])),'m; a tackler goes down with him in',g.length,'; nobody within 1.6 m in',out.filter(o=>o.near[0][0]>=1.6).length,'; he is down',md(out.map(o=>o.his)),'s; page errors',errs.length);
  if(process.env.LIST)out.slice(0,+process.env.LIST).forEach(o=>console.log('  ',JSON.stringify(o))); await b.close() })();
`;
const args=process.argv; process.argv=[args[0],args[1],args[2],args[3],'-','normal',args[4]||'1.5',args[5]||'11'];
new Function('require','process','__dirname',head+body)(require,process,__dirname);
