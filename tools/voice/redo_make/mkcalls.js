// node mkcalls.js -> calls.json: 20 calls for each commentator, filled the way the game fills them
const fs=require('fs'),vm=require('vm'),c={};vm.runInNewContext(fs.readFileSync('src/src/core/97_calldata.js','utf8')+';this.C=CALLS',c);
function H(s){let h=0x811c9dc5,g=0x1234567;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=Math.imul(h^c,16777619)>>>0;g=Math.imul(g^(c+i*7),2246822519)>>>0}return h.toString(16).padStart(8,'0')+(g>>>24).toString(16).padStart(2,'0')}
const js=f=>{const s=fs.readFileSync(f,'utf8');let o={};new Function('voxLines','voxDur',s)(x=>Object.assign(o,x),()=>{});return o};
const N=['Smith','Johnson','Garcia','Miller','Walker','Carter','Wright','Murphy','Bailey','Cooper','Hughes','Foster','Silva','Martin','Taylor','Evans','Green','Parker','Reed','Collins','Ward','Bennett','Price','Brooks'];
let seed=7;const R=()=>(seed=seed*16807%2147483647)/2147483647;const out=[];
for(const [voice,dir,sports] of [['us','src/voice/us/',['football','basketball','hockey','baseball']],['uk','src/voice/',['soccer']]]){
  const nm=N.filter(n=>fs.existsSync(dir+'n/'+H(n)+'.js')); console.error(voice,'names',nm.length);
  const pool=[];for(const sp of sports){const L=js(dir+'lines-'+sp+'.js');for(const src of [c.C[sp],c.C.all])for(const k in src)src[k][1].forEach(v=>{const P=v.split('|').map(x=>x.trim());if(P.length<2)return;if(P.every(p=>/^\{[nm]\}[!.,]?$/.test(p)||L[p])&&P.some(p=>/^\{/.test(p))&&P.join(' ').length>=(voice=='us'?22:10))pool.push({sp,k,e:src[k][0],P})})}
  console.error('pool',pool.length);const used=new Set();let n=0,g=0;while(n<20&&g++<4000){const q=pool[Math.floor(R()*pool.length)],id=q.P.join('|');if(used.has(id))continue;used.add(id);const nn=nm[n%nm.length],mm=nm[(n+7)%nm.length];out.push({voice,sp:q.sp,e:q.e,parts:q.P.map(p=>/^\{n\}/.test(p)?{name:nn,f:dir+'n/'+H(nn)+'.js'}:/^\{m\}/.test(p)?{name:mm,f:dir+'n/'+H(mm)+'.js'}:{line:p,f:dir+'lines-'+q.sp+'.js'}),text:q.P.map(p=>p.replace(/^\{n\}/,nn).replace(/^\{m\}/,mm)).join(' ')});n++}}
fs.writeFileSync('calls.json',JSON.stringify(out,null,1));console.log(out.map(o=>o.voice+' '+o.sp+' e'+o.e+' '+o.parts.length+': '+o.text).join('\n'));
