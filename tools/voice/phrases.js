/* every separate thing the commentator needs recorded, from src/core/97_calldata.js: node tools/voice/phrases.js > phrases.json
   [text as written, how keen, spoken alone or in a list] */
const fs=require('fs'),path=require('path'),vm=require('vm');const c={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../src/core/97_calldata.js'),'utf8')+';this.C=CALLS;this.R=CALLS_REF;this.Q=CALLS_PEN',c);
const out={},put=(sp,t,e,l)=>{const k=t.trim();if(!k)return;const o=out[k]=out[k]||{t:k,e:0,l:l?1:0,sp:[]};o.e=Math.max(o.e,e);if(!o.sp.includes(sp))o.sp.push(sp)};
for(const sp in c.C)for(const k in c.C[sp]){const [e,L]=c.C[sp][k];L.forEach(v=>v.split('|').forEach(p=>{if(!/^\{.\}[!.,]?$/.test(p))put(sp,p,e)}))}
/* the stories told during play (97_taledata.js) */ {const d={SHOWL:{A:{}}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../src/core/97_taledata.js'),'utf8')+';this.T=TALES',d);for(const sp in d.T)for(const k in d.T[sp])d.T[sp][k][0].forEach(v=>v.split('|').forEach(p=>{if(!/^\{.\}[!.,]?$/.test(p.trim()))put(sp,p,0)}))}
const N=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],T=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'],num=n=>n<20?N[n]:T[n/10|0]+(n%10?'-'+N[n%10]:'');const cap=s=>s[0].toUpperCase()+s.slice(1);
['First','Second','Third','Fourth'].forEach((d,i)=>{put('football',d+' and goal',0,1);for(let y=1;y<=(i?20:10);y++)if(i||y===10||y===5)put('football',d+' and '+num(y),0,1);put('football',d+' and long',0,1);put('football',d+' and inches',0,1)});
put('football','For a yard',0,1);for(let y=2;y<=80;y++)put('football','For '+num(y)+' yards',0,1);
for(let b=0;b<4;b++)for(let s=0;s<3;s++)if(b+s&&!(b===3&&s===2))put('baseball',cap(b?num(b):'oh')+' and '+(s?num(s):'oh'),0,1);
for(let h=0;h<=5;h++)for(let a=0;a<=h;a++)if(h)put('soccer',cap(num(h))+' '+(h===a?'all':a?num(a):'nil'),1,1);
for(let i=0;i<200;i++)put('all',i<100?num(i):'one '+(i===100?'hundred':i<110?'oh '+num(i-100):num(i-100)),0,1); c.Q.forEach(p=>put('hockey',p,0,1));
/* the referee's: 'ref' keeps them out of the caller's files */ c.R.forEach(p=>put('ref','R:'+p,0,1)); for(let i=0;i<100;i++)put('ref','R:'+num(i),0,1);
/* where a club ranks (97_ranks.js rkWords, 1 January 2027): soccer's for the British voice, the rest for the American one. A place past the tenth is only ever said of a college, there being 32 clubs or fewer elsewhere */
{const k={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../src/core/97_ranks.js'),'utf8')+';this.K=RKC;this.W=rkWords',k);for(const sp in k.K)for(const wh of sp==='soccer'?['in the division']:/ball$/.test(sp)&&sp!=='baseball'?['in the league','in the country']:['in the league'])k.K[sp].forEach(c=>{for(let b=0;b<10;b++)if(b<5||b>7||wh==='in the country'&&(b<7||sp==='basketball'))put(sp,k.W(b,c[2],sp,wh),0)})}
process.stdout.write(JSON.stringify(Object.values(out)));
