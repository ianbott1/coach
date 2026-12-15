/* HOW LONG IS THE LONGEST FIELD GOAL EITHER FOOTBALL CAN KICK? (round 154)
   Instinct, 14 December: "no 55-yard kicking wall when the real record is 68". This histograms every field goal
   and every miss a seeded run produces, by the attempt length the game itself shows (fgDistance of the stall,
   which is what the box score and the highlight clip print), and prints the longest made kick in the sample.

     node tools/measure/fb-kicks.js <cfb|nfl> [games]      DIST=<dir> reads a frozen build; ENG=<n> forces an engine */
const fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'..','..');
const src=fs.readFileSync(path.join(R,'test','golden.js'),'utf8'); const M={exports:{}};
new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,M);
const LG=process.argv[2]||'cfb', N=Number(process.argv[3]||2000), ENG=process.env.ENG||'';
const FILE={cfb:'football-coach.html',nfl:'football-coach-pro.html'}[LG];
const f=path.join(path.resolve(process.env.DIST||path.join(R,'dist')),FILE);
const tmp=path.join(os.tmpdir(),'fbk-'+process.pid+'-'+Math.random()+'.html');
const s=fs.readFileSync(f,'utf8').split('<script>'); const js=s[1].split('</script>');
js[0]=js[0].replace(/\(async function\(\)\{[\s\S]*?\}\)\(\);\s*$/,'')+'\nglobalThis.__ev=(c)=>eval(c);\n';
fs.writeFileSync(tmp,s[0]+'<script>'+js.join('</script>'));
const api=M.exports.load(tmp); fs.unlinkSync(tmp); const ev=globalThis.__ev;
api.newDynasty(LG==='cfb'?'Alabama':'Chicago',7,'T');
if(ENG)ev(`U.engV=${+ENG}; ENGINE_V=${+ENG}`);

const out=JSON.parse(ev(`JSON.stringify((()=>{
  const N=${N};
  const made={}, miss={}, o={made:0,miss:0,longMade:0,longAtt:0,at60:0,over60:0,eng:ENGINE_V,lg:LEAGUE.id,narr:{made:[99,0],miss:[99,0]}};
  /* rollDrive is the engine's own kick generator and what a live game stores on the drive (50_drives push keeps
     stall for FG and MISS), so the attempt length the player reads is fgDistance(stall). Sampled at the starts a
     real drive has. */
  const rng=new RNG(20261214);
  for(let i=0;i<N;i++){
    const start=Math.max(4,Math.min(90,Math.round(rng.gauss(30,14))));
    const r=rollDrive(rng,1500,1500,start,'balanced',null,null);
    if(r.kind!=='FG'&&r.kind!=='MISS')continue;
    if(r.stall==null)continue;
    const x=fgDistance(r.stall);
    if(r.kind==='FG'){ made[x]=(made[x]||0)+1; o.made++; if(x>o.longMade)o.longMade=x } else { miss[x]=(miss[x]||0)+1; o.miss++ }
    if(x>o.longAtt)o.longAtt=x; if(x===60)o.at60++; if(x>60)o.over60++;
  }
  const r2=new RNG(99);
  for(let i=0;i<6000;i++){ const t=scoreText(r2,null,null,3), m=/(\\d+)-yd field goal/.exec(t);
    if(m){ const v=+m[1]; if(v<o.narr.made[0])o.narr.made[0]=v; if(v>o.narr.made[1])o.narr.made[1]=v } }
  const r3=new RNG(123); const seen=[99,0];
  for(let i=0;i<6000;i++){ const v=Math.round(r3.range(38,56)); if(v<seen[0])seen[0]=v; if(v>seen[1])seen[1]=v }
  o.narr.miss=seen;
  o.madeHist=made; o.missHist=miss; return o })())`));
const bucket=(hst)=>{ const B={}; Object.keys(hst).forEach(k=>{ const b=Math.floor(+k/5)*5; B[b+'-'+(b+4)]=(B[b+'-'+(b+4)]||0)+hst[k] }); return B };
console.log(`${out.lg} engine ${out.eng}: ${out.made} made, ${out.miss} missed`);
console.log(`  longest MADE field goal in the sample: ${out.longMade} yards; longest attempt of any kind: ${out.longAtt}`);
console.log(`  made    by length ${JSON.stringify(bucket(out.madeHist))}`);
console.log(`  missed  by length ${JSON.stringify(bucket(out.missHist))}`);
console.log(`  attempts of exactly 60 yards (the clamp): ${out.at60}; longer than 60: ${out.over60}`);
console.log(`  the watched game's own text prints made kicks of ${out.narr.made[0]} to ${out.narr.made[1]} yards`);
