/* The mechanism, measured directly, since driving draft night is a separate job. The claim in
   docs/DRAFTEE-RENAME.md is that distinctLeague/distinctNewcomers take a name away from a man marked drafted this
   year. So: snapshot every roster, call the de-duplication the way the summer calls it, and report exactly WHO was
   renamed, with whether he was a draftee and whether he was on the player's own club.
   Deterministic (names, not timing), so safe beside a browser test. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'football-coach-pro.html';
const A=load({file:path.resolve(process.env.DIST||'dist',PAGE),
  expose:['newDynasty','SEA','S','U','doAdvance','openOffseason','commitOffseason','NAMES','live','answerLive','liveTick',
          'distinctLeague','distinctNewcomers','ENGINE_V']});
A.newDynasty(process.argv[3]||'Kansas City',+(process.argv[4]||5),'T'); A.S.watchMode='never';
if(typeof A.distinctLeague!=='function'){ console.log('    distinctLeague is not reachable from the harness, so this measures nothing'); process.exit(2) }
const all=()=>{ const out=[]; A.NAMES.forEach(t=>(A.U.roster[t]||[]).forEach((p,i)=>{ if(p&&p.n)
  out.push({t,i,n:p.n,drafted:!!p.drafted,dy:(p.draft&&p.draft.year)||null,peak:p.peak,joined:p.joined||null}) })); return out };
/* play a season and commit, so there IS a fresh draft class on the rosters */
let g=0; while(g++<8000){ A.doAdvance();
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  if(A.SEA.phase==='done')break }
if(!A.S.off){ try{ A.openOffseason() }catch(e){} }
try{ A.commitOffseason() }catch(e){ console.log('    commit threw: '+e.message.slice(0,90)) }
console.log('    '+PAGE+'  '+A.S.myTeam+'  engine '+A.ENGINE_V+'  year '+A.U.year);
const before=all();
const draftees=before.filter(x=>x.drafted&&x.dy===A.U.year-1);
console.log('    on the rosters now: '+before.length+' men, of whom '+draftees.length+' are marked drafted in '+(A.U.year-1));
/* count names held more than once, which is what the de-duplication exists for */
const c=new Map(); before.forEach(x=>c.set(x.n,(c.get(x.n)||0)+1));
const dupes=[...c.entries()].filter(([n,k])=>k>1);
console.log('    names held by more than one man right now: '+dupes.length+(dupes.length?'   e.g. '+dupes.slice(0,3).map(d=>d[0]+' x'+d[1]).join(', '):''));
/* now run it */
const known=new Set(); A.NAMES.forEach(t=>(A.U.roster[t]||[]).forEach(p=>{ if(p&&p.peak!==undefined)known.add(p) }));
try{ A.distinctLeague(A.U) }catch(e){ console.log('    distinctLeague threw: '+e.message.slice(0,90)) }
try{ if(typeof A.distinctNewcomers==='function')A.distinctNewcomers(A.U,known) }catch(e){}
const after=all();
const moved=before.map((x,k)=>({b:x,a:after[k]})).filter(x=>x.a&&x.a.n!==x.b.n);
console.log('    the de-duplication renamed '+moved.length+' men');
const dMoved=moved.filter(x=>x.b.drafted&&x.b.dy===A.U.year-1);
const mineMoved=moved.filter(x=>x.b.t===A.S.myTeam);
console.log('      of those, drafted this class: '+dMoved.length+'    on the player\'s own club: '+mineMoved.length);
moved.slice(0,6).forEach(x=>{
  const a=x.b.n, b=x.a.n, sa=a.slice(a.indexOf(' ')), sb=b.slice(b.indexOf(' '));
  console.log('        '+(x.b.t===A.S.myTeam?'YOURS  ':'       ')+x.b.t.slice(0,14).padEnd(14)+' slot '+String(x.b.i).padEnd(3)
    +' "'+a+'" -> "'+b+'"   surname kept: '+(sa===sb?'yes':'NO')+'   drafted: '+(x.b.drafted?'yes':'no'));
});
console.log('    >>> '+(dMoved.length?'REPRODUCED the mechanism: '+dMoved.length+' man/men marked drafted this class lost the name they were given'
  :moved.length?'the de-duplication renamed '+moved.length+' men but NONE was a draftee of this class, so the diagnosis is not confirmed'
  :'it renamed NOBODY, so either there were no collisions or this measures nothing'));
