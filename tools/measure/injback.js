/* THE CRUX: the badge says "out for the season". Does the man play again that season or not?
   If he returns, injSeason is wrong. If he never returns, the badge is right and the TEST is stale. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST);
const f=path.join(DIST,'hockey-coach-pro.html'), tmp=path.join(os.tmpdir(),'ib-'+process.pid+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}'); api.newDynasty('Edmonton',1,'T');
const W=ev('LEAGUE.weeks'); let watch=null;
for(let i=0;i<600;i++){
  ev('doAdvance()');
  if(!watch){
    const c=JSON.parse(ev(`JSON.stringify((()=>{ let f=null; NAMES.forEach(t=>{ if(f)return;
      (SEA.talent.active(t)||[]).forEach(e=>{ if(f)return; if(injSeason(e.w)&&outGamesIn(e.w,t)>8)
        f={t:t,who:e.who,w:e.w,step:SEA.step,games:outGamesIn(e.w,t),badge:outFor(e.w,t)} }) }); return f })())`));
    if(c){ watch=c; console.log(`  watching ${c.t} ${c.who}: badge "OUT ${c.badge}" at step ${c.step} of ${W}, out ${c.w} steps, roster screen would say ${c.games} games`); }
  } else {
    const still=ev(`(SEA.talent.active(${JSON.stringify(watch.t)})||[]).some(e=>e.who===${JSON.stringify(watch.who)})`);
    if(!still){ console.log(`  HE CAME BACK at step ${ev('SEA.step')} of ${W}: the badge's "out for the season" was WRONG`); process.exit(0) }
  }
  if(ev("SEA.phase")==='done'){ 
    if(watch){ const still=ev(`(SEA.talent.active(${JSON.stringify(watch.t)})||[]).some(e=>e.who===${JSON.stringify(watch.who)})`);
      console.log(`  season ended at step ${ev('SEA.step')} with him ${still?'STILL OUT, so the badge was RIGHT':'back, so the badge was WRONG'}`) }
    break }
}
