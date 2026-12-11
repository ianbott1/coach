/* round 147. Instinct's prerequisite, and the most serious item in the whole feedback: "in three of the seven
   games this build, the default 'everything is already set' offseason plan hurts a player who trusts it, with
   no warning", and in pro basketball it "re-signed four players and landed $9M over the owner's limit, on
   course for a $33M tax bill". An illegal default is a bug under any reading, and the rest breaks Ian's own
   rule that players who sim are not punished.

   This measures the COMMITTED state, not the plan function's own arithmetic, because the two can disagree:
   nflResignPlan already checks `pay+ask<=lim-ROOKIE_ROOM`, so whatever Instinct saw happened elsewhere (the
   likeliest suspect is 26_offseason.js:59 falling back to TAX_LINE when u/t do not resolve, and an owner's
   limit can sit BELOW the tax line). Measuring says which, instead of me guessing and fixing the wrong line.

     DIST=. node tools/measure/default-plan.js     (released build: expected to show the breach)
   last line: DEFAULTPLAN <legal> of <n> legal, <silent> silently under-spent
   One season a case, so keep SEEDS short. */
const path=require('path');const {load}=require('./../../test/harness.js');
const CASES=[
  {lg:'basketball-coach-pro', club:'Orlando',  seeds:[5,42]},
  {lg:'football-coach',       club:'Boise State', seeds:[5]},
  {lg:'basketball-coach',     club:'Loyola Chicago', seeds:[5]}
];
let legal=0, n=0, silent=0; const rows=[];
for(const C of CASES){
  const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),C.lg+'.html');
  for(const sd of C.seeds){
    let A;
    try{ A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive',
      'commitOffseason','payroll','POS','NAMES','nbaBudget','TAX_LINE','budgetOf','LEAGUE']}) }
    catch(e){ rows.push(C.lg+' seed '+sd+': the page would not load: '+e.message); continue }
    try{ A.newDynasty(C.club,sd,'Trust') }catch(e){ rows.push(C.lg+' seed '+sd+': no career: '+e.message); continue }
    // play the season out, taking whatever the game offers, to reach the summer
    let guard=0;
    while(guard++<600&&A.SEA&&A.SEA.phase!=='done'){
      A.doAdvance();
      let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    }
    const lim=(()=>{ try{ return A.nbaBudget?A.nbaBudget(A.U,C.club):(A.budgetOf?A.budgetOf(A.U,C.club):null) }catch(e){ return null } })();
    // accept every default: touch nothing, then commit
    let err=null; try{ A.commitOffseason() }catch(e){ err=e.message }
    if(err){ rows.push(C.lg+' seed '+sd+': commitOffseason threw: '+err); n++; continue }
    const pay=(()=>{ try{ return A.payroll(A.U.roster[C.club]) }catch(e){ return null } })();
    n++;
    const over=(lim!=null&&pay!=null)?+(pay-lim).toFixed(1):null;
    const ok=(over==null)||over<=0;
    if(ok)legal++;
    const unspent=(lim!=null&&pay!=null)?+(lim-pay).toFixed(1):null;
    const frac=(lim&&unspent!=null)?unspent/lim:null;
    if(frac!=null&&frac>=0.35){ silent++; }
    rows.push(C.lg+' seed '+sd+': limit '+lim+', payroll '+pay+
      (over!=null?(over>0?('  <-- OVER by '+over):('  '+unspent+' unspent'+(frac>=0.35?' <-- '+Math.round(frac*100)+'% of the budget left unspent, silently':''))):''));
  }
}
rows.forEach(r=>console.log('        '+r));
if(!n)console.log('  FAIL no case committed an offseason: the probe measured nothing');
console.log('DEFAULTPLAN '+legal+' of '+n+' legal, '+silent+' silently under-spent'+((n&&legal===n&&!silent)?'  ALL CLEAN':'  PROBLEMS'));
process.exit((n&&legal===n&&!silent)?0:1);
