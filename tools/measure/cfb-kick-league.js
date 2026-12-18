/* Acceptance 1: an AVERAGE kicker is an exact identity (measured), but a league is a SPREAD, and the logit shift is
   not linear, so the league-wide make rate can still move even when the middle does not. This averages the make
   odds over the 132 kickers the engine actually generates and compares it with the flat curve. */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const A=load({file:path.resolve('dist','football-coach.html'),
  expose:['newDynasty','U','NAMES','fbKickCtx','fbSpecSet','fgOdds','ENGINE_V']});
A.newDynasty('Alabama',7,'T');
const sp=A.U&&A.U.spec, other=A.NAMES.find(t=>t!=='Alabama');
const DISTS=[25,32,38,45,52,58];
const flat=DISTS.map(d=>{ A.fbSpecSet({kp:undefined},true); return A.fgOdds(117-d) });
const rs=A.NAMES.map(t=>sp[t]&&sp[t].K?sp[t].K.r:null).filter(v=>typeof v==='number');
if(!rs.length){ console.log('    engine '+A.ENGINE_V+': no rated kickers, so nothing to average (correct below 60)'); process.exit(0) }
const avg=DISTS.map((d,i)=>{ let s=0; rs.forEach(r=>{
    const kp={home:[Math.round((r-62)/15*1000)/1000,0],away:[0,0]};
    A.fbSpecSet({kp:kp},true); s+=A.fgOdds(117-d) }); return s/rs.length });
console.log('    engine '+A.ENGINE_V+', averaged over the '+rs.length+' kickers the engine generates');
console.log('      distance:        '+DISTS.map(d=>String(d).padStart(7)).join(''));
console.log('      flat curve:      '+flat.map(v=>v.toFixed(4).padStart(7)).join(''));
console.log('      league average:  '+avg.map(v=>v.toFixed(4).padStart(7)).join(''));
console.log('      difference:      '+avg.map((v,i)=>(v-flat[i]>=0?'+':'')+(v-flat[i]).toFixed(4)).map(s=>s.padStart(7)).join(''));
const worst=Math.max.apply(null,avg.map((v,i)=>Math.abs(v-flat[i])));
console.log('    worst drift at any distance: '+worst.toFixed(4));
console.log(worst<=0.02?'MATCH the league-wide make rate is within 0.02 of the old curve at every distance'
  :'MISMATCH the league-wide make rate drifts by '+worst.toFixed(4)+', so the sport\'s kicking moved');
