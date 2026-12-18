/* THE REPRODUCTION. LEAGUE.text.standingsNote (epl/05_league.js:110) is a FIXED string reading "The edge marks
   each division's places: promotion, play-offs, Champions League, relegation". If it is drawn under EVERY
   division's table, then a lower division's standings shows Carlisle and the rest with the words "Champions
   League" directly beneath them, which is exactly what Grokbot reported seeing.
   Measured: render the standings for each division and report, per division, whether the note appears, whether a
   Champions League zone is actually coloured in that division, and which clubs are on the screen. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','soccer-coach.html'), keepNodes:true,
  expose:['newDynasty','SEA','S','U','render','NAMES','CONF','DIVS','view','grpTab','standTab','gameSel','playerSel','tacticsOpen','LEAGUE','standingsView']});
A.newDynasty('Aston Villa',5,'T'); A.S.watchMode='never';
const tierOf=t=>{ const d=A.DIVS[A.CONF[t]]; return d?d.tier:'E' };
const pane=()=>{ try{ A.gameSel=null; A.playerSel=null; A.tacticsOpen=null; A.view='stand'; A.render() }catch(e){}
  const n=global.__nodes&&global.__nodes['app']; return n?String(n.innerHTML||''):'' };
const divs=Object.keys(A.DIVS||{});
console.log('    divisions: '+divs.map(d=>d+' (tier '+A.DIVS[d].tier+')').join(', '));
let hits=0, checked=0; const seen=[];
for(const d of divs){
  try{ A.grpTab=d; A.standTab=d }catch(e){}
  /* call the view function DIRECTLY: render() does not honour the view in the harness (CLAUDE.md), which is why
     the first three runs of this probe read the same Premier League table seven times. */
  let h='';
  try{ h=String(A.standingsView()||'') }catch(e){ h='threw: '+e.message }
  if(h.indexOf('threw:')===0){ console.log('      '+d+': standingsView '+h.slice(0,90)); continue }
  if(!h||h.length<300){ console.log('      '+d+': no table drawn ('+h.length+' chars), SKIPPED'); continue }
  checked++;
  const note=h.indexOf('Champions League')>=0;
  const zone=/background:#2F6FB5/.test(h);
  const clubs=A.NAMES.filter(t=>h.indexOf('>'+t+'<')>=0||h.indexOf(t+'</')>=0);
  const low=clubs.filter(t=>{ const v=tierOf(t); return v!=='E'&&v>1 });
  seen.push(clubs.slice(0,4));
  const tier=A.DIVS[d].tier;
  const bad=note&&tier>1;
  if(bad)hits++;
  console.log('        clubs: '+clubs.slice(0,4).join(', ')+'   (first four, to prove the division really changed)');
  console.log('      '+d.padEnd(4)+' tier '+tier+':  "Champions League" on screen: '+(note?'YES':'no')
    +'   zone colour used: '+(zone?'yes':'no')+'   clubs shown: '+clubs.length
    +(low.length?'   of which below tier 1: '+low.length+' ('+low.slice(0,3).join(', ')+')':'')
    +(bad?'   <<< a tier-'+tier+' table naming the Champions League':''));
}
console.log('    checked '+checked+' divisions');
const sig=new Set(seen.map(x=>x.join('|')));
console.log('    distinct club sets seen across those divisions: '+sig.size);
if(sig.size<=1){ console.log('    >>> THE PROBE PROVED NOTHING: every division showed the same clubs, so grpTab did not switch the table. Do not quote this run.'); process.exit(2) }
console.log('    >>> '+(hits?'REPRODUCED: '+hits+' division table(s) below tier 1 print "Champions League" in their own key, '
  +'which is what a tester reads as lower-league clubs being in it'
  :'the note does not appear below tier 1, so this is NOT the explanation'));
if(!checked)console.log('    >>> measured NOTHING: no table was drawn, so do not quote this run');
