/* Round 152: the fast goldens move `universe` in all seven under ENGINE_NOW=52, on the PUBLISHED build as much
   as on mine, while games, post, champion and the rest MATCH. What actually differs in S.uStart?
     node tools/measure/_unidiff.js [page] [team] [seed] */
const fs=require('fs'), path=require('path');
const ROOT='/Users/ianbott/football-coach-new';
const FILE=path.join(ROOT, process.argv[2]||'hockey-coach-pro.html');
const TEAM=process.argv[3]||'Boston', SEED=+(process.argv[4]||1);
const src=fs.readFileSync(path.join(ROOT,'test','golden.js'),'utf8');
const mkload=()=>{ const m={exports:{}};
  new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
  return m.exports.load };
const at=eng=>{ process.env.ENGINE_NOW=String(eng); const A=mkload()(FILE); A.newDynasty(TEAM,SEED,'T'); return A };
const A=at(51), B=at(52);
const ua=A.S.uStart, ub=B.S.uStart;
const walk=(x,y,p,out)=>{ if(out.length>14)return;
  if(x===y)return;
  if(typeof x!=='object'||typeof y!=='object'||x===null||y===null){ out.push(p+': '+JSON.stringify(x)+' -> '+JSON.stringify(y)); return }
  const ks=[...new Set(Object.keys(x).concat(Object.keys(y)))];
  for(const k of ks){ if(JSON.stringify(x[k])!==JSON.stringify(y[k]))walk(x[k],y[k],p?p+'.'+k:k,out) } };
const out=[]; walk(ua,ub,'',out);
console.log('  '+path.basename(FILE)+'  uStart equal: '+(JSON.stringify(ua)===JSON.stringify(ub)));
console.log('  top-level keys that differ: '+[...new Set(Object.keys(ua).concat(Object.keys(ub)))].filter(k=>JSON.stringify(ua[k])!==JSON.stringify(ub[k])).join(', '));
out.slice(0,10).forEach(l=>console.log('   '+l.slice(0,170)));
