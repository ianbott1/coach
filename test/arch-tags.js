/* Round 136 (engine 44): archetype tags from the grid the player sees (Muse: a "shutdown" defenceman with elite offence,
   a "rim protector" with Blocks 8). For every rostered man with a tag naming attributes (ATTRS.arch, or the old one-key
   roles), the tag's attributes must read at or above his own shown average, and none of them low (under 10 on a grid
   whose average is 12 or more). Reports how often a tag contradicts the grid.
     node test/arch-tags.js dist/<page>.html */
const {load}=require('./harness.js');
const file=process.argv[2];
const A=load({file,expose:['S','U','newDynasty','NAMES','ATTRS','attrOf','attrGrp','attrKeys','attrShowP','attrRole','attrArchOf','ENGINE_V']});
A.newDynasty(A.NAMES[0],3,'T');
let n=0,bad=0,low=0,tags={}; const ex=[];
for(const t in A.U.roster)(A.U.roster[t]||[]).forEach(p=>{ const at=A.attrOf(p); if(!at)return; const role=A.attrRole(p); if(!role)return; n++;
  tags[role]=(tags[role]||0)+1;
  const g=A.attrGrp(p), K=A.attrKeys(g), sh={}; K.forEach(k=>sh[k]=A.attrShowP(p,k,at[k]));
  const mean=K.reduce((s,k)=>s+sh[k],0)/K.length;
  // the attributes the tag names: the arch table's (engine 44) or the one-key role's
  let keys=null; if(typeof A.attrArchOf==='function'){ const x=A.attrArchOf(p,at); if(x&&x.k)keys=x.k }
  // an older career's one-attribute role, read by what its label means where the arch table has the label
  if(!keys&&A.ATTRS.arch&&A.ATTRS.arch[g]){ const e=A.ATTRS.arch[g].find(a=>a.l===role); if(e)keys=e.k }
  if(!keys){ const best=K.slice().sort((a,b)=>(at[b]-p.r)-(at[a]-p.r))[0]; keys=[best] }
  if(!keys.length)return;
  const m=keys.reduce((s,k)=>s+sh[k],0)/keys.length, mn=Math.min(...keys.map(k=>sh[k]));
  if(m<mean){ bad++; if(ex.length<5)ex.push(`${p.n} (${p.p}) "${role}": ${keys.map(k=>A.ATTRS.name[k]+' '+sh[k]).join(', ')}, his average ${mean.toFixed(1)}`) }
  else if(mn<mean-1){ low++; if(ex.length<5)ex.push(`${p.n} (${p.p}) "${role}": ${keys.map(k=>A.ATTRS.name[k]+' '+sh[k]).join(', ')}, his average ${mean.toFixed(1)}`) } });
console.log(`${file.split('/').pop()} engine ${A.U.engV}: ${n} tagged men; tag's attributes below his average ${bad} (${(100*bad/n).toFixed(1)}%); one of them a point or more under his average ${low} (${(100*low/n).toFixed(1)}%)`);
ex.forEach(x=>console.log('  '+x));
console.log('tags: '+Object.entries(tags).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>k+' '+v).join(', '));
// a verdict at engine 44 (older careers keep the one-attribute role and are reported only)
if(A.U.engV>=44){ const v=bad===0&&low===0&&n>0; console.log(v?'MATCH every tag reads from the grid':'MISMATCH '+(bad+low)+' tags contradict the grid'); process.exit(v?0:1) }
