/* Does a European season survive a save and reload?
   It matters because sea.euro holds a LIVE RNG and both its hooks swallow throws, so a failure here would be
   silent. The season is not stored: load rebuilds it with new Season(U,S.seasonSeed) and REPLAYS every step
   (99_app.js:757), so the European nights must settle the same way the second time or a reloaded career quietly
   diverges from the one the player left. */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8');const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
function load(file){ const f=path.join(DIST,file), tmp=path.join(os.tmpdir(),'er-'+process.pid+'-'+Math.random().toString(36).slice(2)+'-'+file);
  const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
  js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
  fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
  const api=M.exports.load(tmp); fs.unlinkSync(tmp); api.ev=globalThis.__ev; return api }
let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
const FP=t=>`JSON.stringify({n:(SEA.euro&&SEA.euro.res||[]).length,
  res:(SEA.euro&&SEA.euro.res||[]).map(r=>r.night+":"+r.home+" "+r.hp+"-"+r.ap+" "+r.away),
  tbl:LEAGUE.euro.table(SEA).map(r=>r.team+" "+r.pts+" "+r.gf+":"+r.ga)})`;

(async()=>{
/* play part of a season, then save */
const a=load('soccer-coach.html'); a.ev('window.scrollTo=()=>{}');
a.newDynasty('Arsenal',1,'T');
let g=0; while(a.ev('SEA.step')<20&&a.ev('SEA.phase')==='week'&&g++<80)a.ev('doAdvance()');
const mid=JSON.parse(a.ev(FP()));
ok(mid.n>0, `European nights were played before the save (${mid.n} ties, step ${a.ev('SEA.step')})`);
const js=a.ev('JSON.stringify(S)');

/* finish it in one sitting: the answer a reload has to match */
let g2=0; while(a.ev("SEA.phase")!=='done'&&g2++<600)a.ev('doAdvance()');
const straight=JSON.parse(a.ev(FP()));
ok(straight.n===144, `played straight through, the season settles 144 ties (${straight.n})`);

/* now reload the save the game's own way and finish from there */
const b=load('soccer-coach.html'); b.ev('window.scrollTo=()=>{}');
await b.ev(`(async()=>{ await window.storage.set(KEYFOR(1),${JSON.stringify(js)}); slot=1;
  const d=await loadSlot(1); S=d; S.title=false; rebuild(); S.expNow=S.expNow||expectations(); render() })()`);
const back=JSON.parse(b.ev(FP()));
ok(b.ev('!!(SEA.euro&&SEA.euro.res)'), `the reloaded career has a European season at all`);
ok(back.n===mid.n, `the reload replays the same number of ties as were played (${back.n} against ${mid.n})`);
ok(JSON.stringify(back.res)===JSON.stringify(mid.res),
   back.n===mid.n?`and every score comes back identical`:`scores differ after a reload`);
if(JSON.stringify(back.res)!==JSON.stringify(mid.res)){
  const i=mid.res.findIndex((x,j)=>x!==back.res[j]);
  console.log(`     first difference: played "${mid.res[i]}" but reloaded "${back.res[i]}"`);
}
let g3=0; while(b.ev("SEA.phase")!=='done'&&g3++<600)b.ev('doAdvance()');
const after=JSON.parse(b.ev(FP()));
ok(after.n===144, `and it finishes the season (${after.n} of 144)`);
ok(JSON.stringify(after.res)===JSON.stringify(straight.res),
   `a reloaded season ends exactly as the uninterrupted one did`);
ok(JSON.stringify(after.tbl)===JSON.stringify(straight.tbl),
   `and its final table is identical, club for club`);
if(JSON.stringify(after.tbl)!==JSON.stringify(straight.tbl)){
  const i=straight.tbl.findIndex((x,j)=>x!==after.tbl[j]);
  console.log(`     first row that differs: straight "${straight.tbl[i]}" but reloaded "${after.tbl[i]}"`);
}
console.log(bad?`MISMATCH ${bad} check(s) failed`:'MATCH all checks');
process.exit(bad?1:0);
})();
