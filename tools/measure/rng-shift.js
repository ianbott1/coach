/* Does drawing the draft class against the league's names SHIFT THE RANDOM STREAM?
   The full goldens show hockey, baseball and pro basketball IDENTICAL in season 1 and different in everything from
   season 2, with the draft in the summer between. If the class now rejects more candidate names it draws more from
   the stream, and every later season plays differently. That is a mechanism claim, so it is measured here rather
   than asserted: play season 1, open the summer, and compare the stream's state before and after the class is
   built, at engine 58 and at engine 59.
   A first version called nflDraftClass on a FRESH universe and threw on `u.program` being undefined, because the
   class is built inside the summer, not at season start. Setup copied from class-vs-roster.js, which drove a real
   draft.  ENGINE_NOW=58 node tools/measure/rng-shift.js hockey-coach-pro.html */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'hockey-coach-pro.html';
const A=load({file:path.resolve(process.env.DIST||'dist',PAGE),
  expose:['newDynasty','SEA','S','U','doAdvance','openOffseason','commitOffseason','NAMES','live','answerLive','liveTick',
          'nflDraftClass','draftClass','ENGINE_V','ENGINE_NOW']});
A.newDynasty(process.argv[3]||'Boston',+(process.argv[4]||1),'T'); A.S.watchMode='never';
const cls=(typeof A.nflDraftClass==='function')?A.nflDraftClass:(typeof A.draftClass==='function')?A.draftClass:null;
if(!cls){ console.log('    no class function, so this measures nothing'); process.exit(2) }
let g=0; while(g++<8000){ A.doAdvance();
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  if(A.SEA.phase==='done')break }
if(!A.S.off){ try{ A.openOffseason() }catch(e){ console.log('    openOffseason threw: '+e.message.slice(0,80)) } }
const before=JSON.stringify(A.U.rng);
let list=null;
try{ const c=cls(A.U,A.S.myTeam); list=c&&c.list?c.list:null }catch(e){ console.log('    class threw: '+e.message.slice(0,90)); process.exit(2) }
const after=JSON.stringify(A.U.rng);
if(!list){ console.log('    no class list, so this measures nothing'); process.exit(2) }
const names=Object.keys(list).map(k=>list[k]&&list[k].n).filter(Boolean);
console.log('    ENGINE_NOW '+A.ENGINE_NOW+', career on engine '+A.ENGINE_V+', page '+PAGE);
console.log('      prospects drawn: '+names.length+'   first six: '+JSON.stringify(names.slice(0,6)));
console.log('      stream before the class: '+before);
console.log('      stream AFTER  the class: '+after);
console.log('      U.rng before/after: '+before+'/'+after+'   NOTE: this is the SEED, not a position in the stream,'
  +' so it cannot show a shift and nothing is claimed from it');
/* what actually matters: is the man at each slot the SAME PERSON with a new name, or a different person? If his
   ratings move, engine 59 changed the draft's quality, which is a balance change and not just a name. */
const rows=Object.keys(list).map(k=>({k,n:list[k]&&list[k].n,r:list[k]&&list[k].r,a:list[k]&&list[k].age,
  pos:list[k]&&list[k].pos}));
const rr=rows.map(x=>x.r).filter(v=>typeof v==='number');
const mean=rr.length?(rr.reduce((a,b)=>a+b,0)/rr.length):0;
console.log('      ratings: n='+rr.length+'  mean '+mean.toFixed(3)+'  min '+Math.min.apply(null,rr)+'  max '+Math.max.apply(null,rr));
console.log('      RATINGSIG '+rr.join(','));
console.log('      NAMESIG '+rows.map(x=>x.n).join('|'));
