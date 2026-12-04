/* Does a career started on engine 44 stay on 44 when a later build opens it? src/core/99_app.js:1503 sets
   U.engV=ENGINE_NOW when a season is committed, so this needs measuring, not reading. Uses golden.js's own loader,
   the way cfb-portal.js does, because that one exposes loadSave. */
const fs=require('fs'), path=require('path');
const ROOT='/Users/ianbott/football-coach-new', FILE=path.join(ROOT,'dist','football-coach.html');
const src=fs.readFileSync(path.join(ROOT,'test','golden.js'),'utf8');
const mkload=()=>{ const m={exports:{}};
  new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);
  return m.exports.load };
const at=eng=>{ process.env.ENGINE_NOW=String(eng); return mkload()(FILE) };
(async()=>{
  const A=at(44); A.newDynasty('Alabama',3,'T');
  console.log('  made on a 44 build:                  engV '+A.U.engV);
  let g=0; while(A.SEA.phase!=='done'&&g++<200)A.doAdvance();
  console.log('  after playing that season:           engV '+A.U.engV);
  const save=JSON.stringify(A.S);
  const B=at(45); await B.loadSave(save);
  console.log('  opened by a 45 build:                engV '+B.U.engV+'   (the season in progress keeps its engine)');
  B.openOffseason(); B.render(); B.commitOffseason();
  console.log('  after its summer on the 45 build:    engV '+B.U.engV);
  const C=at(44); await C.loadSave(save); C.openOffseason(); C.render(); C.commitOffseason();
  console.log('  the same save, summer on a 44 build: engV '+C.U.engV);
  console.log(B.U.engV===44
    ? '\nMATCH an engine 44 career stays on 44 across a summer on a newer build'
    : '\nMISMATCH it moved to engine '+B.U.engV+' at its summer: a new engine DOES reach a tester\'s career');
})();
