/* Does engine 45's market rule reach a career already under way? The rule is meant to protect the season in progress:
   a save made on 44 should run its next winter exactly as a 44 build runs it, and only the winter after that on the
   new rule. Measured on a real save, not a forced fingerprint. Uses golden.js's loader (it exposes loadSave) and
   forces ENGINE_NOW per instance, the way tools/_engmove.js does.
     node tools/_engmarket.js            last line: MATCH or MISMATCH */
const fs=require('fs'), path=require('path'), crypto=require('crypto');
const ROOT='/Users/ianbott/football-coach-new', FILE=path.join(ROOT,'dist','football-coach.html');
const src=fs.readFileSync(path.join(ROOT,'test','golden.js'),'utf8');
const mkload=()=>{ const m={exports:{}};
  new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
  return m.exports.load };
const at=eng=>{ process.env.ENGINE_NOW=String(eng); return mkload()(FILE) };
const fp=X=>{ const M=X.S.lastMarket; if(!M)return 'none';
  return crypto.createHash('md5').update(JSON.stringify([M.n,M.signed,M.unsigned,M.ents.map(e=>[e.key,e.to||''])])).digest('hex').slice(0,10) };
const season=X=>{ let g=0; while(X.SEA.phase!=='done'&&g++<200)X.doAdvance() };
const summer=X=>{ X.openOffseason(); X.render(); X.commitOffseason(); return fp(X) };
(async()=>{
  const A=at(44); A.newDynasty('Alabama',3,'T'); season(A);
  console.log('a career made and played on a 44 build: engV '+A.U.engV);
  const save=JSON.stringify(A.S);
  const B=at(45), C=at(44);
  await B.loadSave(save); await C.loadSave(save);
  console.log('  that save opened by a 45 build: engV '+B.U.engV+';  by a 44 build: engV '+C.U.engV);
  const b1=summer(B), c1=summer(C);
  console.log(`  its next winter   45 build ${b1}   44 build ${c1}   ${b1===c1?'the same':'DIFFERENT'}   (engV now ${B.U.engV} / ${C.U.engV})`);
  season(B); season(C);
  const b2=summer(B), c2=summer(C);
  console.log(`  the winter after  45 build ${b2}   44 build ${c2}   ${b2===c2?'THE SAME':'different'}   (engV ${B.U.engV} / ${C.U.engV})`);
  const good=b1===c1&&b2!==c2;
  console.log(good
    ? '\nMATCH the season under way runs as it was, and the new rule starts the winter after'
    : `\nMISMATCH ${b1!==c1?'the winter already under way changed':'the new rule never arrived'}`);
})();
