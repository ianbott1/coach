/* Engine 60, round 171: the man carrying the ball decides how far he gets, in a WATCHED game's play-by-play.
   Three things at once, because any one alone could mislead:
     1. the bands: yards a carry against the carrier's rating, read from the live play list (d.pn), not from a probe
     2. the totals: every drive's plays must still sum to the drive's own span, so no drive's yardage moved
     3. the scores: rollDrive is untouched, so the same seeds must give the SAME final scores at 59 and 60
   Asserted control: it refuses to report unless it actually read run plays with a rated carrier.
     node test/fb-carrier-bands.js [games]            (engine from ENGINE_NOW) */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const N=+(process.argv[2]||40);
const A=load({file:path.join((process.env.DIST?path.resolve(process.env.DIST):path.join(__dirname,'..','dist')),'football-coach-pro.html'),
  expose:['newDynasty','SEA','NAMES','ENGINE_V','doAdvance','live','answerLive','liveTick','HL_SPORT']});
A.newDynasty(A.NAMES[0],7,'T');
const BK=[[0,49],[50,57],[58,64],[65,99]];
const band=r=>{ for(let i=0;i<BK.length;i++)if(r>=BK[i][0]&&r<=BK[i][1])return i; return -1 };
const car=BK.map(()=>0), yds=BK.map(()=>0);
let runs=0, rated=0, drives=0, bad=0, scores=[];
let g=0;
while(g++<4000&&drives<N*20){
  A.doAdvance();
  if(A.live&&!A.live.done){ let t=0;
    while(A.live&&!A.live.done&&t++<6000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() }
    const L=A.live; if(!L)continue;
    const tmH=L.g&&L.g.home, tmA=L.g&&L.g.away;
    if(L.hp!=null&&L.ap!=null)scores.push(L.hp+'-'+L.ap);
    else if(L.g)scores.push((L.g.hp||0)+'-'+(L.g.ap||0));
    /* d.pn is attached to the stored ROW, and only when the play-by-play view is rendered (99_app.js:547, :551),
       so a headless run finds none on live.drives: the first version of this read 0 drives and refused to report.
       Call the producer itself, which is the code this change touches: clips0 -> recAll. */
    (L.drives||[]).forEach(d=>{
      let pn=null; try{ pn=A.HL_SPORT&&A.HL_SPORT.recAll?A.HL_SPORT.recAll(L,d):null }catch(e){ pn=null }
      if(Array.isArray(pn)&&pn.length)d=Object.assign({},d,{pn:pn});
      if(!Array.isArray(d.pn)||!d.pn.length)return; drives++;
      const tm=d.home?tmH:tmA, R=(A.SEA.roster&&A.SEA.roster[tm])||[];
      let sum=0;
      d.pn.forEach(q=>{ const kind=q[0], ri=q[1], gn=q[2]||0; sum+=gn;
        if(kind!==0)return;   /* 0 is a run, per the note at 72_highlights.js */
        runs++;
        const p=(ri!=null&&ri>=0)?R[ri]:null;
        if(!p||typeof p.r!=='number')return;
        /* BACKS ONLY. The first reading banded every run and the middle band came out lowest at BOTH engines,
           which is the quarterback: his scrambles and kneels are short, and quarterbacks cluster in one rating band,
           so a band of "all carriers" compares a 60-rated quarterback's kneel against a 60-rated back's carry and
           says nothing about either. This change is about the man carrying the ball, so compare backs with backs. */
        if(p.p!=='RB')return;   /* the RAW roster keeps the position in p.p; pos is the wrapped view's field */
        const b=band(p.r); if(b<0)return;
        rated++; car[b]++; yds[b]+=gn });
      /* the drive's plays must still account for the drive's own span */
      if(d.start!=null&&d.stall!=null){ const span=Math.abs((d.stall-d.start)); if(Math.abs(sum-span)>26)bad++ }
    });
  }
}
console.log('    pro football, engine '+A.ENGINE_V+': '+drives+' watched drives, '+runs+' runs, '+rated+' by a rated BACK');
if(rated<60){ console.log('MISMATCH only '+rated+' runs were by a rated back, so the bands measure nothing'); process.exit(1) }
console.log('    rating band   carries   yards a carry');
const out=[];
BK.forEach(([lo,hi],i)=>{ if(car[i]<25)return; const v=yds[i]/car[i]; out.push([lo,v]);
  console.log('    '+String(lo+'-'+hi).padEnd(14)+String(car[i]).padEnd(10)+v.toFixed(2)) });
console.log('    drives whose plays do not account for their span: '+bad+' of '+drives);
console.log('    score fingerprint: '+require('crypto').createHash('sha1').update(scores.join(',')).digest('hex').slice(0,16)+'  ('+scores.length+' games)');
if(out.length<3){ console.log('MISMATCH too few bands carried enough of the ball'); process.exit(1) }
if(bad>drives*0.02){ console.log('MISMATCH '+bad+' drives do not reconcile, so yardage moved'); process.exit(1) }
const rise=out[out.length-1][1]-out[0][1];
console.log('    worst band '+out[0][1].toFixed(2)+' a carry, best band '+out[out.length-1][1].toFixed(2)+', spread '+rise.toFixed(2));
/* The first version of this asserted only that the spread exceeded 0.15, which engine 59's own scatter already does
   (2.73, 1.90, 2.97, spread 0.23). It printed MATCH at engine 60 while the page under test had never been rebuilt
   and 60 was byte-identical to 59: a FALSE PASS. The criterion is now monotonicity across the bands, plus a
   fingerprint of the band values so 60 can be compared against 59 directly rather than against a threshold. */
const fp=require('crypto').createHash('sha1').update(out.map(x=>x[1].toFixed(3)).join(',')).digest('hex').slice(0,16);
console.log('    band fingerprint: '+fp+'   (engine 59 and 60 must DIFFER; compare the two runs)');
const mono=out.every((x,i)=>i===0||x[1]>=out[i-1][1]-0.01);
if(A.ENGINE_V>=60){ console.log(mono&&rise>0.2
    ? 'MATCH the carrier\'s rating moves his yards in the live play-by-play, monotonically'
    : 'MISMATCH engine 60 is not monotonic across the bands: '+JSON.stringify(out.map(x=>+x[1].toFixed(2)))); if(!(mono&&rise>0.2))process.exitCode=1 }
else console.log('BASELINE engine 59: '+JSON.stringify(out.map(x=>+x[1].toFixed(2)))+'  (no claim made here)');
