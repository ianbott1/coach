/* THE REPRODUCTION, which docs/DRAFTEE-RENAME.md must not be built on without.
   Claim under test: a man the player drafts is renamed before he ever plays, surname kept, forename replaced.
   Method, CORRECTED after the first run measured the wrong window: the rename happens DURING the summer commit
   (99_app.js:1782 runs distinctLeague then distinctNewcomers), so a snapshot taken after the commit is already
   past it and the first version of this probe reported 0 of 7 renamed for that reason alone. The name to capture
   is the one the player SAW ON DRAFT NIGHT, which means reading the draft class BEFORE commitOffseason, then
   reading the same roster slots after it.
   This is a NAME check and so deterministic: it does not depend on timing, frames or wall clock, which is why it
   is safe to run beside a browser test. It would not be safe for sc-motion. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'football-coach-pro.html';
const CLUB=process.argv[3]||'Kansas City';
const SEED=+(process.argv[4]||5);
const A=load({file:path.resolve(process.env.DIST||'dist',PAGE),
  expose:['newDynasty','SEA','S','U','doAdvance','openOffseason','commitOffseason','nflDraftClass','NAMES','live','answerLive','liveTick','ENGINE_V']});
A.newDynasty(CLUB,SEED,'T'); A.S.watchMode='never';
const me=()=>A.S.myTeam;
const snap=()=>{ const R=(A.U.roster[me()]||[]); return R.map(p=>p?{n:p.n,drafted:!!p.drafted,
  dy:(p.draft&&p.draft.year)||null, joined:p.joined||null, peak:p.peak}:null) };
console.log('    '+PAGE+'  '+CLUB+'  seed '+SEED+'  engine '+A.ENGINE_V);
let renamedTotal=0, draftedSeen=0, summers=0;
for(let s=1;s<=3;s++){
  let g=0; while(g++<8000){ A.doAdvance();
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
    if(A.SEA.phase==='done')break }
  const y0=A.U.year;
  if(!A.S.off){ try{ A.openOffseason() }catch(e){} }
  /* what draft night showed: the class list, by the id the player picked */
  let shown=[];
  try{
    const P=A.S.off&&A.S.off.picks, cls=(typeof A.nflDraftClass==='function')?A.nflDraftClass(A.U,me()):null;
    const ids=(P&&P.draft)||[];
    if(cls&&cls.list)shown=ids.map(id=>{ const m=cls.list[id]; return m?{id:id,n:m.n}:null }).filter(Boolean);
  }catch(e){ shown=[] }
  console.log('      summer '+s+': draft night showed '+shown.length+' names'+(shown.length?' e.g. '+shown.slice(0,3).map(x=>x.n).join(', '):''));
  try{ A.commitOffseason() }catch(e){ console.log('      commit threw: '+e.message.slice(0,80)); break }
  /* did a name the player was shown vanish from his roster? */
  if(shown.length){
    const now=new Set((A.U.roster[me()]||[]).map(p=>p&&p.n).filter(Boolean));
    const gone=shown.filter(x=>!now.has(x.n));
    console.log('        of those '+shown.length+' shown names, '+gone.length+' are NOT on the roster after the commit'
      +(gone.length?':  '+gone.slice(0,4).map(x=>x.n).join(', '):''));
    if(gone.length)renamedTotal+=gone.length;
  }
  if(A.U.year===y0){ console.log('      summer '+s+': the year did not move, stopping'); break }
  summers++;
  /* the roster straight after the commit: this is what the player is shown */
  const after=snap();
  const fresh=after.map((p,i)=>({p,i})).filter(x=>x.p&&x.p.drafted&&x.p.dy===A.U.year-1);
  draftedSeen+=fresh.length;
  if(!fresh.length){ console.log('      summer '+s+' (year '+y0+' -> '+A.U.year+'): 0 men marked drafted this class, nothing to compare'); continue }
  /* now play on and read the same slots again */
  let g2=0; while(g2++<8000){ A.doAdvance();
    if(A.live&&!A.live.done){ let t=0; while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
    if(A.SEA.phase==='done')break }
  const later=snap();
  const moved=fresh.filter(x=>later[x.i]&&later[x.i].n!==x.p.n);
  renamedTotal+=moved.length;
  console.log('      summer '+s+' (year '+y0+' -> '+A.U.year+'): '+fresh.length+' drafted men; '+moved.length+' renamed by the end of the season');
  moved.slice(0,4).forEach(x=>{
    const a=x.p.n, b=later[x.i].n;
    const sa=a.slice(a.indexOf(' ')), sb=b.slice(b.indexOf(' '));
    console.log('          slot '+x.i+': "'+a+'" -> "'+b+'"   surname kept: '+(sa===sb?'YES':'no'));
  });
}
console.log('    across '+summers+' summers: '+draftedSeen+' drafted men seen, '+renamedTotal+' renamed');
console.log('    >>> '+(renamedTotal?'REPRODUCED: a drafted man on the player\'s own roster is renamed after the player has seen him'
  :draftedSeen?'NOT reproduced here: no drafted man was renamed in '+draftedSeen+' chances'
  :'MEASURED NOTHING: no drafted man was ever seen, so this run proves nothing and must not be quoted'));
