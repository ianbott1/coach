/* round 147. Instinct's most serious finding: "in three of the seven games this build, the default 'everything is
   already set' offseason plan hurts a player who trusts it, with no warning". Pro basketball "re-signed four
   players and landed $9M over the owner's limit, on course for a $33M tax bill"; college football kept 14 players
   for $5.9M of a $15.4M use-it-or-lose-it budget; college basketball left $14.5M of $17.6M unspent. An illegal
   default is a bug under any reading, and the rest breaks Ian's own rule that players who sim are not punished.

   THE FIRST VERSION OF THIS PROBE WOULD HAVE PASSED VACUOUSLY, and that is worth recording. It asked for
   `payroll` and `budgetOf` in all three games; `payroll` does not exist in either college game and `budgetOf`
   only in soccer, so both college cases read null, and the rule `ok=(over==null)||over<=0` scored null as LEGAL.
   It was killed before its 90 minutes were up. An unreadable figure now FAILS, which is the only honest way
   round the trap this repo's notes already record twice: a group that cannot reach its case must fail, not pass.

   Two groups, because the two halves have different money models:
     A, pro basketball: the COMMITTED payroll against the owner's limit (nbaBudget, 24_cap), read BEFORE and
        AFTER the commit, since an owner's mood can cut the limit afterwards. Men kept is printed too, so a plan
        that applied nothing cannot look like a legal one.
     B, the college games: the market budget (pxBudget) against the offers the default plan actually makes.
        Its first form used budgetLeft() and reported pool 0.0 four times, scoring that as fine: with the market
        on, open() returns pool 0 by design, so the bucket pool has not existed since engine 26.
     DIST=. node tools/measure/default-plan.js     (released build: expected to show both faults) */
const path=require('path');const {load}=require('./../../test/harness.js');
const A_CASES=[{lg:'basketball-coach-pro',club:'Orlando',seeds:[5,42,11]}];
const B_CASES=[{lg:'football-coach',club:'Boise State',seeds:[5,42]},
               {lg:'basketball-coach',club:'Loyola Chicago',seeds:[5,42]}];
const EX=['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','commitOffseason',
  'payroll','nbaBudget','budgetLeft','pxBudget','pxStaffKeep','pxU','POS','NAMES','TAX_LINE'];
let nA=0,okA=0,nB=0,okB=0,unread=0; const rows=[];
const reach=(A,club,sd)=>{ A.newDynasty(club,sd,'Trust'); let g=0;
  while(g++<900&&!A.S.off){ if(A.SEA&&A.SEA.phase==='week'||A.SEA&&A.SEA.phase!=='week'){ A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } } }
  return !!A.S.off };
for(const C of A_CASES)for(const sd of C.seeds){
  nA++; const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),C.lg+'.html');
  let A; try{ A=load({file:F,expose:EX}) }catch(e){ rows.push('A '+C.lg+' seed '+sd+': page would not load: '+e.message); unread++; continue }
  let got=false; try{ got=reach(A,C.club,sd) }catch(e){ rows.push('A seed '+sd+': '+e.message); unread++; continue }
  if(!got){ rows.push('A seed '+sd+': never reached the offseason  <-- MEASURED NOTHING'); unread++; continue }
  const lim0=(()=>{try{return A.nbaBudget(A.U,C.club)}catch(e){return null}})();
  const men0=(A.U.roster[C.club]||[]).filter(Boolean).length;
  try{ A.commitOffseason() }catch(e){ rows.push('A seed '+sd+': commitOffseason threw: '+e.message); unread++; continue }
  const lim1=(()=>{try{return A.nbaBudget(A.U,C.club)}catch(e){return null}})();
  const pay=(()=>{try{return A.payroll(A.U.roster[C.club])}catch(e){return null}})();
  const men1=(A.U.roster[C.club]||[]).filter(Boolean).length;
  if(lim0==null||lim1==null||pay==null){ rows.push('A seed '+sd+': a figure would not read (limit '+lim0+'/'+lim1+', payroll '+pay+')  <-- MEASURED NOTHING'); unread++; continue }
  const lim=Math.min(lim0,lim1), over=+(pay-lim).toFixed(1);
  if(over<=0)okA++;
  rows.push('A '+C.lg+' seed '+sd+': limit '+lim0+(lim1!==lim0?(' -> '+lim1):'')+', payroll '+pay.toFixed(1)+
    ', squad '+men0+' -> '+men1+(over>0?('   <-- OVER THE OWNER\'S LIMIT by '+over):('   '+(-over).toFixed(1)+' under')));
}
for(const C of B_CASES)for(const sd of C.seeds){
  nB++; const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),C.lg+'.html');
  let A; try{ A=load({file:F,expose:EX}) }catch(e){ rows.push('B '+C.lg+' seed '+sd+': page would not load: '+e.message); unread++; continue }
  let got=false; try{ got=reach(A,C.club,sd) }catch(e){ rows.push('B seed '+sd+': '+e.message); unread++; continue }
  if(!got){ rows.push('B '+C.lg+' seed '+sd+': never reached the offseason  <-- MEASURED NOTHING'); unread++; continue }
  /* budgetLeft() was the WRONG instrument and reported pool 0.0 four times out of four, which my first rule
     scored as "fine". cfb/26_offseason.js:328: when the market is on (engine 26+, so always now) open() returns
     {pool:0}, because the buckets were replaced by the market. The budget Instinct is talking about is the
     market's (pxBudget), and the same line shows what the default plan starts as: offers:[] and keep:{}. */
  const bud=(()=>{ try{ const b=A.pxBudget(A.U,C.club,(A.SEA&&A.SEA.rec)||null); return b&&b.tot }catch(e){ return null } })();
  const pk=(A.S.off&&A.S.off.picks)||{};
  const offers=Array.isArray(pk.offers)?pk.offers.length:null;
  /* the EFFECTIVE keep count, not Object.keys(pk.keep).length: pk.keep holds a person's OVERRIDES, and
     pxKeepOf applies the staff's plan where there are none ("a person's choices over the staff's, else the
     staff's"). My first version printed "marks 0 men to keep", which is false and is the opposite of the bug. */
  const keep=(()=>{ try{ const k=A.pxStaffKeep(A.pxU(),C.club,(A.SEA&&A.SEA.rec)||null,null,null);
    return Object.keys(k).filter(x=>k[x]).length }catch(e){ return null } })();
  if(!bud||offers==null){ rows.push('B '+C.lg+' seed '+sd+': budget '+bud+', offers '+offers+'  <-- MEASURED NOTHING'); unread++; continue }
  if(offers>0)okB++;
  rows.push('B '+C.lg+' seed '+sd+': market budget $'+bud.toFixed(1)+'M, the DEFAULT plan makes '+offers+
    ' offers; the staff keep plan holds '+keep+' men'+(offers?'   fine':'   <-- the whole $'+bud.toFixed(1)+'M goes unspent, silently'));
}
rows.forEach(r=>console.log('        '+r));
console.log('  A (owner\'s limit): '+okA+' of '+nA+' legal.   B (offers made by default): '+okB+' of '+nB+'.   unreadable: '+unread);
const ok=unread===0&&nA>0&&nB>0&&okA===nA&&okB===nB;
console.log('DEFAULTPLAN '+(ok?'ALL CLEAN':'PROBLEMS: '+(nA-okA)+' illegal, '+(nB-okB)+' making no offers at all, '+unread+' measured nothing'));
process.exit(ok?0:1);
