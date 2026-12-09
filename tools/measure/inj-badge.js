/* One man, two answers. The injury report and the sim summary both run through injSeason since round 137, so
   they agree. The roster row's badge does not: it prints outFor(), a count, for every absence. This asks the
   page itself, for each absent man on screen: does injSeason say his season is over, and what does his badge
   say? A man with both is the contradiction Muse reported. A run that meets no season-long absence FAILs.
     DIST=dist/site node tools/measure/inj-badge.js */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'ib-'+process.pid+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++};
const GAMES=[['football-coach.html','Clemson',5],['football-coach-pro.html','Detroit',3],
  ['basketball-coach.html','Duke',7],['basketball-coach-pro.html','Boston',11],
  ['hockey-coach-pro.html','Boston',4],['soccer-coach.html','Arsenal',9],['baseball-coach-pro.html','Boston',21]];
(async()=>{
  let anySeason=0, anyClash=0;
  for(const [file,team,seed] of GAMES){
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    let men=0,season=0,clash=0,eg='';
    for(let w=0;w<34;w++){
      ev('simAdvance()'); if(ev('SEA.phase==="done"'))break;
      /* ask the page about each absent man on MY club: the rule, and the badge beside his name */
      const r=ev(`(()=>{ const my=S.myTeam, L=(SEA.talent&&SEA.talent.inj&&SEA.talent.inj[my])||[]; const out=[];
        for(const e of L){ if(!e||e.susp)continue;
          let badge=""; try{ badge=outFor(e.w,my) }catch(err){ badge="ERR" }
          out.push({w:e.w, season:!!injSeason(e.w), badge:String(badge), who:String(e.who||e.k||"")}) }
        return out })()`)||[];
      for(const m of r){ men++;
        if(m.season){ season++;
          /* his badge still counts something off: the two surfaces disagree about the same man */
          if(/\d/.test(m.badge)){ clash++; if(!eg)eg=`${m.who}: report "out for the season", badge "OUT ${m.badge}"` } } }
    }
    anySeason+=season; anyClash+=clash;
    console.log(`  ${file.padEnd(26)} ${String(men).padStart(4)} absences seen, ${String(season).padStart(3)} out for the season, ${String(clash).padStart(3)} of those keep a counted badge${eg?'   e.g. '+eg:''}`);
  }
  ok(anySeason>0, `the case was met: ${anySeason} season-long absences across the seven`);
  console.log(anyClash?`FOUND ${anyClash} men whose badge and report disagree`:'no man carries both');
  console.log(bad?`MISMATCH ${bad} check(s) failed`:'MEASURED all seven');
  process.exit(bad?1:0);
})();
