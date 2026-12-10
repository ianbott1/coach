/* Does the "out for the season" badge EVER lie? Watches EVERY man it is shown for, in a whole season, across
   every club, to the end. n=1 is not 23: the rivalries session was right to refuse my Cam Lowe measurement as
   a generalisation, and this is the version that answers it.
   A man "came back" if he leaves the injury list before the season is done, playoffs included: the badge claims
   his SEASON is over, so a return in the postseason makes it a lie. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
const PAGE=process.env.PAGE||'hockey-coach-pro';
const f=path.join(DIST,PAGE+'.html'), tmp=path.join(os.tmpdir(),'iba-'+process.pid+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}'); api.newDynasty(process.env.TEAM||'Edmonton',Number(process.env.SEED||1),'T');
const W=ev('LEAGUE.weeks');
const told={};                      // key -> {club,who,step,games}
for(let i=0;i<900;i++){
  ev('doAdvance()');
  const now=JSON.parse(ev(`JSON.stringify((()=>{ const out=[]; NAMES.forEach(t=>{
    (SEA.talent.active(t)||[]).forEach(e=>{ out.push({t:t,who:e.who,badge:outFor(e.w,t),
      games:(typeof outGamesIn==="function")?outGamesIn(e.w,t):null}) }) }); return out })())`));
  const live={};
  now.forEach(r=>{ const k=r.t+'|'+r.who; live[k]=1;
    if(r.badge==='season'&&!told[k]) told[k]={club:r.t,who:r.who,step:ev('SEA.step'),games:r.games} });
  Object.keys(told).forEach(k=>{ if(!told[k].back&&!live[k]) told[k].back=ev('SEA.step') });
  if(ev("SEA.phase")==='done'){ console.log(`  (the season ends at step ${ev('SEA.step')}; a man recorded "back" AT that step left the list as the season closed, which is not a return)`); break }
}
const END=ev('SEA.step');
const all=Object.keys(told), lied=all.filter(k=>told[k].back&&told[k].back<END);
const atEnd=all.filter(k=>told[k].back&&told[k].back>=END).length;
console.log(`  ${atEnd} left the list AT the closing step ${END}: the list clearing, not a return, so they do not count`);
console.log(`  ${PAGE}: the badge said "out for the season" to ${all.length} men over ${W} steps`);
console.log(`  of those, ${lied.length} came back before the season was done and ${all.length-lied.length} were still out at the end`);
lied.slice(0,6).forEach(k=>console.log(`    LIED: ${told[k].club} ${told[k].who}, told at step ${told[k].step} (${told[k].games} games), back at step ${told[k].back}`));
console.log(lied.length?`MISMATCH the badge lied to ${lied.length} of ${all.length}`:`MATCH the badge was true for all ${all.length}`);
process.exit(lied.length?1:0);
