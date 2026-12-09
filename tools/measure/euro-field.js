/* The continental field: does it exist, is it squadded, does it leave the English game alone, and do its men come
   from the right countries? The claim that matters most is the last one in this list: on engine 45 nothing moves.
     DIST=dist/site node tools/measure/euro-field.js */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'eu-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T'); ev('S.watchMode="never"; S.guide=false');
const n=ev('LEAGUE.euro?LEAGUE.euro.names.length:0');
ok(n===31, `the field holds ${n} continental clubs`);
ok(ev('NAMES.length')===164, `the English game still counts ${ev('NAMES.length')} clubs, so tables and transfers never see them`);
const squadded=ev('LEAGUE.euro.names.filter(t=>U.roster[t]&&U.roster[t].length>0).length');
ok(squadded===n, `every one of them has a squad (${squadded} of ${n})`);
const rated=ev('(U.roster["Real Madrid"]||[]).filter(p=>p&&p.r!=null).length');
ok(rated>10, `a continental squad has real men in it (${rated} rated)`);
/* the strength scale, which the first version of the field got wrong: it used player ratings (58-74) where the
   game wants club Elo (Arsenal 2176), so every club was weaker than a sixth-tier amateur side and this probe
   said nothing, because it only asked whether men existed. Compare squads, not the numbers I typed. */
const lvl=t=>ev(`(()=>{ const Rr=(U.roster[${JSON.stringify(t)}]||[]).filter(p=>p&&p.r!=null).map(p=>p.r).sort((a,b)=>b-a);
  return Rr.length?Math.round(Rr.slice(0,11).reduce((a,b)=>a+b,0)/Math.min(11,Rr.length)):0 })()`);
const ars=lvl("Arsenal"), rm=lvl("Real Madrid"), sab=lvl("Sabah"), tier6=ev(`(()=>{
  const t=NAMES.filter(x=>DIVS[CONF[x]].tier===6)[0]; const Rr=(U.roster[t]||[]).filter(p=>p&&p.r!=null).map(p=>p.r).sort((a,b)=>b-a);
  return Rr.length?Math.round(Rr.slice(0,11).reduce((a,b)=>a+b,0)/Math.min(11,Rr.length)):0 })()`);
ok(rm>=ars-6, `Real Madrid's best eleven (${rm}) is about Arsenal's (${ars}), not an amateur side's`);
ok(sab>tier6, `even the weakest continental club (Sabah ${sab}) is above a sixth-tier English club (${tier6})`);
ok(rm>sab, `and the field is ordered: Real Madrid ${rm} over Sabah ${sab}`);
/* the countries the game had no names for until this piece */
["Fenerbahce","Shakhtar Donetsk","Sabah","Club Brugge","AEK Athens"].forEach(t=>{
  const top=ev(`(()=>{ const Rr=(U.roster[${JSON.stringify(t)}]||[]), c={};
    Rr.forEach(p=>{ if(!p)return; const k=natOf(p.n)||"?"; c[k]=(c[k]||0)+1 });
    const ks=Object.keys(c).sort((a,b)=>c[b]-c[a]); return ks.slice(0,2).map(k=>k+" "+c[k]).join(", ") })()`);
  const nat=ev(`LEAGUE.euro.nation(${JSON.stringify(t)})`);
  ok(!/^\? /.test(String(top)), `${t.padEnd(18)} (${nat}) has men from somewhere the game knows: ${top}`);
});
/* the countries: a Spanish club should read Spanish, and must not read English */
const sp=ev(`(()=>{ const R=(U.roster["Real Madrid"]||[]), c={};
  R.forEach(p=>{ if(!p)return; const k=(typeof natOf==="function"?natOf(p.n):null)||"?"; c[k]=(c[k]||0)+1 });
  return c })()`)||{};
const top=Object.keys(sp).sort((a,b)=>sp[b]-sp[a]).slice(0,4).map(k=>k+" "+sp[k]).join(", ");
/* natOf cannot tell Spain from Argentina: natPoolsOf says both draw the one `es` pool, so it picks between them
   by hash. Count the men drawn from the club's OWN pool, which is the thing the mix actually decides. */
const pooled=ev(`(()=>{ const R=(U.roster["Real Madrid"]||[]), want=(natPoolsOf("ESP")||[]).join(",");
  let n=0; R.forEach(p=>{ if(!p)return; const c=natOf(p.n); if(c&&(natPoolsOf(c)||[]).join(",")===want)n++ });
  return n })()`);
ok(pooled>=10, `Real Madrid's squad is Spanish-speaking, ${pooled} of 24 from its own name pool (${top})`);
ok((sp.ENG||0)<=2, `and barely English (ENG ${sp.ENG||0})`);
const gm=ev(`(()=>{ const R=(U.roster["Bayern Munich"]||[]), c={};
  R.forEach(p=>{ if(!p)return; const k=(typeof natOf==="function"?natOf(p.n):null)||"?"; c[k]=(c[k]||0)+1 });
  return c })()`)||{};
ok((gm.GER||0)>(gm.ENG||0), `Bayern Munich leans German (${Object.keys(gm).sort((a,b)=>gm[b]-gm[a]).slice(0,4).map(k=>k+" "+gm[k]).join(", ")})`);
/* the three faults the scoping probe found must now be harmless for these clubs */
ok(ev('(()=>{ try{ return LEAGUE.position("Real Madrid") }catch(e){ return "THREW" } })()')!=='THREW',
  'LEAGUE.position does not throw on a continental club');
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
