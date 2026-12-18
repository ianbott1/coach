/* Soccer reported 0 of 0 on the draftee fix, which is unmeasured, not fixed. Does soccer mark anyone `drafted` at
   all, and does its class collide with the league the way the drafting sports' classes did? */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve(process.env.DIST||'dist','soccer-coach.html'),
  expose:['newDynasty','SEA','S','U','doAdvance','openOffseason','commitOffseason','NAMES','live','answerLive','liveTick',
          'nflDraftClass','LEAGUE','ENGINE_V']});
A.newDynasty('Aston Villa',5,'T'); A.S.watchMode='never';
console.log('    engine '+A.ENGINE_V+'   draftRounds in LEAGUE.offseason: '
  +((A.LEAGUE&&A.LEAGUE.offseason&&A.LEAGUE.offseason.draftRounds)!==undefined?A.LEAGUE.offseason.draftRounds:'none'));
let g=0; while(g++<8000){ A.doAdvance();
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  if(A.SEA.phase==='done')break }
const y0=A.U.year;
if(!A.S.off){ try{ A.openOffseason() }catch(e){} }
let cls=null; try{ const c=A.nflDraftClass(A.U,A.S.myTeam); cls=c&&c.list?c.list:null }catch(e){ cls='threw: '+e.message.slice(0,60) }
console.log('    nflDraftClass: '+(typeof cls==='string'?cls:(cls?Object.keys(cls).length+' prospects':'null')));
try{ A.commitOffseason() }catch(e){ console.log('    commit threw: '+e.message.slice(0,80)) }
console.log('    year '+y0+' -> '+A.U.year);
let men=0, marked=0, withDraft=0, thisYear=0, joinedNow=0;
A.NAMES.forEach(t=>(A.U.roster[t]||[]).forEach(p=>{ if(!p)return; men++;
  if(p.drafted)marked++; if(p.draft)withDraft++;
  if(p.drafted&&p.draft&&p.draft.year===y0)thisYear++;
  if(p.joined===A.U.year||p.joined===y0)joinedNow++; }));
console.log('    of '+men+' men on soccer rosters: '+marked+' marked drafted, '+withDraft+' carry a draft record, '
  +thisYear+' drafted in '+y0+', '+joinedNow+' joined this summer');
console.log('    >>> '+(thisYear?'soccer DOES put a drafted class on rosters, so the fix applies and the earlier 0 of 0 was a probe fault'
  :marked?'soccer marks '+marked+' men drafted but none with a year matching this class, so the probe cannot key on it'
  :'soccer marks NOBODY drafted, so the epl edit changes nothing and the fix does not apply to it'));
