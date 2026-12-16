/* The plan's headline question, for the one sport never tested: do a baseball club's ATTRIBUTES change what the
   simulation produces, or are they decoration?
   Lever: attrOf(p) returns the stored p.at when p.ar===p.r, so setting both is the only way to move a man's
   attributes without moving his rating. Raising the rating is no lever (CLAUDE.md: the shape is a gap FROM it).
   Control: the identical instrument on basketball, where a one-field sweep already measured every field paying.
   Reports the club's own season, so a null result in baseball beside a live one in basketball is the finding. */
const {load}=require('/Users/ianbott/football-coach-new/test/harness.js');
const LG=process.env.LG||'baseball-coach-pro';
const DOSE=Number(process.env.DOSE||12), SEEDS=(process.env.SEEDS||'1,5,11,23').split(',').map(Number);
const KEYS=(process.env.KEYS||'con,pow,eye,spd,fld').split(',');
const SLOTS=(process.env.SLOTS||'0,1,2,3,4,5,6,7,8').split(',').map(Number);
function run(seed,dose){
  const A=load({file:'/Users/ianbott/football-coach-new/dist/'+LG+'.html',
    expose:['NAMES','newDynasty','doAdvance','SEA','S','attrOf','attrKeys','attrGrp','ENGINE_V']});
  A.newDynasty(A.NAMES[0],seed,'T');
  const my=A.S.myTeam, R=A.SEA.roster[my]||[];
  let moved=0;
  /* attrOf takes p.at ONLY as an array of exactly attrKeys(attrGrp(p)).length, with p.ar===p.r (93_attrs.js:100).
     An object is silently ignored and the attributes are re-derived, which is what broke the first run. */
  if(dose){ SLOTS.forEach(i=>{ const p=R[i]; if(!p)return;
      const cur=A.attrOf(p); if(!cur)return;
      const K=A.attrKeys(A.attrGrp(p)); if(!K||!K.length)return;
      const at=K.map(k=>cur[k]);
      K.forEach((k,j)=>{ if(KEYS.indexOf(k)>=0){ at[j]=Math.max(1,Math.min(99,at[j]+dose)); moved++ } });
      p.at=at; p.ar=p.r; }); }
  /* prove the lever took, or the run says nothing */
  let shown=0; SLOTS.forEach(i=>{ const p=R[i]; if(!p)return; const a=A.attrOf(p); if(a&&KEYS[0]&&typeof a[KEYS[0]]==='number')shown+=a[KEYS[0]] });
  for(let i=0;i<Number(process.env.ADV||400);i++){ try{ A.doAdvance() }catch(e){ break } }
  const rec=(A.SEA.rec&&A.SEA.rec[my])||[0,0];
  let rf=0,ra=0,g=0;
  (A.SEA.weeks||[]).forEach(w=>{ if(!w||!w.games)return; w.games.forEach(x=>{
    if(x.home!==my&&x.away!==my)return; if(x.hp==null&&x.ap==null)return;   /* baseball scores in hp/ap, not hs/as */
    const mine=x.home===my?x.hp:x.ap, th=x.home===my?x.ap:x.hp;
    if(mine==null||th==null)return; rf+=mine; ra+=th; g++ }) });
  return {w:rec[0]||0, l:rec[1]||0, rf, ra, g, moved, shown};
}
let A0={w:0,l:0,rf:0,ra:0,g:0}, A1={w:0,l:0,rf:0,ra:0,g:0}, mv=0, s0=0, s1=0;
SEEDS.forEach(sd=>{ const a=run(sd,0), b=run(sd,DOSE);
  ['w','l','rf','ra','g'].forEach(k=>{ A0[k]+=a[k]; A1[k]+=b[k] }); mv+=b.moved; s0+=a.shown; s1+=b.shown;
  console.log(`    seed ${sd}: untouched ${a.w}-${a.l} ${a.rf}/${a.ra} over ${a.g}; dosed ${b.w}-${b.l} ${b.rf}/${b.ra} over ${b.g}`); });
console.log(`  ${LG} dose +${DOSE} on ${KEYS.join('/')} for slots ${SLOTS.join(',')}, ${SEEDS.length} seeds`);
console.log(`    the lever: ${mv} attribute values set; ${KEYS[0]} summed over those men ${s0} untouched vs ${s1} dosed`);
console.log(`    untouched: ${A0.w}-${A0.l}, ${A0.rf} for, ${A0.ra} against, ${A0.g} games`);
console.log(`    dosed:     ${A1.w}-${A1.l}, ${A1.rf} for, ${A1.ra} against, ${A1.g} games`);
console.log(`    MOVED BY:  ${A1.w-A0.w} wins, ${A1.rf-A0.rf} for, ${A1.ra-A0.ra} against`);
const want=DOSE>0?(s1>s0):DOSE<0?(s1<s0):(s1===s0);
if(!want){ console.log(`  MISMATCH the lever did not take: ${KEYS[0]} summed ${s0} untouched vs ${s1} dosed, which is not what a ${DOSE>0?'positive':'negative'} dose does, so this run says nothing`); process.exit(1) }
console.log(`    the lever moved ${KEYS[0]} by ${s1-s0} summed over those men, as a dose of ${DOSE} on ${SLOTS.length} men should`);
if(A0.g===0||A1.g===0){ console.log('  MISMATCH no games were played'); process.exit(1) }
console.log((A1.w-A0.w)===0&&(A1.rf-A0.rf)===0&&(A1.ra-A0.ra)===0
  ? '  NO EFFECT the attributes moved and the season did not change at all'
  : '  EFFECT the attributes changed what the simulation produced');
