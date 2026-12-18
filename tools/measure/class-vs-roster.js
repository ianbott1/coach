/* The user-visible claim, measured where the user sees it: does a man's name on the DRAFT CLASS (what draft night
   shows) differ from his name on the ROSTER afterwards? Nothing about who renames whom, just whether the name the
   player read changes under him.
   Earlier runs failed for stated reasons: a post-commit snapshot is past the rename, and reading only the picks
   the player made gives nothing when the probe never drove the draft room. This reads the WHOLE class. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'football-coach-pro.html';
const A=load({file:path.resolve(process.env.DIST||'dist',PAGE),
  expose:['newDynasty','SEA','S','U','doAdvance','openOffseason','commitOffseason','NAMES','live','answerLive','liveTick',
          'nflDraftClass','draftClass','ENGINE_V']});
A.newDynasty(process.argv[3]||'Kansas City',+(process.argv[4]||5),'T'); A.S.watchMode='never';
const cls=(typeof A.nflDraftClass==='function')?A.nflDraftClass:(typeof A.draftClass==='function')?A.draftClass:null;
console.log('    class function reachable: '+(cls?'yes':'NO, so this measures nothing')+'    page '+PAGE);
if(!cls)process.exit(2);
let g=0; while(g++<8000){ A.doAdvance();
  if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  if(A.SEA.phase==='done')break }
if(!A.S.off){ try{ A.openOffseason() }catch(e){ console.log('    openOffseason threw: '+e.message.slice(0,80)) } }
let list=null;
try{ const c=cls(A.U,A.S.myTeam); list=c&&c.list?c.list:null }catch(e){ console.log('    class threw: '+e.message.slice(0,90)) }
if(!list){ console.log('    >>> no class list, so this measures nothing'); process.exit(2) }
const shown=Object.keys(list).map(k=>({k,n:list[k]&&list[k].n})).filter(x=>x.n);
console.log('    draft night would show '+shown.length+' prospects, e.g. '+shown.slice(0,3).map(x=>x.n).join(', '));
const y0=A.U.year;
try{ A.commitOffseason() }catch(e){ console.log('    commit threw: '+e.message.slice(0,90)) }
console.log('    year '+y0+' -> '+A.U.year);
/* every man now on any roster who is marked drafted in this class */
const drafted=[]; A.NAMES.forEach(t=>(A.U.roster[t]||[]).forEach((p,i)=>{ if(p&&p.drafted&&p.draft&&p.draft.year===y0)drafted.push({t,i,n:p.n}) }));
console.log('    men on rosters marked drafted in '+y0+': '+drafted.length);
const shownNames=new Set(shown.map(x=>x.n));
const notShown=drafted.filter(x=>!shownNames.has(x.n));
console.log('    of those, carrying a name the class did NOT contain: '+notShown.length);
notShown.slice(0,6).forEach(x=>console.log('        '+(x.t===A.S.myTeam?'YOURS  ':'       ')+x.t.slice(0,14).padEnd(14)+' slot '+String(x.i).padEnd(3)+' now "'+x.n+'"'));
console.log('    >>> '+(notShown.length?'REPRODUCED: '+notShown.length+' drafted man/men carry a name that was never on the class draft night showed'
  :'NOT reproduced: every drafted man carries a name the class contained, so the name the player read did not change'));
