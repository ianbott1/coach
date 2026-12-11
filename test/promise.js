/* Round 149: the promise is a receipt the career keeps, and it is said out loud on the row where the call is made.

   This test exists because two full-season reviews on 11 December 2026 found the same hole from the outside.
   Bich: the promise made in Week 3 is never mentioned again. Muse: "the promise disappears at the contract
   screen", with the pass condition that a save and reload must keep the choice, the reason and the status.

   What the published build (engine 48) did: the answer wrote P.asked["promised|"+name]=1 and that was all of it.
   Nothing in src/ ever read that key back (one grep, one hit, and the hit is the write); sea.ppl is
   non-enumerable, so a 977KB save carried no trace of it; and it was keyed by name, which this codebase's own
   notes warn against. So the game said "He'll remember if the call never comes" and could not remember anything.

   Three groups, each of which FAILS on the published build:
     1. made     the promise is written by the real answer path and the contract row says so
     2. control  a man who was not promised shows nothing (no false positives)
     3. reload   the receipt survives a save and a fresh page, intact

   Every group is counted and an empty group FAILS, because a group that never reached its case is not a pass.  */
const path=require('path');
const {load}=require('./harness.js');
const D=process.env.DIST||path.join(__dirname,'..','dist','site');
const ONLY=process.env.ONLY||'';
/* the promise lives on a professional contract: the college games recruit instead, and have no contract talk */
const GAMES=[
  {f:'football-coach-pro.html',  lg:'nfl',  team:'Kansas City', pro:true},
  {f:'basketball-coach-pro.html',lg:'nba',  team:'Boston',      pro:true},
  {f:'hockey-coach-pro.html',    lg:'nhl',  team:'Boston',      pro:true},
  {f:'soccer-coach.html',        lg:'epl',  team:'Arsenal',     pro:true},
  {f:'baseball-coach-pro.html',  lg:'mlb',  team:'Boston',      pro:true},
  {f:'football-coach.html',      lg:'cfb',  team:'Clemson',     pro:false},
  {f:'basketball-coach.html',    lg:'ncaab',team:'Duke',        pro:false},
];
const EXP=['S','SEA','U','newDynasty','applyTalk','doAdvance','live','liveTick','answerLive','saveText',
           'staffTag','staffPlanHTML','prBook','prFor'];
let made=0,ctl=0,rel=0,fail=0, lines=[];
function bad(m){ fail++; lines.push('    FAIL '+m) }
for(const G of GAMES){
  if(ONLY&&ONLY!==G.lg)continue;
  const F=path.join(D,G.f);
  let A; try{ A=load({file:F,expose:EXP}) }catch(e){ bad(G.lg+': the page would not load: '+e.message); continue }
  try{ A.newDynasty(G.team,5,'T') }catch(e){ bad(G.lg+': no dynasty: '+e.message); continue }
  const my=A.S.myTeam, R=A.SEA.roster[my]||[], SLOT=3, man=R[SLOT];
  if(!man){ bad(G.lg+': no man in slot '+SLOT); continue }
  const has=typeof A.prBook==='function';
  if(!has){ lines.push('    '+G.lg+': this build has no receipt at all (the published build)'); bad(G.lg+': no prBook'); continue }
  try{ A.applyTalk(A.SEA,{k:"contract",n:man.n},"promise") }catch(e){ bad(G.lg+': applyTalk threw: '+e.message); continue }
  const rec=A.prBook()[my+'|'+SLOT];
  if(!rec||rec.who!==man.n||rec.status!=='open'){ bad(G.lg+': the answer wrote no usable receipt: '+JSON.stringify(rec||null)); continue }
  /* 3. the reload, done as the app does it: a fresh page handed the saved text's own saga */
  let txt=null; try{ txt=A.saveText(A.S) }catch(e){}
  if(!txt){ bad(G.lg+': saveText gave nothing') }
  else{
    let B=null; try{ B=load({file:F,expose:['S','prBook']}) }catch(e){ bad(G.lg+': the reload page would not load') }
    if(B){ let r2=null;
      try{ B.S.saga=JSON.parse(txt).saga; r2=B.prBook()[my+'|'+SLOT] }catch(e){}
      if(r2&&r2.who===man.n&&r2.status==='open'){ rel++ }
      else bad(G.lg+': the receipt did not survive the reload: '+JSON.stringify(r2||null)); }
  }
  /* walk to the offseason, where the call is made */
  let n=0; while(n<400&&!(A.S.off&&A.S.off.picks)){ try{ A.doAdvance() }catch(e){ break } n++;
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
  if(!(A.S.off&&A.S.off.picks)){ bad(G.lg+': never reached the offseason in '+n+' advances'); continue }
  const asks=Object.keys(A.S.off.picks.asks||{});
  if(!G.pro){ lines.push('    '+G.lg+': college, '+asks.length+' contract rows (recruiting, not contracts): skipped'); continue }
  if(asks.indexOf(String(SLOT))<0){ lines.push('    '+G.lg+': slot '+SLOT+' had no contract up this summer ('+asks.length+' did); the receipt still stands: '+(A.prFor(my,SLOT)?'yes':'no')) }
  /* 1. made: the row says it */
  let tag=''; try{ tag=A.staffTag(SLOT)||'' }catch(e){ bad(G.lg+': staffTag threw: '+e.message); continue }
  if(/You promised him/.test(tag)){ made++; lines.push('    '+G.lg+': '+tag.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,120)) }
  else bad(G.lg+': the contract row does not mention the promise');
  /* 2. control: a man never promised says nothing */
  let c=-1; for(let k=0;k<R.length;k++) if(k!==SLOT&&R[k]&&!A.prFor(my,k)){ c=k; break }
  if(c<0){ bad(G.lg+': no unpromised man to use as a control') }
  else{ let t2=''; try{ t2=A.staffTag(c)||'' }catch(e){}
    if(/You promised him/.test(t2)) bad(G.lg+': an UNPROMISED row claims a promise (slot '+c+')'); else ctl++ }
}
lines.forEach(l=>console.log(l));
console.log('  counted: promise shown '+made+', controls clean '+ctl+', survived a reload '+rel);
if(!made||!ctl||!rel){ console.log('  MISMATCH a group reached no case, which is not a pass'); process.exit(1) }
if(fail){ console.log('  MISMATCH '+fail+' failed'); process.exit(1) }
console.log('  MATCH the promise is kept by the career and said on the row where the call is made');
