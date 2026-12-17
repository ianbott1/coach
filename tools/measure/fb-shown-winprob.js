/* Read the win probability OFF THE SCREEN. Three earlier versions measured nothing and said "unchanged": a
   function that does not exist, no fixture at career open, and no DOM. The harness needs keepNodes:true, which
   its own comment says exists because a probe without it reads an empty screen and that is not a failing screen
   but no screen at all. This one FAILS LOUDLY if no percentage is read. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const DIST='/private/tmp/claude-501/s/085514742691/scratchpad/frozen';
function probe(seed,dose){
  const A=load({file:path.resolve(DIST,'football-coach-pro.html'), keepNodes:true,
    expose:['newDynasty','SEA','S','doAdvance','attrOf','attrKeys','attrGrp','teamRating','render','view','gameSel','playerSel','tacticsOpen']});
  A.newDynasty('Denver',seed,'T'); A.S.watchMode='never';
  const my=A.SEA.userTeam, R=A.SEA.roster[my];
  if(dose)R.forEach(p=>{ if(!p||p.r==null)return;
    const K=A.attrKeys(A.attrGrp(p)), base=A.attrOf(p); if(!K.length||!base)return;
    const b4=p.r; p.r=Math.min(99,b4+20); p.at=K.map(k=>base[k]+(p.r-b4)); p.ar=p.r });
  try{ A.gameSel=null; A.playerSel=null; A.tacticsOpen=null }catch(e){}
  A.view='hub'; A.render();
  const html=(global.__nodes&&global.__nodes['app']&&global.__nodes['app'].innerHTML)||'';
  const txt=html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  return {tr:A.teamRating(R), pcts:(txt.match(/\d{1,3}%/g)||[]), len:html.length, txt:txt.slice(0,150)};
}
let measured=0;
[5,123456,7].forEach(sd=>{
  const a=probe(sd,false), b=probe(sd,true);
  console.log('    seed '+String(sd).padStart(6)+':  hub markup '+a.len+' chars');
  console.log('      teamRating  '+(+a.tr).toFixed(2)+'  ->  '+(+b.tr).toFixed(2));
  console.log('      percentages shown  '+JSON.stringify(a.pcts)+'  ->  '+JSON.stringify(b.pcts));
  if(!a.pcts.length)console.log('      NOTHING MEASURED on this seed. text: '+a.txt);
  else { measured++; console.log('      '+(JSON.stringify(a.pcts)!==JSON.stringify(b.pcts)
      ? '>>> THE GAME SHOWS A BETTER CLUB while the season it plays is byte-identical'
      : '>>> the shown figure did not move either')); }
});
console.log('    seeds where a percentage was really read: '+measured+' of 3');
if(!measured)process.exitCode=1;
