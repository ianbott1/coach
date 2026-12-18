/* The acceptance test for engine 59's four-man line. On 58, slots 24 and 34 are drawn as linemen on the eleven and
   contribute NOTHING: fbShapeOf takes only the first fit man, so dosing them changed a season not at all on the one
   seed where the starter never stepped aside, and little on others. On 59 they must move it.
   Run the SAME dose on both engines, same seeds, paired. 58 must be unmoved and 59 must move, or the build does
   nothing. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST=process.env.DIST||'dist', PAGE=process.env.PAGE||'football-coach-pro.html';
const SLOTS=(process.env.SLOTS||'24,34').split(',').map(Number), DOSE=+(process.env.DOSE||36);
function season(seed,dose){
  const A=load({file:path.resolve(DIST,PAGE),
    expose:['newDynasty','SEA','S','doAdvance','live','answerLive','liveTick','attrOf','attrKeys','attrGrp','ENGINE_V']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  let held=0;
  if(dose)SLOTS.forEach(i=>{ const p=R[i]; if(!p)return;
    const K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p); if(!K.length||!base)return;
    p.at=K.map(k=>base[k]+DOSE); p.ar=p.r; held++ });
  let n=0; while(n++<400){ A.doAdvance(); if(A.SEA.phase==='done'||A.SEA.done)break;
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  const rec=(A.SEA.rec&&A.SEA.rec[my])||[0,0]; let pf=0;
  (A.SEA.weeks||[]).forEach(W=>(W.games||[]).forEach(x=>{ if(!x||x.hp==null)return;
    if(x.home===my)pf+=x.hp; else if(x.away===my)pf+=x.ap }));
  return {w:rec[0]||0,pf:pf,eng:A.ENGINE_V,held:held};
}
const seeds=[5,123456,7,99];
let moved=0, flat=0;
seeds.forEach(sd=>{ const a=season(sd,false), b=season(sd,true);
  const same=a.w===b.w&&a.pf===b.pf;
  if(same)flat++; else moved++;
  console.log('    engine '+a.eng+' seed '+String(sd).padStart(6)+': dosing slots '+SLOTS.join(',')
    +'  wins '+a.w+'->'+b.w+'  points '+a.pf+'->'+b.pf+'   '+(same?'UNMOVED':'MOVED')+'  (dosed '+b.held+')'); });
console.log('    moved '+moved+' of '+seeds.length+', unmoved '+flat);
