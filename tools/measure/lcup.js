/* round 146 Build 2: the Carabao Cup, measured. The bracket is asserted round by round, because a pool that
   cannot be halved would otherwise drop clubs in silence.
     node tools/measure/lcup.js      last line: LCUP <pass> of <n> */
const path=require('path');const {load}=require('./../../test/harness.js');
const F=path.join(process.env.DIST||path.join(__dirname,'..','..','dist'),'soccer-coach.html');
const club=process.env.CLUB||'Chelsea';
const WANT=[36,24,16,8,4,2,2,1];
const A=load({file:F,expose:['S','SEA','U','newDynasty','doAdvance','live','liveTick','answerLive','NAMES',
  'LCUP_ROUNDS','lcupFate','CONF','DIVS']});
let pass=0,n=0; const ck=(w,c,g)=>{ n++; if(c)pass++; else console.log('  FAIL '+w+'  got: '+g) };
let threw=null, mine=0;
A.newDynasty(club,5,'T');
const C0=A.SEA.lcup;
ck('the cup exists',!!C0,C0?'yes':'no lcup on the season');
ck('it reported no calendar clash and no error',!!C0&&!C0.err,(C0&&(C0.note||C0.err))||0);
try{
  for(let g=0;g<220&&A.SEA.phase==='week';g++){
    A.doAdvance();
    let t=0; while(A.live&&!A.live.done&&t++<9000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
  }
}catch(e){ threw=e.message+' | '+(e.stack||'').split('\n')[1] }
const C=A.SEA.lcup||{};
ck('a whole season did not throw',!threw,threw||'ok');
/* the bracket, round by round */
const got=[];
for(let i=0;i<8;i++){ const d=(C.draws&&C.draws[i])||[]; got.push(d.length);
  ck(A.LCUP_ROUNDS[i].short+' drew '+WANT[i]+' ties',d.length===WANT[i],d.length+' ties') }
/* nobody plays twice on one date */
let dbl=0;
Object.keys(C.draws||{}).forEach(i=>{ const seen={}; (C.draws[i]||[]).forEach(p=>p.forEach(t=>{ if(seen[t])dbl++; seen[t]=1 })) });
ck('no club has two ties in one round',dbl===0,dbl+' doubled');
ck('a winner was crowned',!!C.winner,C.winner||'none');
ck('no errors were swallowed',!C.err,(C.note||C.err)||0);
/* the user's own club really played in it */
mine=(A.SEA.sched||[]).filter(g=>g.lcup!==undefined&&(g.home===A.S.myTeam||g.away===A.S.myTeam)).length;
ck('the user played in it',mine>0,mine+' ties');
/* the field is the 92 professional clubs */
const tier=t=>{ const d=A.DIVS[A.CONF[t]]; return d?d.tier:0 };
const all={}; Object.keys(C.draws||{}).forEach(i=>(C.draws[i]||[]).forEach(p=>p.forEach(t=>all[t]=1)));
const nonpro=Object.keys(all).filter(t=>tier(t)>4);
ck('no club below the fourth tier is in it',nonpro.length===0,nonpro.slice(0,3).join(', '));
console.log('  ties per round: '+got.join(', ')+'   (wanted '+WANT.join(', ')+')');
console.log('  '+club+' played '+mine+' ties, fate: '+(A.lcupFate(A.SEA,A.S.myTeam)||'none')
  +'   winner '+(C.winner||'none')+', clubs seen '+Object.keys(all).length);
console.log('LCUP '+pass+' of '+n+(pass===n?'  MATCH':'  MISMATCH'));
process.exit(pass===n?0:1);
