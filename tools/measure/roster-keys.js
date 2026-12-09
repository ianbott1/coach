/* Does u.roster hold anything that is not one of the league's own clubs?
   attrRecentre26 and styleTable both took a statistic over every key of that map and applied it to every man, and
   both were fixed by reading NAMES instead. That fix is a NO-OP only where the map's keys are exactly NAMES. If
   any sport keeps a free-agent pool, a minor-league club or a draft class in there, the fix changed that sport's
   careers and needs gating. Soccer is expected to differ, by design: its continental field is deliberately
   outside NAMES. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
/* the BUILT page names, not build.py's argument names: nfl-coach and friends do not exist and the probe dies on
   ENOENT, which reads as a crash rather than as a typo. Second time today I made exactly this mistake. */
const GAMES=[["football-coach-pro","Chiefs"],["football-coach","Alabama"],["basketball-coach-pro","Celtics"],
  ["basketball-coach","Duke"],["hockey-coach-pro","Bruins"],["soccer-coach","Arsenal"],
  ["baseball-coach-pro","Dodgers"]];
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
GAMES.forEach(([file,team])=>{
  const f=path.join(DIST,file+'.html'), tmp=path.join(os.tmpdir(),'rk-'+process.pid+'-'+file+'.html');
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
  ev('window.scrollTo=()=>{}');
  let t=team; try{ const have=JSON.parse(ev('JSON.stringify(NAMES.slice(0,400))')); if(have.indexOf(t)<0)t=have[0] }catch(e){}
  api.newDynasty(t,1,'T');
  const r=JSON.parse(ev(`(()=>{ const K=Object.keys(U.roster), N=NAMES;
    const extra=K.filter(k=>N.indexOf(k)<0), missing=N.filter(n=>K.indexOf(n)<0);
    /* and after a summer, which is the only time attrRecentre26 runs */
    return JSON.stringify({keys:K.length,names:N.length,extra:extra.slice(0,6),nExtra:extra.length,
      nMissing:missing.length,order:K.slice(0,N.length).join("|")===N.join("|")}) })()`));
  const soccer=(file==="soccer-coach");
  console.log(`  -- ${file}: ${r.keys} roster keys, ${r.names} clubs in NAMES`
    +(r.nExtra?`, ${r.nExtra} NOT in NAMES (${r.extra.join(", ")}${r.nExtra>6?", ..":""})`:`, none outside NAMES`)
    +(r.nMissing?`, ${r.nMissing} in NAMES with no roster`:``)+(r.order?``:`, key order differs from NAMES`));
  if(soccer)ok(r.nExtra>0, `soccer keeps its continental field outside NAMES, as designed (${r.nExtra})`);
  else ok(r.nExtra===0, `${file} keeps nothing outside NAMES, so reading NAMES changed nothing (${r.nExtra})`);
  ok(r.nMissing===0, `  and every club in NAMES has a roster (${r.nMissing} missing)`);
});
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
