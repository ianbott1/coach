/* How a captured stretch of a watched match flows: every scene change and what kind, every touch (who had it, how long, how far he went, how fast he was going), and each pass's speed.
     node tools/measure/m3-flow.js <capture dir> [list] */
const fs=require('fs'), path=require('path'); const [,,dir,list]=process.argv;
const F=fs.readFileSync(path.join(dir,'frames.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s)), hyp=Math.hypot;
if(list==='shape'){ const f=F[600]; console.log(Object.keys(f), JSON.stringify(Object.assign({},f,{men:undefined})).slice(0,500)); console.log(JSON.stringify(Object.values(f.men)[0]).slice(0,300)); process.exit() }
let cuts=[], tch=[], cur=null, secs=0, cams={}, stand=0, heldT=0;
for(let i=1;i<F.length;i++){ const f=F[i], p=F[i-1], dt=f.T-p.T; const ids=Object.keys(f.men), both=ids.filter(id=>p.men[id]), jump=both.filter(id=>hyp(f.men[id].x-p.men[id].x,f.men[id].z-p.men[id].z)>2.2).length;
  cams[f.cam]=(cams[f.cam]||0)+1; const why=[]; if(f.key!==p.key)why.push('key '+p.key+' > '+f.key); if(!!f.rp!==!!p.rp)why.push(f.rp?'replay on':'replay off'); if(f.cam!==p.cam)why.push('camera '+p.cam+' > '+f.cam); if(jump>4||both.length<5)why.push('men jump '+jump+'/'+both.length);
  if(why.length)cuts.push([i,(i/30).toFixed(1)+'s',why.join('; ')]);
  if(f.rp||!(dt>0&&dt<0.1)){ cur=null; continue } secs+=dt;
  if(f.own){ if(!cur||cur.id!==f.own){ cur={id:f.own,i,t:0,d:0,s:0}; tch.push(cur) } const a=f.men[f.own], b=p.men[f.own]; if(a&&b){ const v=hyp(a.x-b.x,a.z-b.z)/dt; cur.t+=dt; heldT+=dt; cur.d+=v*dt; if(v<0.8){ cur.s+=dt; stand+=dt } } } }
const L=tch.filter(t=>t.t>0.1);
console.log(dir.split('/').pop(),'play seconds',secs.toFixed(0),'| scene changes',cuts.length,'| touches',L.length,'a minute',(L.length/secs*60).toFixed(0),'mean hold',(heldT/L.length).toFixed(2)+'s','longest',Math.max(...L.map(t=>t.t)).toFixed(1)+'s','| held',(heldT/secs*100).toFixed(0)+'% of play, of it standing still',(stand/heldT*100).toFixed(0)+'%'); console.log(' cameras',JSON.stringify(cams));
if(list){ cuts.forEach(c=>console.log('  ',...c)); console.log(L.map(t=>t.i+':'+t.t.toFixed(1)+'s/'+t.d.toFixed(0)+'m'+(t.s>0.3?'/still '+t.s.toFixed(1):'')).join('  ')) }
