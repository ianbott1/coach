/* Round 149: the promise is a receipt the career keeps, and it is said out loud on the row where the call is made.

   This test exists because two full-season reviews on 11 December 2026 found the same hole from the outside.
   Bich: the promise made in Week 3 is never mentioned again. Muse: "the promise disappears at the contract
   screen", with the pass condition that a save and reload must keep the choice, the reason and the status.

   What the published build (engine 48) did: the answer wrote P.asked["promised|"+name]=1 and that was all of it.
   Nothing in src/ ever read that key back: one grep, one hit, and the hit is the write. It was also keyed by
   name, which this codebase's own notes warn against. So the game said "He'll remember if the call never comes"
   and nothing it drew could tell you whether it had.

   One claim I got wrong and corrected: I first said the old flag could not survive a reload, because sea.ppl is
   non-enumerable and the save carries no "promised|". The save does not, but the ANSWER does: answerTalk writes
   S.talks, the save carries it, the load restores SEA.talkLog, and pplResolve replays it, which rebuilds the
   flag (measured, false before and true after). A flag no screen reads is invisible however well it persists,
   so the root cause stands as "no reader", and the persistence claim was mine and wrong.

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
           'staffTag','staffPlanHTML','prBook','prFor','prSummer','promote'];
let made=0,ctl=0,rel=0,kept=0,broke=0,moved=0,settled=0,summer=0,fail=0, lines=[];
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
  /* 4. his slot moves. A promotion or a benching reorders the roster, and the first version of prFor then saw a
        stranger in the slot, wrote status="gone" and returned null: the promise vanished silently, which is the
        failure this round exists to fix. It also overwrote a settled outcome on a later read. Both measured. */
  const RR=A.U.roster[my]||[];
  if(RR[SLOT]&&RR[9]&&RR[9].n!==man.n){
    const sw=RR[SLOT]; RR[SLOT]=RR[9]; RR[9]=sw;
    const at=RR.findIndex(x=>x&&x.n===man.n);
    /* ask only about the slot he is in NOW, which is what the contract row does: the earlier version of this
       group asked about the old slot first, which repaired the record and hid the fault. */
    if(at>=0&&A.prFor(my,at))moved++;
    else bad(G.lg+': the promise was lost when he moved from slot '+SLOT+' to '+at);
    const sw2=RR[at]; RR[at]=RR[SLOT]; RR[SLOT]=sw2;   // put the roster back
  }
  /* 5. a settled outcome is the career's record and a render must not touch it */
  const bk=A.prBook(), kk=Object.keys(bk).filter(k=>k.indexOf(my+'|')===0)[0];
  if(kk){ const was=bk[kk].status; bk[kk].status='kept'; A.prFor(my,SLOT); A.prFor(my,9);
    if(bk[kk].status==='kept')settled++; else bad(G.lg+': a render overwrote a settled outcome ("kept" became "'+bk[kk].status+'")');
    bk[kk].status=was }
  /* walk to the offseason, where the call is made */
  let n=0; while(n<400&&!(A.S.off&&A.S.off.picks)){ try{ A.doAdvance() }catch(e){ break } n++;
    let g=0; while(A.live&&!A.live.done&&g<6000){ try{ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }catch(e){ break } g++ } }
  if(!(A.S.off&&A.S.off.picks)){ bad(G.lg+': never reached the offseason in '+n+' advances'); continue }
  const P=A.S.off.picks, asks=Object.keys(P.asks||{}).map(Number);
  if(!G.pro){ lines.push('    '+G.lg+': college, '+asks.length+' contract rows (recruiting, not contracts): skipped'); continue }
  if(!asks.length){ bad(G.lg+': no contract rows at all in the offseason'); continue }
  /* 1. the row of a man whose deal IS up, which is the row the reviewers were looking at. The promise made in
        season one is on slot 3; where his deal is not up we promise a man whose is, through the same answer
        path, so every sport measures the real verdict and not only the "not due yet" wording. */
  let target=asks.indexOf(SLOT)>=0?SLOT:-1;
  if(target<0){ const c=asks.find(i=>A.U.roster[my][i]);
    if(c===undefined){ bad(G.lg+': no man on any contract row'); continue }
    try{ A.applyTalk(A.SEA,{k:"contract",n:A.U.roster[my][c].n},"promise"); target=c }
    catch(e){ bad(G.lg+': could not promise a man whose deal is up: '+e.message); continue } }
  /* let go: the staff's own plan, with the promise called in beside it */
  P.resign=P.resign||{}; P.resign[target]=false;
  let tag=''; try{ tag=A.staffTag(target)||'' }catch(e){ bad(G.lg+': staffTag threw: '+e.message); continue }
  const txt1=tag.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  if(/You promised him/.test(tag)&&/lets him go/.test(tag)){ made++; lines.push('    '+G.lg+' (let go): '+txt1.slice(0,118)) }
  else bad(G.lg+': the let-go row does not call the promise in: '+txt1.slice(0,90));
  let card=''; try{ card=A.staffPlanHTML(P)||'' }catch(e){}
  if(/this plan breaks/.test(card))broke++; else bad(G.lg+': the plan card does not name the promise it breaks');
  /* 6. keep: the same row, the other decision */
  P.resign[target]=true;
  let tag2=''; try{ tag2=A.staffTag(target)||'' }catch(e){}
  if(/keeps your word/.test(tag2))kept++; else bad(G.lg+': the keep row does not say the word is kept: '+tag2.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,90));
  let card2=''; try{ card2=A.staffPlanHTML(P)||'' }catch(e){}
  if(/this plan breaks/.test(card2))bad(G.lg+': the plan card still names a broken promise after the plan kept him');
  /* 2. control: a man never promised says nothing */
  let c2=-1; for(let k=0;k<RR.length;k++) if(k!==target&&RR[k]&&!A.prFor(my,k)){ c2=k; break }
  if(c2<0){ bad(G.lg+': no unpromised man to use as a control') }
  else{ let t2=''; try{ t2=A.staffTag(c2)||'' }catch(e){}
    if(/You promised him/.test(t2)) bad(G.lg+': an UNPROMISED row claims a promise (slot '+c2+')'); else ctl++ }
  /* 7. the summer settles it, and the career keeps the outcome */
  /* The summer, asserted on the EXACT status of the exact man, both ways. The first version of this group
     accepted any status that was not "open", and that is how a false "broke" got past it: prSummer trusted the
     slot on the record, found a stranger there after a reorder, and wrote "broke" for a man still on the roster.
     Nothing here is worse than telling a player he broke a word he kept, so this asserts the word itself. */
  if(typeof A.prSummer!=='function'){ bad(G.lg+': no prSummer') }
  else{
    const B2=A.prBook(), key=()=>Object.keys(B2).filter(k=>B2[k]&&B2[k].who===A.U.roster[my][target].n)[0];
    const k1=key();
    if(!k1){ bad(G.lg+': the promised man has no record to settle') }
    else{
      P.resign[target]=true; B2[k1].status='open'; const rk=A.prSummer(my);
      const sk=B2[k1].status;
      P.resign[target]=false; B2[k1].status='open'; const rb=A.prSummer(my);
      const sb=B2[k1].status;
      if(sk==='kept'&&sb==='broke'&&rk.kept>=1&&rb.broke>=1){ summer++;
        lines.push('    '+G.lg+': re-signed he is "kept", let go he is "broke" (the decision settles it, not the roster)') }
      else bad(G.lg+': the summer settled him wrongly: re-signed gave "'+sk+'" ('+JSON.stringify(rk)+'), let go gave "'+sb+'" ('+JSON.stringify(rb)+')');
    }
  }
}
lines.forEach(l=>console.log(l));
console.log('  counted: let-go rows '+made+', keep rows '+kept+', cards naming a break '+broke+', controls clean '+ctl
  +', reloads survived '+rel+', slot moves followed '+moved+', settled outcomes untouched '+settled+', summers settled '+summer);
if(!made||!kept||!broke||!ctl||!rel||!moved||!settled||!summer){ console.log('  MISMATCH a group reached no case, which is not a pass'); process.exit(1) }
if(fail){ console.log('  MISMATCH '+fail+' failed'); process.exit(1) }
console.log('  MATCH the promise is kept by the career, follows the man, and is said on the row where the call is made');
