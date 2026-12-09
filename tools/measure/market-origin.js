/* Who the market lists say a man is. For every sport, walk a season, open the offseason and the draft-night
   screen where there is one, and count rows that name a man (`.fname`, the shape every market list uses)
   against rows carrying a nation tag. A sport whose screen draws no named row FAILs: a screen we could not
   draw has not been measured.
     DIST=dist/site node tools/measure/market-origin.js */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');
const os=require('os');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'mo-'+process.pid+'-'+file);
  const s2=fs.readFileSync(f,'utf8').split('<script>'); const js=s2[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s2[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
const DIST=process.env.DIST?path.resolve(process.env.DIST):path.join(R,'dist');
const GAMES=[['football-coach.html','Clemson',5],['football-coach-pro.html','Detroit',3],
  ['basketball-coach.html','Duke',7],['basketball-coach-pro.html','Boston',11],
  ['hockey-coach-pro.html','Boston',4],['soccer-coach.html','Arsenal',9],['baseball-coach-pro.html','Boston',21]];
function scan(html){
  /* every market list draws the man's name in a .fname block; count those, and the tags inside them.
     An untagged row is not automatically a miss: a coach card, a Retire card and a philosophy card all
     draw a .fname and none of them names a player, so the untagged ones are listed to be read. */
  const rows=html.split('<div class="fname"').slice(1).map(s=>s.slice(0,400));
  const tagged=rows.filter(r=>/\bnattag\b/.test(r));
  const un=rows.filter(r=>!/\bnattag\b/.test(r))
    .map(r=>r.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,52));
  return {named:rows.length, tagged:tagged.length, un};
}
(async()=>{
  let fails=0;
  for(const [file,team,seed] of GAMES){
    /* sim the season rather than play it: the market screens need a finished season, not a watched one.
       Playing every game live took the first version past 40 minutes on college football alone. */
    const api=load(file), ev=api.ev; ev('window.scrollTo=()=>{}');
    api.newDynasty(team,seed,'T'); ev('S.watchMode="never"; S.guide=false');
    let g=0; while(g++<400&&!ev('SEA.phase==="done"'))ev('simAdvance()');
    if(!ev('SEA.phase==="done"')){ console.log(`  FAIL ${file}: never finished a season in ${g} advances`); fails++; continue }
    api.openOffseason();
    const screens=[['offseason',scan(global.__nodes.app.innerHTML)]];
    /* draft night is its own screen where the league has one */
    try{ if(api.S.off&&api.S.off.dn!==undefined){ api.S.off.dn=true; api.render(); screens.push(['draft night',scan(global.__nodes.app.innerHTML)]); api.S.off.dn=false } }catch(e){}
    const tot=screens.reduce((a,[,s])=>({named:a.named+s.named,tagged:a.tagged+s.tagged}),{named:0,tagged:0});
    if(!tot.named){ console.log(`  FAIL ${file}: the market screens drew no row naming a man`); fails++; continue }
    const un={}; screens.forEach(([,sc])=>(sc.un||[]).forEach(t=>{un[t]=(un[t]||0)+1}));
    console.log(`  ${file.padEnd(26)} ${String(tot.named).padStart(4)} rows name a man, ${String(tot.tagged).padStart(4)} carry a nation tag` +
      `   [${screens.map(([k,s])=>k+' '+s.named+'/'+s.tagged).join(', ')}]`);
    if(process.env.UNTAGGED){ const seen={}; screens.forEach(([,sc])=>(sc.un||[]).forEach(t=>{seen[t]=(seen[t]||0)+1}));
      Object.entries(seen).sort((a,b)=>b[1]-a[1]).slice(0,10).forEach(([t,n])=>console.log(`        x${String(n).padStart(2)}  ${t}`)) }
  }
  console.log(fails?`MISMATCH ${fails} sport(s) could not be measured`:'MEASURED all seven');
  process.exit(fails?1:0);
})();
