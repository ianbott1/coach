/* Does dosing p.at (with p.ar===p.r) actually change what attrOf returns? CLAUDE.md records two experiments
   invalidated because the lever was fake: attrOf derives a fresh object per call, and .r is no lever because
   fbShapeOf sums a GAP between an attribute and the man's own rating. This is the control for the real lever. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('/Users/ianbott/football-coach-new','dist','football-coach-pro.html'),
  expose:['newDynasty','SEA','S','POS','attrOf','attrKeys','attrGrp','ATTRS','fbShapeOf','ENGINE_V']});
A.newDynasty('Denver',5,'T');
const R=A.SEA.roster[A.SEA.userTeam], ot=R[4];
const g=A.attrGrp(ot), K=A.attrKeys(g);
console.log('    the tackle at slot 4: '+ot.n+', rating '+ot.r+', group '+g);
console.log('    his group carries '+K.length+' attributes: '+K.join(',').slice(0,150));
const before=A.attrOf(ot);
console.log('    attrOf before: blk '+before.blk+'  str '+before.str+'  rbk '+before.rbk);
/* the shape the engine actually reads, before */
const shapeBefore=A.fbShapeOf?JSON.stringify(A.fbShapeOf(R)).slice(0,120):'(no fbShapeOf)';
/* THE DOSE: write the stored array and make it valid by setting ar===r */
const dosed=K.map(k=>before[k]+36);
ot.at=dosed; ot.ar=ot.r;
const after=A.attrOf(ot);
console.log('    attrOf after:  blk '+after.blk+'  str '+after.str+'  rbk '+after.rbk);
console.log('    dose stuck: '+(after.blk===before.blk+36?'YES':'NO, the lever is fake'));
const shapeAfter=A.fbShapeOf?JSON.stringify(A.fbShapeOf(R)).slice(0,120):'(no fbShapeOf)';
console.log('    club shape before: '+shapeBefore);
console.log('    club shape after:  '+shapeAfter);
console.log('    shape moved: '+(shapeBefore!==shapeAfter?'YES':'NO'));
