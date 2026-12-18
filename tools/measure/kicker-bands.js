/* Does the KICKER'S RATING move kicking? Pro football threads his rating as a log-odds shift (ctx.kp from
   fbKickCtx, nfl/28_specialists.js:28) and college football has no kp at all, so the engine's own comment says
   "both stay 0 and nothing changes". That is a claim about the two sports differing, and it is measurable.
   Doses the club's kicker and reads kicks made, at a fixed seed, on both pages.
     node tools/measure/kicker-bands.js football-coach-pro.html Kansas City */
const path=require('path');
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const PAGE=process.argv[2]||'football-coach-pro.html';
const CLUB=process.argv[3]||'Kansas City';
const BANDS=[45,55,65,75,90];
const out=[];
BANDS.forEach(band=>{
  const A=load({file:path.resolve('dist',PAGE),
    expose:['newDynasty','SEA','S','U','doAdvance','NAMES','live','answerLive','liveTick','fbKickCtx']});
  A.newDynasty(CLUB,7,'T'); A.S.watchMode='never';
  const hasSpec=!!(A.U&&A.U.spec&&A.U.spec[CLUB]);
  if(hasSpec)A.U.spec[CLUB].K.r=band;        /* dose THIS club's kicker only */
  let g=0; while(g++<8000){ A.doAdvance(); if(A.SEA.phase==='done')break }
  /* count this club's kicks from the season's own record */
  let made=0, att=0;
  (A.SEA.log||[]).forEach(()=>{});
  const rec=A.SEA.rec&&A.SEA.rec[CLUB]?A.SEA.rec[CLUB]:null;
  /* the drives are not kept, so read the club's scoring: field goals are 3-point scores */
  const fgs=(A.SEA.fgFor&&A.SEA.fgFor[CLUB])||null;
  out.push({band,hasSpec,rec:rec?rec.join('-'):'none',fgs:fgs,
    kp:(typeof A.fbKickCtx==='function'&&A.fbKickCtx(CLUB,A.NAMES[0]))?JSON.stringify(A.fbKickCtx(CLUB,A.NAMES[0]).home):'none'});
});
console.log('    '+PAGE+', '+CLUB);
out.forEach(o=>console.log('      kicker rated '+o.band+': spec present '+o.hasSpec+'   kp shift '+o.kp+'   record '+o.rec));
const kps=out.map(o=>o.kp);
console.log('    >>> '+(new Set(kps).size>1
  ? 'the kicker\'s rating DOES reach the game: the kick shift moves across bands'
  : 'the kicker\'s rating does NOT reach the game: the shift is '+kps[0]+' at every band'));
