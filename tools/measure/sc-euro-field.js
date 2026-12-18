/* Grokbot: "Carlisle, Coventry and Ipswich in Villa's CL fixtures and table. For anyone who knows football this
   breaks the world."
   euroEnglish filters every return path to DIVS[CONF[t]].tier===1, so the English entrants are Premier League by
   construction. So if lower-league clubs appear, they come from somewhere else. Measured: build a Villa career,
   reach the European competition, and list every club in its field with the TIER of each. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','soccer-coach.html'),
  expose:['newDynasty','SEA','S','U','doAdvance','NAMES','CONF','DIVS','euroEnglish','euroBuild','EURO_FIELD','ENGINE_V','live','answerLive','liveTick','openOffseason','commitOffseason']});
A.newDynasty('Aston Villa',5,'T'); A.S.watchMode='never';
const tierOf=t=>{ try{ const d=A.DIVS[A.CONF[t]]; return d?d.tier:'?' }catch(e){ return '?' } };
console.log('    engine '+A.ENGINE_V+', club '+A.SEA.userTeam+' (tier '+tierOf(A.SEA.userTeam)+')');
if(typeof A.euroEnglish==='function'){
  ['ucl','uel','uecl'].forEach(c=>{
    let r=null; try{ r=A.euroEnglish(A.U,A.SEA,c) }catch(e){ r='threw: '+e.message.slice(0,40) }
    console.log('      euroEnglish '+c+': '+(Array.isArray(r)?r.map(t=>t+' (t'+tierOf(t)+')').join(', '):r));
  });
}
/* SEASONS=n: age the career first with the player's own path, so the BANKED order (u.euroQual, written at season
   end) is what picks the English five, not season one's hardcoded REAL_FIRST. That banked path is the one a
   tester two or three seasons in would be seeing. */
const AGE=+(process.env.SEASONS||0);
for(let s=0;s<AGE;s++){
  let g=0; while(g++<4000){ A.doAdvance();
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
    if(A.SEA.phase==='done')break }
  const y0=A.U.year;
  try{ if(!A.S.off&&typeof A.openOffseason==='function')A.openOffseason() }catch(e){}
  try{ if(typeof A.commitOffseason==='function')A.commitOffseason() }catch(e){}
  if(A.U.year===y0){ console.log('    ageing stopped at year '+y0); break }
}
if(AGE)console.log('    aged to year '+A.U.year+', euroQual banked: '+JSON.stringify((A.U.euroQual||[]).slice(0,5)));
if(AGE&&typeof A.euroEnglish==='function'){
  ['ucl','uel','uecl'].forEach(c=>{ let r=null; try{ r=A.euroEnglish(A.U,A.SEA,c) }catch(e){ r='threw' }
    console.log('      AFTER AGEING, euroEnglish '+c+': '+(Array.isArray(r)?r.map(t=>t+' (t'+tierOf(t)+')').join(', '):r)) });
}
/* now walk a season and read the European containers the screens use */
let n=0; while(n++<500){ A.doAdvance();
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<4000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  if(A.SEA.phase==='done'||A.SEA.done)break }
const S2=A.SEA;
const found={};
['euro','ucl','cl','euroTable','euroGames','cont'].forEach(k=>{ if(S2&&S2[k]!=null)found[k]=Array.isArray(S2[k])?('array['+S2[k].length+']'):typeof S2[k] });
console.log('    SEA keys that look European: '+(Object.keys(found).length?JSON.stringify(found):'none of euro/ucl/cl/euroTable/euroGames/cont'));
const all=Object.keys(S2||{}).filter(k=>/eur|ucl|cont|cl$/i.test(k));
console.log('    every SEA key matching eur/ucl/cont: '+(all.join(', ')||'none'));
/* SEA.euro is the container the screens read: list every club that appears in it, with its tier */
const E=S2&&S2.euro;
if(E&&typeof E==='object'){
  console.log('    SEA.euro keys: '+Object.keys(E).join(', ').slice(0,140));
  const clubs=new Set();
  const walk=(o,d)=>{ if(d>4||o==null)return;
    if(typeof o==='string'){ if(A.NAMES.indexOf(o)>=0||((S2.roster||{})[o]))clubs.add(o); return }
    if(Array.isArray(o)){ o.forEach(x=>walk(x,d+1)); return }
    if(typeof o==='object')Object.keys(o).forEach(k=>{ if(A.NAMES.indexOf(k)>=0||((S2.roster||{})[k]))clubs.add(k); walk(o[k],d+1) }) };
  walk(E,0);
  const list=[...clubs];
  const byTier={};
  list.forEach(t=>{ const k=String(tierOf(t)); (byTier[k]=byTier[k]||[]).push(t) });
  console.log('    clubs appearing anywhere in SEA.euro: '+list.length);
  Object.keys(byTier).sort().forEach(k=>console.log('      tier '+k+': '+byTier[k].length+'   '+byTier[k].slice(0,8).join(', ')));
  const bad=list.filter(t=>{ const v=tierOf(t); return v!=='?'&&v>1 });
  console.log('    >>> '+(bad.length?'LOWER-LEAGUE CLUBS IN THE EUROPEAN CONTAINER: '+bad.slice(0,10).join(', ')
    :'no English club below tier 1 appears in SEA.euro'));
}
/* and the clubs in the roster map that are NOT in NAMES: the continental 31 */
const extra=Object.keys((S2&&S2.roster)||{}).filter(t=>A.NAMES.indexOf(t)<0);
console.log('    clubs in the roster map but not in NAMES (the continental set): '+extra.length
  +(extra.length?'  e.g. '+extra.slice(0,6).join(', '):''));
