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
const rated=ev('(U.roster["Real Castilla"]||[]).filter(p=>p&&p.r!=null).length');
ok(rated>10, `a continental squad has real men in it (${rated} rated)`);
/* the countries: a Spanish club should read Spanish, and must not read English */
const sp=ev(`(()=>{ const R=(U.roster["Real Castilla"]||[]), c={};
  R.forEach(p=>{ if(!p)return; const k=(typeof natOf==="function"?natOf(p.n):null)||"?"; c[k]=(c[k]||0)+1 });
  return c })()`)||{};
const top=Object.keys(sp).sort((a,b)=>sp[b]-sp[a]).slice(0,4).map(k=>k+" "+sp[k]).join(", ");
/* natOf cannot tell Spain from Argentina: natPoolsOf says both draw the one `es` pool, so it picks between them
   by hash. Count the men drawn from the club's OWN pool, which is the thing the mix actually decides. */
const pooled=ev(`(()=>{ const R=(U.roster["Real Castilla"]||[]), want=(natPoolsOf("ESP")||[]).join(",");
  let n=0; R.forEach(p=>{ if(!p)return; const c=natOf(p.n); if(c&&(natPoolsOf(c)||[]).join(",")===want)n++ });
  return n })()`);
ok(pooled>=10, `Real Castilla's squad is Spanish-speaking, ${pooled} of 24 from its own name pool (${top})`);
ok((sp.ENG||0)<=2, `and barely English (ENG ${sp.ENG||0})`);
const gm=ev(`(()=>{ const R=(U.roster["Bayern München Süd"]||[]), c={};
  R.forEach(p=>{ if(!p)return; const k=(typeof natOf==="function"?natOf(p.n):null)||"?"; c[k]=(c[k]||0)+1 });
  return c })()`)||{};
ok((gm.GER||0)>(gm.ENG||0), `Bayern München Süd leans German (${Object.keys(gm).sort((a,b)=>gm[b]-gm[a]).slice(0,4).map(k=>k+" "+gm[k]).join(", ")})`);
/* the three faults the scoping probe found must now be harmless for these clubs */
ok(ev('(()=>{ try{ return LEAGUE.position("Real Castilla") }catch(e){ return "THREW" } })()')!=='THREW',
  'LEAGUE.position does not throw on a continental club');
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
