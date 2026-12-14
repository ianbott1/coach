/* Round 152, before building: does changing your tactics change a game you ALREADY played, when it is watched again?
   replayGame re-plays a stored computer game from its own dice and refuses if the score comes out different, so the
   score is safe by construction. The question is the rest: the play-by-play and the lines built from it, since
   replayGame calls playGame WITHOUT the club, so whichever club's axes were set last are still in the globals. */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const DIR=process.env.DIST||process.argv.slice(2).find(a=>a&&!a.endsWith('.js'))||'.';
const GAMES=[['football-coach-pro.html','Green Bay',{lean:'pass',tgt:'star'},{lean:'run',tgt:'spread'}],
             ['basketball-coach-pro.html','Boston',{pace:'run',shot:'three'},{pace:'slow',shot:'paint'}],
             ['baseball-coach-pro.html','Boston',{plate:'work',run:'green'},{plate:'early',run:'hold'}]];
let bad=0;
for(const [f,team,a1,a2] of GAMES){
  const A=load({file:path.join(DIR,f),settable:['view','live'],
    expose:['S','SEA','newDynasty','doAdvance','noteChoice','replayGame','save','boxLines']});
  A.newDynasty(team,9,'T');
  const my=A.S.myTeam;
  const setax=o=>{ A.S.tac=A.S.tac||{}; Object.keys(o).forEach(k=>{ const was=A.S.tac[k]||'bal'; A.S.tac[k]=o[k];
    if(typeof A.noteChoice==='function')A.noteChoice(k,was,o[k]) }); A.save() };
  setax(a1);
  for(let i=0;i<6;i++)A.doAdvance();
  /* a computer game from an early step: one neither of my clubs played */
  let pick=null, pw=0;
  (A.SEA.weeks||[]).forEach((w,wi)=>{ if(pick)return; (w&&w.games||[]).forEach(g=>{ if(pick)return;
    if(g.home===my||g.away===my)return; if(g.hp===undefined)return; pick=g; pw=wi }) });
  if(!pick){ console.log('  '+f.padEnd(24)+'no computer game to watch'); continue }
  const read=g=>{ const r=A.replayGame(g,pw); if(!r||!r.drives)return null;
    let ev=0, by={}; (r.drives||[]).forEach(d=>{ ev+=(d.ev||[]).length; if(d.by)by[d.by]=(by[d.by]||0)+1 });
    return {n:r.drives.length, ev:ev, by:JSON.stringify(by).slice(0,70)} };
  const before=read(pick);
  setax(a2);
  for(let i=0;i<3;i++)A.doAdvance();
  const after=read(pick);
  const gone=!!before&&!after;
  const moved=!!before&&!!after&&(before.n!==after.n||before.ev!==after.ev||before.by!==after.by);
  if(gone||moved)bad++;
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(14)+(gone?'LOST':moved?'MOVED':'SAME')
    +'  '+pick.home+' v '+pick.away+' at step '+pw
    +(before?('  before: '+before.n+' drives, '+before.ev+' events'):'  before: not replayable')
    +(after?('   after: '+after.n+' drives, '+after.ev+' events'):'   after: NOT REPLAYABLE'));
  if(moved)console.log('      by  before '+before.by+'\n      by  after  '+after.by);
}
console.log('  games checked: '+GAMES.length+', changed by your own later choice: '+bad);
console.log(bad?'MISMATCH':'MATCH');
