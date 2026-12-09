/* The league phase's fixture list, before a ball is kicked. A draw that plays but is wrong is far harder to read
   than one that never runs, so every claim about it is checked here: 36 clubs, eight games each, nobody drawn
   twice, nobody playing two European games on one night, no night on a week the FA Cup owns, and no night on the
   step the transfer window shuts (which must stay whole for the deadline stop).
     DIST=dist node tools/measure/euro-draw.js */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'ed-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
const api=load('soccer-coach.html'), ev=api.ev; ev('window.scrollTo=()=>{}');
api.newDynasty('Arsenal',1,'T'); ev('S.watchMode="never"; S.guide=false');
const d=ev('(()=>{ const x=LEAGUE.euro.draw(U,SEA,1); if(!x)return null; return {clubs:x.clubs,games:x.games,nights:x.nights} })()');
ok(!!d, 'the draw was made at all');
if(!d){ console.log('MISMATCH 1 check(s) failed'); process.exit(1) }
ok(d.clubs.length===36, `36 clubs in the phase (${d.clubs.length})`);
const eng=ev('LEAGUE.euro.english(U,SEA)');
ok(eng.length===5, `five English places (${eng.join(", ")})`);
ok(eng.every(t=>ev(`DIVS[CONF[${JSON.stringify(t)}]].tier`)===1), 'and all five are top-flight clubs');
/* eight each, nobody twice */
const per={}, seen={};
let dup=0, self=0;
d.games.forEach(g=>{ per[g.home]=(per[g.home]||0)+1; per[g.away]=(per[g.away]||0)+1;
  if(g.home===g.away)self++;
  const k=[g.home,g.away].sort().join("|"); if(seen[k])dup++; seen[k]=1 });
const counts=Object.keys(per).map(t=>per[t]);
ok(self===0, `nobody hosts itself (${self})`);
ok(dup===0, `no pair drawn twice (${dup})`);
ok(d.games.length===36*8/2, `${d.games.length} games, which is 36 clubs times eight halved`);
ok(counts.length===36&&counts.every(n=>n===8), `every club plays exactly eight (min ${Math.min(...counts)}, max ${Math.max(...counts)}, clubs with games ${counts.length})`);
/* nobody plays two European games on one night */
const byNight={}; let clash=0;
d.games.forEach(g=>{ byNight[g.week]=byNight[g.week]||{};
  [g.home,g.away].forEach(t=>{ if(byNight[g.week][t])clash++; byNight[g.week][t]=1 }) });
ok(clash===0, `nobody plays twice on one night (${clash})`);
/* the calendar rules */
const cup=ev('CUP_ROUNDS.map(r=>r.week)'), shut=ev('tdLastOpen()');
const onCup=d.nights.filter(w=>cup.indexOf(w)>=0), onShut=d.nights.filter(w=>w===shut);
ok(onCup.length===0, `no night on an FA Cup week (${onCup.join(",")||"none"}; the cup owns ${cup.join(",")})`);
ok(onShut.length===0, `no night on the step the window shuts (${shut})`);
ok(d.nights.length===8, `eight nights used (${d.nights.join(", ")})`);
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
