/* Card by card, two builds: did anything move that was not meant to?

   Takes the two files tools/measure/rival-surface.js writes with DUMP=<file>, one per build, and
   compares the markup of every card it drew, keyed by sport, season, step and opponent. Reports
   separately the rival cards (which the round 143 rivalry line is meant to move) and the non-rival
   ones (which it is not). A key present in one dump and not the other is reported too: the two
   walks must be the same walk, or the comparison is worth nothing.

     node tools/measure/rival-cards-diff.js <base.jsonl> <new.jsonl>
*/
const fs=require('fs');
const rd=f=>{ const m={};
  fs.readFileSync(f,'utf8').split('\n').filter(x=>x.trim()).forEach(l=>{
    const x=JSON.parse(l); m[`${x.lg}|${x.y}|${x.step}|${x.opp}`]={riv:x.riv,html:x.html} });
  return m };
const [A,B]=[rd(process.argv[2]),rd(process.argv[3])];
const ka=Object.keys(A), kb=Object.keys(B);
const onlyA=ka.filter(k=>!(k in B)), onlyB=kb.filter(k=>!(k in A));
const per={};
const bump=(lg,f)=>{ (per[lg]=per[lg]||{rivSame:0,rivMoved:0,plainSame:0,plainMoved:0,flip:0})[f]++ };
const samples=[];
ka.filter(k=>k in B).forEach(k=>{
  const lg=k.split('|')[0], a=A[k], b=B[k];
  if(a.riv!==b.riv){ bump(lg,'flip'); return }
  const same=a.html===b.html;
  bump(lg,(a.riv?'riv':'plain')+(same?'Same':'Moved'));
  if(!same&&!a.riv&&samples.length<4)samples.push(k);
});
let bad=0;
Object.keys(per).sort().forEach(lg=>{ const p=per[lg];
  console.log(`${lg.padEnd(6)} rival cards: ${p.rivMoved} moved of ${p.rivMoved+p.rivSame}   `+
    `non-rival cards: ${p.plainMoved} moved of ${p.plainMoved+p.plainSame}`+
    (p.flip?`   RIVAL FLAG FLIPPED on ${p.flip}`:''));
  if(p.plainMoved||p.flip)bad++;
});
if(onlyA.length||onlyB.length){
  console.log(`\nKEYS NOT SHARED: ${onlyA.length} only in base, ${onlyB.length} only in new`);
  console.log('  the two walks diverged, so the comparison above is not card for card');
  bad++;
}
samples.forEach(k=>console.log(`\nnon-rival card moved at ${k}\n  base: ${A[k].html.slice(0,300)}\n  new:  ${B[k].html.slice(0,300)}`));
if(bad){ console.log('\nFAIL'); process.exit(1) }
console.log('\nMATCH: no non-rival card moved, and no card changed which side of the rivalry rule it is on');
