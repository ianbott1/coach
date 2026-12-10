/* WHY the badge says season where the number is right: print injSeason's own inputs for the failing men. */
const fs=require('fs'),path=require('path'),os=require('os');
const R='/Users/ianbott/football-coach-new';
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
const f=path.join(DIST,'hockey-coach-pro.html'), tmp=path.join(os.tmpdir(),'iw-'+process.pid+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
ev('window.scrollTo=()=>{}'); api.newDynasty('Edmonton',1,'T');
console.log(`  LEAGUE.weeks=${ev('LEAGUE.weeks')}  (the season's own step count)`);
const seen={};
for(let i=0;i<400;i++){
  ev('doAdvance()');
  const rows=JSON.parse(ev(`JSON.stringify((()=>{ const out=[];
    NAMES.forEach(t=>{ (SEA.talent.active(t)||[]).forEach(e=>{ if(seen_||1) out.push({t:t,who:e.who,w:e.w,
      step:SEA.step, left:Math.max(1,LEAGUE.weeks-SEA.step), season:injSeason(e.w),
      games:(typeof outGamesIn==="function")?outGamesIn(e.w,t):null, badge:outFor(e.w,t)}) }) }); return out })())`
    .replace('seen_||1','1')));
  rows.forEach(r=>{ const k=r.t+r.who; if(seen[k])return;
    if(r.season&&r.games&&r.games>3){ seen[k]=1;
      console.log(`  ${r.t} ${r.who}: badge "${r.badge}", games ${r.games}, w=${r.w} steps, SEA.step=${r.step}, weeks left=${r.left}`);
      console.log(`     injSeason compares w ${r.w} against min(left ${r.left}, weeks ${ev('LEAGUE.weeks')}) -> ${r.season}`); } });
  if(Object.keys(seen).length>=4)break;
  if(ev("SEA.phase")==='done')break;
}
console.log(`  (${Object.keys(seen).length} cases printed)`);
