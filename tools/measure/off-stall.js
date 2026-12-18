/* THE STALL ITSELF, as the lead it is rather than a limit in a tool. commitOffseason() silently leaves the year
   unmoved after one to three summers, with no throw, in hockey, football and soccer. A career that cannot leave
   the summer by the player's own path is the shape of Grokbot's first game-breaker, so this prints the state AT
   the stall: S.off, SEA.phase, the pane's own text and the enabled buttons. If something is pending (a draft, a
   job offer, a firing) the stall is my loop; if nothing is, the career is stuck and it is reproduced. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'hockey-coach-pro.html';
const A=load({file:path.resolve(process.env.DIST||'dist',PAGE), keepNodes:true,
  expose:['newDynasty','SEA','S','U','doAdvance','openOffseason','commitOffseason','render','live','answerLive','liveTick',
          'gameSel','playerSel','tacticsOpen','flash','ENGINE_V']});
const CLUB=process.argv[3]||null, SEED=+(process.argv[4]||5);
A.newDynasty(CLUB||undefined,SEED,'T'); A.S.watchMode='never';
const pane=()=>{ try{ A.render() }catch(e){} const n=global.__nodes&&global.__nodes['app'];
  return n?String(n.innerHTML||''):'' };
const txt=h=>h.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const buttons=h=>{ const out=[]; const re=/<button\b([^>]*)>([\s\S]*?)<\/button>/g; let m;
  while((m=re.exec(h))){ const dis=/\bdisabled\b/.test(m[1]); const t=txt(m[2]).slice(0,26);
    if(!dis&&t)out.push(t) } return out };
console.log('    '+PAGE+'  engine '+A.ENGINE_V+'  club '+A.SEA.userTeam+'  seed '+SEED);
for(let s=1;s<=6;s++){
  let g=0, reached=false;
  while(g++<8000){ A.doAdvance();
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
    if(A.SEA.phase==='done'){ reached=true; break } }
  const y0=A.U.year;
  let openErr=null, commitErr=null;
  if(!A.S.off){ try{ A.openOffseason() }catch(e){ openErr=e.message } }
  const offBefore=!!A.S.off;
  try{ A.commitOffseason() }catch(e){ commitErr=e.message }
  const y1=A.U.year;
  if(y1!==y0){ console.log('      summer '+s+': year '+y0+' -> '+y1+'   (reached done: '+reached+')'); continue }
  /* THE STALL. Print everything that could explain it. */
  console.log('      summer '+s+': year did NOT move, still '+y0+'   <<< THE STALL');
  console.log('        reached phase done: '+reached+'   SEA.phase: '+A.SEA.phase+'   SEA.step: '+A.SEA.step);
  console.log('        S.off before commit: '+offBefore+'   S.off after: '+(A.S.off?JSON.stringify(Object.keys(A.S.off)).slice(0,120):'null'));
  if(openErr)console.log('        openOffseason threw: '+openErr.slice(0,120));
  if(commitErr)console.log('        commitOffseason threw: '+commitErr.slice(0,120));
  if(A.S.off&&typeof A.S.off==='object'){
    ['step','act','move','phase','done','why','pend'].forEach(k=>{ if(A.S.off[k]!==undefined)
      console.log('          S.off.'+k+': '+JSON.stringify(A.S.off[k]).slice(0,110)) });
  }
  try{ A.gameSel=null; A.playerSel=null; A.tacticsOpen=null }catch(e){}
  const h=pane();
  console.log('        the pane says: '+txt(h).slice(0,200));
  const b=buttons(h);
  console.log('        '+b.length+' enabled buttons: '+b.slice(0,8).join(' | '));
  console.log('        >>> '+(b.length?'something is pending, so the stall is most likely my loop not pressing it'
    :'NOTHING enabled: the career cannot leave the summer, which IS the reported shape'));
  break;
}
