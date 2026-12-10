/* IS THE SHIPPED FA CUP GIVING GIANT-KILLINGS AT A RATE NO REAL CUP DOES?
   The live match engine is fed two strength numbers and is calibrated on league games, where the gap is
   narrow. The FA Cup pairs tier 1 with tier 5, a gap of hundreds of points, and those ties are watchable, so
   the engine already runs at gaps it was never fitted for. Nobody has measured it.
   This walks whole seasons of the cup and reports the favourite's record BY TIER GAP, so the rate can be set
   beside the real thing (a Premier League club losing to a non-league club is a once-a-season story, not a
   one-in-four event). Pure observation: it changes nothing. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const f=path.join(path.resolve(process.env.DIST||path.join(R,'dist')),'soccer-coach.html');
const tmp=path.join(os.tmpdir(),'cu-'+process.pid+'-'+Math.random()+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}');
const SEED=Number(process.env.SEED||1), YEARS=Number(process.env.YEARS||4), CLUB=process.env.CLUB||'Arsenal';
api.newDynasty(CLUB,SEED,'T');
const bucket={};   /* keyed by tier gap: how the higher-tier side did */
let ties=0, errs=0;
for(let y=0;y<YEARS;y++){
  let guard=0;
  while(guard++<400){
    const done=ev('(SEA.step>=LEAGUE.weeks)?1:0');
    if(Number(done))break;
    try{ ev('doAdvance()') }catch(e){ errs++; break }
    const rows=JSON.parse(ev(`JSON.stringify((()=>{ const out=[];
      const P=(SEA.cup&&SEA.cup.played)||{};
      Object.keys(P).forEach(k=>{ const r=P[k]; if(!r||r.done)return;
        out.push({h:r.home,a:r.away,sh:r.sh,sa:r.sa}) });
      return out })())`));
    rows.forEach(r=>{
      const t=JSON.parse(ev(`JSON.stringify((()=>{ const th=(DIVS[CONF[${JSON.stringify(r.h)}]]||{}).tier,
        ta=(DIVS[CONF[${JSON.stringify(r.a)}]]||{}).tier; return {th:th,ta:ta} })())`));
      if(t.th==null||t.ta==null)return;
      const gap=Math.abs(t.th-t.ta); if(!gap)return;
      const hiIsHome=t.th<t.ta;                       /* tier 1 is the HIGHER side */
      const hiG=hiIsHome?r.sh:r.sa, loG=hiIsHome?r.sa:r.sh;
      const b=bucket[gap]||(bucket[gap]={w:0,d:0,l:0,n:0});
      b.n++; if(hiG>loG)b.w++; else if(hiG===loG)b.d++; else b.l++; ties++;
    });
  }
  try{ ev('doAdvance()') }catch(e){}
}
console.log(`  ${CLUB}, seed ${SEED}, ${YEARS} seasons: ${ties} cup ties between different tiers, ${errs} errors`);
Object.keys(bucket).sort().forEach(g=>{ const b=bucket[g];
  console.log(`    tier gap ${g}: the higher side won ${(100*b.w/b.n).toFixed(1)}%, drew ${(100*b.d/b.n).toFixed(1)}%, LOST ${(100*b.l/b.n).toFixed(1)}%  (n=${b.n})`) });
console.log(JSON.stringify({club:CLUB,seed:SEED,bucket:bucket,errors:errs}));
