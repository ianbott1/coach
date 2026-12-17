/* Does an attribute drive the match? Any sport, PAIRED seeds, TWO doses.
   Built from tools/measure/bs-sweep.js (baseball) after round 165 proved two things the hard way:
     1. One season swings far more than any single attribute, so a lone column measures nothing. This runs the SAME
        seed with and without the dose and keeps the per-seed DIFFERENCE, which cancels the seed's own variance.
     2. A paired design with a perfectly flat control is STILL not enough. Pairing cancels the SEED's variance, not
        the variance the dose injects by rerouting the stream. Fielding read -3.50 wins at SE 1.13 on +1 and the
        opposite, correct way on +12. **So judge an attribute by whether its effect SCALES across two doses**, never
        by significance at one.
   The dose sets p.at (an ARRAY, with p.ar===p.r) on the starters: attrOf derives a fresh object per call and ignores
   an object, so the array is the only form that reaches the engine.
     SPORT=nba KEY=sht DOSE=12 SEED=5 node tools/measure/sweep.js
     WRITE=1 with DOSE=0 is the CONTROL: it writes p.at back unchanged, so any difference is the harness, not values.
   Prints one PAIR line for the collector; `for`/`against` are that sport's own scoring. */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const PAGES={mlb:'baseball-coach-pro',nhl:'hockey-coach-pro',nba:'basketball-coach-pro',ncaab:'basketball-coach',epl:'soccer-coach',nfl:'football-coach-pro',cfb:'football-coach'};
const SP=process.env.SPORT||'nba', KEY=process.env.KEY||'sht', DOSE=+(process.env.DOSE||12), SEED=+(process.env.SEED||5);
/* KEY may be a comma list: dosing ONE of a position's several attributes understates that position. Hockey's goalie
   carries rfx, glv, blo and lat, so "does goaltending matter" is a question about all four at once. */
const KEYS=KEY.split(',').map(x=>x.trim()).filter(Boolean);
const FILE=path.join(__dirname,'..','..',process.env.DIST||'dist/site',PAGES[SP]+'.html');
function season(dose){
  const A=load({file:FILE,expose:['newDynasty','SEA','S','attrOf','attrKeys','attrGrp','doAdvance','live','liveTick','answerLive','NAMES','POS']});
  const TEAM=process.env.CLUB||(A.NAMES&&A.NAMES.length?A.NAMES[7]||A.NAMES[0]:'Boston');
  A.newDynasty(TEAM,SEED,'T'); const my=A.S.myTeam; A.SEA.userTeam=my;
  const R=A.SEA.roster[my]||[];
  /* Slots 0..POS.length-1 are the starters in baseball, basketball, hockey and both footballs. **SOCCER IS NOT
     LIKE THAT.** Its POS is six position TYPES (GK, CB, FB, CM, W, ST) and the engine folds the squad into six
     UNITS OF FOUR MEN, at slots i, i+6, i+12 and i+18 (the same structure `sportInjSlot` spreads an injury over).
     So dosing 0..5 there doses one man of each unit's four, which is a quarter of the dose it claims: three soccer
     runs on 16 December read as nulls for exactly this reason and measured nothing. SLOTS says how many men the
     sport's fold reads. */
  const nStart=+(process.env.SLOTS||0)||(SP==='epl'?((A.POS&&A.POS.length)||6)*4:((A.POS&&A.POS.length)||9));
  let moved=0, absent=0;
  if(dose||process.env.WRITE){ R.slice(0,nStart).forEach(p=>{
    if(!p)return; const K=A.attrKeys(A.attrGrp(p)); if(!KEYS.some(x=>K.includes(x))){ absent++; return }
    const a=A.attrOf(p); const at=K.map(k=>a[k]);
    if(dose)K.forEach((k,j)=>{ if(KEYS.includes(k))at[j]=Math.max(1,Math.min(99,at[j]+dose)) });
    p.at=at; p.ar=p.r; moved++ }) }
  if(dose&&!moved)throw new Error(`the dose reached nobody: ${KEY} is on none of ${nStart} starters in ${SP}`);
  let guard=0;
  while(A.SEA.phase!=='done'&&guard++<900){ A.doAdvance();
    let n=0; while(A.live&&!A.live.done&&n++<2000){ A.live.ask?A.answerLive(A.live.ask.dp.opts[0][0]):A.liveTick() } }
  let pf=0,pa=0,gs=0;
  A.SEA.weeks.forEach(W=>(W.games||[]).forEach(g=>{ if(!g||g.hp==null)return;
    if(g.home===my){ gs++; pf+=g.hp; pa+=g.ap } else if(g.away===my){ gs++; pf+=g.ap; pa+=g.hp } }));
  const rec=A.SEA.rec[my]||[0,0];
  return {w:rec[0]|0,pf,pa,gs,moved,absent,nStart};
}
const a=season(0), b=season(DOSE);
const d=(x,y)=>`${y-x>=0?'+':''}${y-x}`;
console.log(`PAIR ${SP} ${KEY} +${DOSE} seed ${SEED}: wins ${a.w}->${b.w} (${d(a.w,b.w)})  for ${a.pf}->${b.pf} (${d(a.pf,b.pf)})  against ${a.pa}->${b.pa} (${d(a.pa,b.pa)})  games ${b.gs}  dosed ${b.moved} of ${b.nStart}${b.absent?`, ${b.absent} lack the key`:''}`);
