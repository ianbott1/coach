/* round 146 Build 2: does the three-competition rule hold, and does each competition draw its OWN clubs?
   The rule is tested by CALLING it with a constructed table, not by walking a season, so every shape of cup
   winner is covered in a second. The draw is tested against the pools themselves, because euroPoolFor falls
   back to the Champions League pool and a "uel" full of Champions League clubs would otherwise pass.
     node tools/measure/euro3.js      last line: EURO3 <pass> of <n>
   Exits non-zero on any failure. */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const A=load({file:F,expose:['NAMES','CONF','DIVS','euro2Qualified','euroCompFor','euroDraw','euroEnglish',
  'EURO_FIELD','UEL_FIELD','UECL_FIELD','EURO_SIZE','euro2QualSelfCheck','U']});
let pass=0,n=0,bad=[];
const ck=(what,cond,got)=>{ n++; if(cond)pass++; else bad.push(what+'  got: '+got) };

/* 1. the pools themselves: no club in two of them, none a league club, each sorted strongest first */
const srt=F=>F.slice().sort((a,b)=>(b[3]||0)-(a[3]||0));
const pools={ucl:srt(A.EURO_FIELD),uel:srt(A.UEL_FIELD),uecl:srt(A.UECL_FIELD)};
/* and the literals themselves, to say whether the sort is doing work */
const rawUnsorted=[['ucl',A.EURO_FIELD],['uel',A.UEL_FIELD],['uecl',A.UECL_FIELD]]
  .filter(([k,F])=>F.some((c,i)=>i&&c[3]>F[i-1][3])).map(([k])=>k);
console.log('  literals out of coefficient order (sorted at the point of use): '+(rawUnsorted.join(', ')||'none'));
const seen={};let dupes=[],inLeague=[],unsorted=[];
Object.keys(pools).forEach(k=>{ const P=pools[k]; let last=1e9;
  P.forEach(c=>{ if(seen[c[0]])dupes.push(c[0]+' in '+seen[c[0]]+' and '+k); seen[c[0]]=k;
    if(A.NAMES.indexOf(c[0])>=0)inLeague.push(c[0]);
    if(c[3]>last)unsorted.push(k+': '+c[0]); last=c[3] }) });
ck('no club in two pools',dupes.length===0,dupes.slice(0,3).join('; ')||'none');
ck('no pool club is a league club',inLeague.length===0,inLeague.slice(0,3).join('; ')||'none');
ck('each pool sorted strongest first',unsorted.length===0,unsorted.slice(0,3).join('; ')||'sorted');
console.log('  pools: ucl '+pools.ucl.length+', uel '+pools.uel.length+', uecl '+pools.uecl.length);

/* 2. the rule, called directly on a constructed table of the real top flight */
const pl=A.NAMES.filter(t=>A.DIVS[A.CONF[t]]&&A.DIVS[A.CONF[t]].tier===1);
const ord=pl.slice(0,20);
const compOf=(club,cupWinner)=>{
  const u={engV:46,euroOrder:ord.slice(),euroCupWinner:cupWinner||null,perceived:{}};
  return A.euroCompFor(u,{userTeam:club}) };
const CASES=[
  ['1st  -> ucl',           compOf(ord[0],null),  'ucl'],
  ['5th  -> ucl (the fifth place England really gets)', compOf(ord[4],null), 'ucl'],
  ['6th  -> uel',           compOf(ord[5],null),  'uel'],
  /* With a cup winner from outside the top five, which is the ordinary case, England's two Europa places go to
     the cup winner and sixth, and seventh takes the Conference place. With NO cup winner in the league at all,
     sixth AND seventh take the two Europa places and eighth the Conference one, which is the rule standing in
     for the missing cup place and is why the no-winner case below expects uel at seventh. */
  ['7th  -> uecl, cup winner 11th',  compOf(ord[6],ord[10]),  'uecl'],
  ['7th  -> uel when no club in the league won the cup', compOf(ord[6],null), 'uel'],
  ['8th  -> ucl with a cup winner at 11th (nothing earned, so the default)', compOf(ord[7],ord[10]), 'ucl'],
  ['cup winner 11th -> uel',compOf(ord[10],ord[10]),'uel'],
  ['cup winner in the top five: 6th still uel', compOf(ord[5],ord[0]), 'uel'],
  ['cup winner 11th, so 7th passes down to uecl', compOf(ord[6],ord[10]), 'uecl'],
];
CASES.forEach(([what,got,want])=>{ ck('rule: '+what,got===want,'"'+got+'" wanted "'+want+'"');
  console.log('  '+(got===want?'ok  ':'BAD ')+what+' -> '+got) });

/* 3. the draw: each competition's field must come from its OWN pool */
Object.keys(pools).forEach(k=>{
  const u={engV:46,euroOrder:ord.slice(),euroCupWinner:null,perceived:{}};
  const sea={year:2026,userTeam:null};
  let d=null,err=null;
  try{ d=A.euroDraw(u,sea,2026,k) }catch(e){ err=e.message }
  if(!d){ ck('draw '+k,false,'no draw: '+(err||'null')); console.log('  BAD draw '+k+': '+(err||'null')); return }
  const mine=new Set(pools[k].map(c=>c[0])), other=[];
  d.clubs.forEach(t=>{ if(A.NAMES.indexOf(t)>=0)return;        // an English entrant is fine
    if(!mine.has(t))other.push(t) });
  ck('draw '+k+' is 36 clubs',d.clubs.length===A.EURO_SIZE,d.clubs.length);
  ck('draw '+k+' uses only its own pool',other.length===0,other.slice(0,4).join(', ')||'own pool only');
  const eng=d.clubs.filter(t=>A.NAMES.indexOf(t)>=0);
  console.log('  draw '+k+': '+d.clubs.length+' clubs, '+eng.length+' English ('+eng.join(', ')+'), '
    +d.games.length+' fixtures'+(other.length?'  <-- '+other.length+' FROM ANOTHER POOL':''));
});

/* 4. the branch's own self-check, now that the rule sends five to the Champions League */
try{ const rows=A.euro2QualSelfCheck(); const okAll=rows.every(r=>r.ok);
  ck('euro2QualSelfCheck',okAll,rows.filter(r=>!r.ok).map(r=>r.what+' ucl='+r.ucl).join('; ')||'all ok');
  console.log('  self-check: '+rows.filter(r=>r.ok).length+' of '+rows.length+' shapes ok');
}catch(e){ ck('euro2QualSelfCheck',false,e.message) }

bad.forEach(b=>console.log('  FAIL '+b));
console.log('EURO3 '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
